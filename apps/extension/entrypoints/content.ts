export default defineContentScript({
  matches: ["http://*/*", "https://*/*"],
  runAt: "document_idle",
  main() {
    const send = (payload: unknown) => {
      chrome.runtime.sendMessage({ type: "capture-event", payload }).catch(() => undefined);
    };

    const describeEl = (el: Element | null) => {
      if (!el || !(el instanceof HTMLElement)) return { selector: "", label: "" };
      const testid = el.getAttribute("data-testid");
      const selector = testid
        ? `[data-testid="${testid}"]`
        : el.id
          ? `#${el.id}`
          : el.tagName.toLowerCase();
      const label = (el.getAttribute("aria-label") || el.innerText || el.getAttribute("name") || "")
        .trim()
        .slice(0, 80);
      return { selector, label };
    };

    document.addEventListener(
      "click",
      (event) => {
        const target = event.target instanceof Element ? event.target.closest("a,button,input,[role=button]") || event.target : null;
        const info = describeEl(target);
        send({
          action: "click",
          ...info,
          url: location.href,
          timestamp: new Date().toISOString(),
        });
      },
      true,
    );

    document.addEventListener(
      "submit",
      (event) => {
        const info = describeEl(event.target instanceof Element ? event.target : null);
        send({
          action: "submit",
          ...info,
          url: location.href,
          timestamp: new Date().toISOString(),
        });
      },
      true,
    );

    const notifyNav = () => {
      send({
        action: "navigation",
        url: location.href,
        timestamp: new Date().toISOString(),
      });
    };
    window.addEventListener("popstate", notifyNav);
    notifyNav();
  },
});
