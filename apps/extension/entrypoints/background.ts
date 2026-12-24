import { sanitizeConsoleMessage, sanitizeUrl } from "@reprism/shared";
import { emptyCapture, type CaptureState } from "../src/capture";
import { idbGet, idbSet } from "../src/idb";

const STATE_KEY = "capture";

export default defineBackground(() => {


async function loadState(): Promise<CaptureState> {
  return (await idbGet<CaptureState>(STATE_KEY)) || emptyCapture();
}

async function saveState(state: CaptureState) {
  await idbSet(STATE_KEY, state);
  await chrome.storage.session.set({ recording: state.recording, paused: state.paused, tabId: state.tabId });
  if (state.recording && !state.paused) {
    await chrome.action.setBadgeText({ text: "REC" });
    await chrome.action.setBadgeBackgroundColor({ color: "#8b7cff" });
  } else {
    await chrome.action.setBadgeText({ text: "" });
  }
}

async function attachDebugger(tabId: number) {
  try {
    await chrome.debugger.attach({ tabId }, "1.3");
    await chrome.debugger.sendCommand({ tabId }, "Runtime.enable");
    await chrome.debugger.sendCommand({ tabId }, "Network.enable");
    await chrome.debugger.sendCommand({ tabId }, "Log.enable");
  } catch (error) {
    console.warn("Debugger attach failed", error);
  }
}

async function detachDebugger(tabId: number | null) {
  if (tabId == null) return;
  try {
    await chrome.debugger.detach({ tabId });
  } catch {
    // Already detached or DevTools owns the target.
  }
}

async function takeScreenshot(tabId: number) {
  const tab = await chrome.tabs.get(tabId);
  if (!tab.windowId) return null;
  await chrome.tabs.update(tabId, { active: true });
  const dataUrl = await chrome.tabs.captureVisibleTab(tab.windowId, { format: "png" });
  if (dataUrl.length > 2_000_000) return null;
  return { name: `screenshot-${Date.now()}.png`, mimeType: "image/png" as const, dataUrl };
}

chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.local.get(["theme"]).then((value) => {
    if (!value.theme) chrome.storage.local.set({ theme: "dark" });
  });
});

chrome.debugger.onEvent.addListener(async (source, method, params: any) => {
  const state = await loadState();
  if (!state.recording || state.paused || source.tabId !== state.tabId) return;

  if (method === "Runtime.consoleAPICalled" && (params.type === "error" || params.type === "warning")) {
    const message = (params.args || []).map((arg: any) => arg.value ?? arg.description ?? "").join(" ");
    state.consoleEvents.push({
      level: params.type === "warning" ? "warning" : "error",
      message: sanitizeConsoleMessage(message),
      timestamp: new Date().toISOString(),
    });
    await saveState(state);
  }

  if (method === "Network.requestWillBeSent") {
    state.pendingRequests[params.requestId] = {
      method: params.request?.method || "GET",
      url: sanitizeUrl(params.request?.url || ""),
      startedAt: Date.now(),
    };
    await saveState(state);
  }

  if (method === "Network.responseReceived") {
    const status = params.response?.status;
    const pending = state.pendingRequests[params.requestId];
    const url = sanitizeUrl(params.response?.url || pending?.url || "");
    if (status >= 400) {
      state.networkEvents.push({
        method: pending?.method || "GET",
        url,
        status,
        durationMs: pending ? Date.now() - pending.startedAt : null,
        timestamp: new Date().toISOString(),
        failed: true,
      });
    }
    delete state.pendingRequests[params.requestId];
    await saveState(state);
  }

  if (method === "Network.loadingFailed") {
    const pending = state.pendingRequests[params.requestId];
    state.networkEvents.push({
      method: pending?.method || "GET",
      url: pending?.url || "",
      status: null,
      durationMs: pending ? Date.now() - pending.startedAt : null,
      timestamp: new Date().toISOString(),
      failed: true,
    });
    delete state.pendingRequests[params.requestId];
    await saveState(state);
  }
});

chrome.debugger.onDetach.addListener(async (source) => {
  const state = await loadState();
  if (state.recording && source.tabId === state.tabId) {
    state.paused = true;
    await saveState(state);
  }
});

chrome.tabs.onUpdated.addListener(async (tabId, change, tab) => {
  const state = await loadState();
  if (!state.recording || state.paused || tabId !== state.tabId) return;
  if (change.status === "complete" && tab.url) {
    state.pageUrl = sanitizeUrl(tab.url);
    state.steps.push({
      position: state.steps.length,
      action: "navigation",
      url: state.pageUrl,
      timestamp: new Date().toISOString(),
    });
    await saveState(state);
    await attachDebugger(tabId);
  }
});

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  (async () => {
    const state = await loadState();

    if (message.type === "capture-event") {
      if (!state.recording || state.paused) return sendResponse({ ok: false });
      if (sender.tab?.id !== state.tabId) return sendResponse({ ok: false });
      const payload = message.payload || {};
      state.steps.push({
        position: state.steps.length,
        action: payload.action,
        selector: payload.selector,
        label: payload.label,
        url: sanitizeUrl(payload.url || ""),
        timestamp: payload.timestamp || new Date().toISOString(),
      });
      if (payload.url) state.pageUrl = sanitizeUrl(payload.url);
      await saveState(state);
      return sendResponse({ ok: true });
    }

    if (message.type === "get-state") {
      return sendResponse(state);
    }

    if (message.type === "start") {
      const tabs = await chrome.tabs.query({ active: true, lastFocusedWindow: true });
      const tab =
        tabs.find((candidate) => candidate.url?.startsWith("http")) ||
        (await chrome.tabs.query({ lastFocusedWindow: true })).find((candidate) =>
          candidate.url?.startsWith("http"),
        );
      if (!tab?.id) return sendResponse({ error: "No recordable tab. Open the page you want to capture." });
      const next = emptyCapture();
      next.recording = true;
      next.tabId = tab.id;
      next.startedAt = new Date().toISOString();
      next.pageUrl = sanitizeUrl(tab.url || "");
      await saveState(next);
      await attachDebugger(tab.id);
      return sendResponse(next);
    }

    if (message.type === "pause") {
      state.paused = true;
      await saveState(state);
      return sendResponse(state);
    }

    if (message.type === "resume") {
      state.paused = false;
      await saveState(state);
      if (state.tabId) await attachDebugger(state.tabId);
      return sendResponse(state);
    }

    if (message.type === "screenshot" || message.type === "mark") {
      if (state.tabId) {
        const shot = await takeScreenshot(state.tabId);
        if (shot) state.screenshots.push(shot);
      }
      if (message.type === "mark") {
        state.marked = true;
        state.steps.push({
          position: state.steps.length,
          action: "mark",
          timestamp: new Date().toISOString(),
          url: state.pageUrl,
        });
      }
      await saveState(state);
      return sendResponse(state);
    }

    if (message.type === "remove-screenshot") {
      state.screenshots = state.screenshots.filter((_, index) => index !== message.index);
      await saveState(state);
      return sendResponse(state);
    }

    if (message.type === "stop") {
      state.recording = false;
      state.paused = false;
      await detachDebugger(state.tabId);
      await saveState(state);
      return sendResponse(state);
    }

    if (message.type === "reset") {
      await detachDebugger(state.tabId);
      const next = emptyCapture();
      await saveState(next);
      return sendResponse(next);
    }

    if (message.type === "browser-meta") {
      const tab = state.tabId ? await chrome.tabs.get(state.tabId) : null;
      return sendResponse({
        userAgent: navigator.userAgent,
        url: state.pageUrl,
        tabTitle: tab?.title || "",
      });
    }

    sendResponse({ error: "Unknown message" });
  })();
  return true;
});
});
