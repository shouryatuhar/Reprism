const ALLOWED_HOSTS = new Set(["127.0.0.1", "localhost"]);

export function assertAuthorizedDemoOrigin(origin: string): URL {
  let url: URL;
  try {
    url = new URL(origin);
  } catch {
    throw new Error("Demo origin is not a valid URL");
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new Error("Demo origin must be http or https");
  }
  if (!ALLOWED_HOSTS.has(url.hostname)) {
    throw new Error("Verification only opens the authorized local demo origin");
  }
  return url;
}

export function isPrivateOrInternalHost(hostname: string): boolean {
  if (hostname === "localhost" || hostname.endsWith(".localhost")) return true;
  if (hostname === "127.0.0.1" || hostname === "::1") return true;
  if (/^10\./.test(hostname)) return true;
  if (/^192\.168\./.test(hostname)) return true;
  if (/^172\.(1[6-9]|2\d|3[0-1])\./.test(hostname)) return true;
  if (hostname === "169.254.169.254") return true;
  return false;
}
