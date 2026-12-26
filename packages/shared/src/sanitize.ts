import { SENSITIVE_QUERY_KEYS } from "./constants";

const SECRET_PATTERNS: RegExp[] = [
  /\bBearer\s+[A-Za-z0-9._\-+=/]+/gi,
  /\b(?:api[_-]?key|access[_-]?token|refresh[_-]?token|id[_-]?token|secret|password|passwd|authorization)\s*[:=]\s*["']?[^"'\s]+/gi,
  /\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9._-]+\.[A-Za-z0-9._-]+\b/g,
  /\bsk_(?:live|test)_[A-Za-z0-9]+\b/g,
  /\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{20,}\b/g,
  /\bxox[baprs]-[A-Za-z0-9-]{10,}\b/g,
];

const SENSITIVE_KEY_SET = new Set(SENSITIVE_QUERY_KEYS.map((k) => k.toLowerCase()));

export function isSensitiveQueryKey(key: string): boolean {
  const normalized = key.toLowerCase().replace(/[^a-z0-9]/g, "");
  if (SENSITIVE_KEY_SET.has(key.toLowerCase())) return true;
  return SENSITIVE_QUERY_KEYS.some((candidate) =>
    normalized.includes(candidate.replace(/[^a-z0-9]/g, "")),
  );
}

export function sanitizeUrl(raw: string | null | undefined): string {
  if (!raw) return "";
  try {
    const url = new URL(raw, "http://local.invalid");
    const kept = new URLSearchParams();
    url.searchParams.forEach((value, key) => {
      if (isSensitiveQueryKey(key)) {
        kept.set(key, "[redacted]");
      } else {
        kept.set(key, redactSecrets(value));
      }
    });
    if (url.protocol !== "http:" && url.protocol !== "https:") return "";
    url.username = "";
    url.password = "";
    url.pathname = redactSecrets(url.pathname);
    url.search = kept.toString();
    url.hash = "";
    if (url.origin === "http://local.invalid") {
      return `${url.pathname}${url.search}`.slice(0, 2048);
    }
    return url.toString().slice(0, 2048);
  } catch {
    return redactSecrets(String(raw)).slice(0, 2048);
  }
}

export function redactSecrets(input: string | null | undefined): string {
  if (!input) return "";
  let output = input;
  for (const pattern of SECRET_PATTERNS) {
    output = output.replace(pattern, "[redacted]");
  }
  return output;
}

export function sanitizeConsoleMessage(message: string): string {
  return redactSecrets(message).slice(0, 4000);
}

export function stripTypedValues<T extends Record<string, unknown>>(payload: T): T {
  const clone = { ...payload };
  for (const key of Object.keys(clone)) {
    const lower = key.toLowerCase();
    if (
      lower.includes("password") ||
      lower.includes("value") ||
      lower === "cookie" ||
      lower === "cookies" ||
      lower.includes("authorization") ||
      lower.includes("token")
    ) {
      delete clone[key];
    }
  }
  return clone;
}

export function hashToken(token: string): Promise<string> {
  const data = new TextEncoder().encode(token);
  return crypto.subtle.digest("SHA-256", data).then((buf) =>
    Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join(""),
  );
}

export function generateShareToken(): string {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}
