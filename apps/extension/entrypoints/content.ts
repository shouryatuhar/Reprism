export default defineContentScript({
  matches: ["http://*/*", "https://*/*"],
  runAt: "document_start",
  main() {
    const scope = globalThis as typeof globalThis & { reprismContentInstalled?: boolean };
    if (scope.reprismContentInstalled) return;
    scope.reprismContentInstalled = true;

    function send(action: "click" | "submit" | "metadata", details: object) {
      chrome.runtime.sendMessage({
        type: "capture-event", payload: { action, url: location.href, ...details },
      }).catch(() => undefined);
    }

    function selector(target: Element | null) {
      if (!target) return "";
      const testId = target.getAttribute("data-testid");
      if (testId) return `[data-testid="${CSS.escape(testId)}"]`;
      return target.id ? `#${CSS.escape(target.id)}` : target.tagName.toLowerCase();
    }

    document.addEventListener("click", (event) => {
      if (!event.isTrusted || !(event.target instanceof Element)) return;
      const target = event.target.closest("a,button,input,[role=button]") || event.target;
      send("click", { selector: selector(target) });
    }, true);

    document.addEventListener("submit", (event) => {
      if (!event.isTrusted) return;
      send("submit", { selector: selector(event.target instanceof Element ? event.target : null) });
    }, true);

    function viewport() {
      send("metadata", { viewport: { width: window.innerWidth, height: window.innerHeight } });
    }

    chrome.runtime.onMessage.addListener((message) => {
      if (message.type === "request-viewport") viewport();
    });
    window.addEventListener("DOMContentLoaded", viewport, { once: true });
  },
});
