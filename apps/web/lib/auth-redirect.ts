export function safeAuthRedirect(value: string | null) {
  if (!value?.startsWith("/") || value.startsWith("//") || /[\\\u0000-\u0020]/.test(value)) return "/app";
  const url = new URL(value, "http://reprism.invalid");
  const path = url.pathname;
  if (path === "/app" || path.startsWith("/app/") || path === "/reset-password") {
    return `${path}${url.search}`;
  }
  return "/app";
}
