import { defineConfig } from "wxt";

export default defineConfig({
  modules: ["@wxt-dev/module-react"],
  manifest: {
    minimum_chrome_version: "118",
    name: "Reprism",
    description: "Capture what happened. Understand why. Prove the fix.",
    permissions: ["storage", "tabs", "activeTab", "scripting", "debugger"],
    host_permissions: ["<all_urls>"],
    action: { default_title: "Reprism" },
    icons: {
      "16": "icon-16.png",
      "32": "icon-32.png",
      "48": "icon-48.png",
      "128": "icon-128.png",
    },
  },
});
