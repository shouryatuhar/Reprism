export const PRODUCT_NAME = "Reprism";
export const TAGLINE = "Every bug has a story. Reproduce it.";
export const SUPPORTING_LINE = "Capture what happened. Understand why. Prove the fix.";

export const REPORT_STATUSES = [
  "open",
  "in_progress",
  "ready_for_verification",
  "verified",
  "closed",
] as const;

export const REPORT_STATUS_LABELS: Record<(typeof REPORT_STATUSES)[number], string> = {
  open: "Open",
  in_progress: "In progress",
  ready_for_verification: "Ready for verification",
  verified: "Verified",
  closed: "Closed",
};

export const SEVERITIES = ["low", "medium", "high", "critical"] as const;

export const SEVERITY_LABELS: Record<(typeof SEVERITIES)[number], string> = {
  low: "Low",
  medium: "Medium",
  high: "High",
  critical: "Critical",
};

export const VERIFICATION_STATUSES = [
  "pending",
  "running",
  "passed",
  "failed",
  "unsupported",
] as const;

export const VERIFICATION_STATUS_LABELS: Record<
  (typeof VERIFICATION_STATUSES)[number],
  string
> = {
  pending: "Pending",
  running: "Running",
  passed: "Passed",
  failed: "Failed",
  unsupported: "Unsupported",
};

export const CONSOLE_LEVELS = ["error", "warning", "warn"] as const;

export const MAX_REPORT_BYTES = 4_000_000;
export const MAX_SCREENSHOT_BYTES = 1_500_000;
export const MAX_SCREENSHOTS = 8;
export const MAX_STEPS = 200;
export const MAX_CONSOLE_EVENTS = 100;
export const MAX_NETWORK_EVENTS = 100;
export const MAX_TITLE_LENGTH = 160;
export const MAX_TEXT_LENGTH = 8000;
export const SHARE_TOKEN_BYTES = 32;

export const SENSITIVE_QUERY_KEYS = [
  "token",
  "access_token",
  "refresh_token",
  "id_token",
  "auth",
  "authorization",
  "api_key",
  "apikey",
  "key",
  "secret",
  "password",
  "passwd",
  "pwd",
  "session",
  "sessionid",
  "sid",
  "jwt",
  "code",
  "client_secret",
  "private_key",
  "signature",
  "sig",
];

export const SENSITIVE_HEADER_NAMES = [
  "authorization",
  "cookie",
  "set-cookie",
  "x-api-key",
  "x-auth-token",
  "proxy-authorization",
];

export const DEMO_SCENARIO_ID = "demo-checkout-500";
export const DEFAULT_DEMO_ORIGIN = "http://127.0.0.1:4173";
export const DEFAULT_APP_ORIGIN = "http://127.0.0.1:3000";

export const ATTACHMENTS_BUCKET = "attachments";
