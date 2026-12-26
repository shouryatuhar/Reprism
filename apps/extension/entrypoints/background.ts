import {
  MAX_CONSOLE_EVENTS, MAX_NETWORK_EVENTS, MAX_SCREENSHOTS, MAX_STEPS,
  redactSecrets, sanitizeConsoleMessage, sanitizeUrl,
} from "@reprism/shared";
import { emptyCapture, type CaptureState } from "../src/capture";
import { idbGet, idbSet } from "../src/idb";

const STATE_KEY = "capture";
const SCREENSHOT_MASK = "input, textarea, select, [contenteditable] { visibility: hidden !important; }";

type DebugEvent = {
  requestId?: string;
  request?: { method?: string; url?: string };
  response?: { status?: number; url?: string };
  type?: string;
  args?: { value?: unknown; description?: string }[];
};

export default defineBackground(() => {
  let capture: CaptureState | undefined;
  let queue: Promise<unknown> = Promise.resolve();
  let debuggerTab: number | null = null;
  const pending = new Map<string, { method: string; url: string; startedAt: number }>();

  function serialize<T>(action: () => Promise<T>): Promise<T> {
    const work = queue.then(action);
    queue = work.catch((error) => console.warn("Capture operation failed", error));
    return work;
  }

  async function load() {
    if (!capture) {
      capture = (await idbGet<CaptureState>(STATE_KEY)) ?? emptyCapture();
      if (capture.recording) {
        capture.paused = true;
        capture.notice = "Recording paused after Chrome restarted the extension. Resume to continue.";
        await save(capture);
      }
    }
    return capture;
  }

  async function badge(state: CaptureState) {
    await chrome.action.setBadgeText({ text: state.recording ? (state.paused ? "Ⅱ" : "REC") : "" });
    if (state.recording) await chrome.action.setBadgeBackgroundColor({ color: "#7461d8" });
  }

  async function save(state: CaptureState) {
    await idbSet(STATE_KEY, state);
    capture = state;
  }

  async function attach(tabId: number) {
    if (debuggerTab === tabId) return true;
    try {
      await chrome.debugger.attach({ tabId }, "1.3");
      debuggerTab = tabId;
      await chrome.debugger.sendCommand({ tabId }, "Runtime.enable");
      await chrome.debugger.sendCommand({ tabId }, "Network.enable");
      return true;
    } catch {
      await detach(tabId);
      return false;
    }
  }

  async function detach(tabId: number | null) {
    pending.clear();
    if (tabId === null || debuggerTab !== tabId) return;
    debuggerTab = null;
    await chrome.debugger.detach({ tabId }).catch(() => undefined);
  }

  async function screenshot(state: CaptureState) {
    if (state.tabId === null || debuggerTab !== state.tabId) throw new Error("Resume debugger capture before taking a screenshot.");
    if (state.screenshots.length >= MAX_SCREENSHOTS) throw new Error("Screenshot limit reached.");
    const tabId = state.tabId;
    const target = { tabId, allFrames: true };
    const style = { target, css: SCREENSHOT_MASK, origin: "USER" as const };
    await chrome.scripting.insertCSS(style);
    try {
      const result = await chrome.debugger.sendCommand({ tabId }, "Page.captureScreenshot", {
        format: "png", fromSurface: true, captureBeyondViewport: false,
      }) as { data: string };
      if (result.data.length > 1_999_996) throw new Error("Screenshot is too large. Try a smaller browser window.");
      state.screenshots.push({
        name: `screenshot-${Date.now()}.png`,
        mimeType: "image/png",
        dataUrl: `data:image/png;base64,${result.data}`,
      });
    } finally {
      await chrome.scripting.removeCSS(style).catch(() => undefined);
    }
  }

  chrome.debugger.onEvent.addListener((source, method, raw) => {
    if (source.tabId !== debuggerTab) return;
    if (method !== "Runtime.consoleAPICalled" && method !== "Network.requestWillBeSent"
      && method !== "Network.responseReceived" && method !== "Network.loadingFailed") return;
    const params = (raw ?? {}) as DebugEvent;
    void serialize(async () => {
      const state = await load();
      if (!state.recording || state.paused || state.tabId !== source.tabId) return;
      if (method === "Runtime.consoleAPICalled" && ["error", "warning"].includes(params.type ?? "")) {
        if (state.consoleEvents.length >= MAX_CONSOLE_EVENTS) return;
        const message = (params.args ?? []).map(({ value, description }) => (
          typeof value === "string" || typeof value === "number" ? String(value) : description ?? ""
        )).join(" ");
        state.consoleEvents.push({
          level: params.type === "warning" ? "warning" : "error",
          message: sanitizeConsoleMessage(message),
          timestamp: new Date().toISOString(),
        });
        await save(state);
      }

      const requestId = params.requestId;
      if (!requestId) return;
      if (method === "Network.requestWillBeSent" && pending.size < 500) {
        pending.set(requestId, {
          method: (params.request?.method || "GET").slice(0, 16),
          url: sanitizeUrl(params.request?.url),
          startedAt: Date.now(),
        });
        return;
      }
      if (method !== "Network.responseReceived" && method !== "Network.loadingFailed") return;
      const request = pending.get(requestId);
      pending.delete(requestId);
      const status = params.response?.status ?? null;
      const failed = method === "Network.loadingFailed" || (status !== null && status >= 400);
      if (!failed || state.networkEvents.length >= MAX_NETWORK_EVENTS) return;
      state.networkEvents.push({
        method: request?.method ?? "GET",
        url: sanitizeUrl(params.response?.url || request?.url),
        status,
        durationMs: request ? Date.now() - request.startedAt : null,
        timestamp: new Date().toISOString(),
        failed: true,
      });
      await save(state);
    }).catch(() => undefined);
  });

  chrome.debugger.onDetach.addListener((source) => {
    if (source.tabId !== debuggerTab) return;
    debuggerTab = null;
    pending.clear();
    void serialize(async () => {
      const state = await load();
      if (!state.recording || state.tabId !== source.tabId) return;
      state.notice = "Debugger disconnected. Interaction capture continues. Resume to reconnect console and network capture.";
      await save(state);
    }).catch(() => undefined);
  });

  chrome.tabs.onRemoved.addListener((tabId) => {
    void serialize(async () => {
      const state = await load();
      if (!state.recording || state.tabId !== tabId) return;
      await detach(tabId);
      state.recording = false;
      state.paused = false;
      state.notice = "The recorded tab closed. Your evidence is ready to review.";
      await save(state);
      await badge(state);
    }).catch(() => undefined);
  });

  chrome.tabs.onUpdated.addListener((tabId, change) => {
    if (!change.url) return;
    void serialize(async () => {
      const state = await load();
      if (!state.recording || state.paused || state.tabId !== tabId) return;
      const url = sanitizeUrl(change.url);
      if (!url || state.pageUrl === url) return;
      state.pageUrl = url;
      if (state.steps.length < MAX_STEPS) {
        state.steps.push({ action: "navigation", position: state.steps.length, url, timestamp: new Date().toISOString() });
      }
      await save(state);
    }).catch(() => undefined);
  });

  chrome.runtime.onMessage.addListener((message, sender, respond) => {
    const fromPopup = sender.url === chrome.runtime.getURL("popup.html");
    if (!fromPopup && message.type !== "capture-event") return;
    void serialize(async () => {
      let state = await load();

      if (message.type === "capture-event") {
        if (!state.recording || state.paused || state.tabId !== sender.tab?.id || sender.frameId !== 0) return null;
        const { action, selector, url, viewport } = message.payload ?? {};
        if (action === "metadata" && state.browserMetadata && viewport) {
          state.browserMetadata.viewport = viewport;
        } else if ((action === "click" || action === "submit") && state.steps.length < MAX_STEPS) {
          state.steps.push({
            action,
            position: state.steps.length,
            selector: typeof selector === "string" ? redactSecrets(selector).slice(0, 512) : "",
            url: sanitizeUrl(url),
            timestamp: new Date().toISOString(),
          });
        } else return null;
        await save(state);
        return null;
      }

      if (!message.ownerId) throw new Error("Sign in to continue.");
      const owned = state.ownerId === message.ownerId;
      if (message.type === "get-state") return owned ? state : emptyCapture();
      if (message.type === "start") {
        const [tab] = await chrome.tabs.query({ active: true, lastFocusedWindow: true });
        if (!tab?.id || !/^https?:\/\//.test(tab.url ?? "")) throw new Error("Open the web page you want to record.");
        if (owned && state.recording) throw new Error("Stop your current recording first.");
        await detach(state.tabId);
        const now = new Date().toISOString();
        const pageUrl = sanitizeUrl(tab.url);
        state = {
          ...emptyCapture(),
          idempotencyKey: crypto.randomUUID(),
          ownerId: message.ownerId,
          recording: true,
          tabId: tab.id,
          startedAt: now,
          pageUrl,
          browserMetadata: {
            userAgent: navigator.userAgent,
            browser: navigator.userAgent.includes("Edg/") ? "Edge" : "Chrome",
            browserVersion: navigator.userAgent.match(/(?:Edg|Chrome)\/([\d.]+)/)?.[1] ?? "",
            os: navigator.platform,
            url: pageUrl,
            capturedAt: now,
            viewport: { width: 0, height: 0 },
          },
        };
        if (!await attach(tab.id)) state.notice = "Chrome blocked debugger capture. Close DevTools and resume to capture console and network.";
        await save(state);
        // An existing tab may predate installation of the extension.
        await chrome.scripting.executeScript({ target: { tabId: tab.id }, files: ["content-scripts/content.js"] }).catch(() => undefined);
        await chrome.tabs.sendMessage(tab.id, { type: "request-viewport" }).catch(() => undefined);
        await badge(state);
        return state;
      }

      if (!owned) return emptyCapture();
      if (message.type === "reset") {
        await detach(state.tabId);
        state = emptyCapture();
      } else if (message.type === "stop") {
        state.recording = false;
        state.paused = false;
        await detach(state.tabId);
      } else if (message.type === "remove") {
        if (state.recording) throw new Error("Stop recording before removing evidence.");
        const index = message.index;
        if (!Number.isInteger(index) || index < 0) throw new Error("Invalid evidence item.");
        switch (message.kind) {
          case "screenshot": state.screenshots.splice(index, 1); break;
          case "step": state.steps.splice(index, 1); break;
          case "console": state.consoleEvents.splice(index, 1); break;
          case "network": state.networkEvents.splice(index, 1); break;
          default: throw new Error("Invalid evidence type.");
        }
        state.steps.forEach((step, position) => { step.position = position; });
      } else if (state.recording && state.tabId !== null) {
        if (message.type === "pause") {
          state.paused = true;
          await detach(state.tabId);
        } else if (message.type === "resume") {
          const tab = await chrome.tabs.get(state.tabId).catch(() => null);
          if (!tab) {
            state.recording = false;
            state.notice = "The recorded tab closed. Review the remaining evidence.";
          } else {
            state.paused = false;
            state.notice = await attach(state.tabId) ? undefined : "Chrome blocked debugger capture. Close DevTools and try Resume.";
          }
        } else if (message.type === "mark" && !state.paused) {
          state.marked = true;
          const step = { action: "mark" as const, position: state.steps.length, url: state.pageUrl, timestamp: new Date().toISOString() };
          if (state.steps.length < MAX_STEPS) state.steps.push(step);
        } else if (message.type === "screenshot" && !state.paused) {
          await screenshot(state);
        }
      }
      await save(state);
      await badge(state);
      return state;
    }).then(respond, (error: unknown) => respond({
      error: error instanceof Error ? error.message : "Capture failed.",
    }));
    return true;
  });
});
