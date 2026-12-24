import { REPORT_STATUS_LABELS, SEVERITY_LABELS } from "./constants";
import type { ConsoleEvent, NetworkEvent, ReproductionStep } from "./schemas";

export type ExportableReport = {
  title: string;
  description: string;
  expected: string;
  actual: string;
  severity: keyof typeof SEVERITY_LABELS;
  status: keyof typeof REPORT_STATUS_LABELS;
  pageUrl: string;
  createdAt: string;
  browserMetadata: {
    browser?: string;
    browserVersion?: string;
    os?: string;
    viewport?: { width: number; height: number };
    url?: string;
    userAgent?: string;
  };
  steps: ReproductionStep[];
  consoleEvents: ConsoleEvent[];
  networkEvents: NetworkEvent[];
};

export function reportToMarkdown(report: ExportableReport): string {
  const lines: string[] = [];
  lines.push(`# ${report.title}`);
  lines.push("");
  lines.push(`- Status: ${REPORT_STATUS_LABELS[report.status]}`);
  lines.push(`- Severity: ${SEVERITY_LABELS[report.severity]}`);
  lines.push(`- Created: ${report.createdAt}`);
  if (report.pageUrl) lines.push(`- URL: ${report.pageUrl}`);
  lines.push("");
  lines.push("## Description");
  lines.push(report.description || "_None_");
  lines.push("");
  lines.push("## Expected");
  lines.push(report.expected || "_None_");
  lines.push("");
  lines.push("## Actual");
  lines.push(report.actual || "_None_");
  lines.push("");
  lines.push("## Steps");
  if (report.steps.length === 0) {
    lines.push("_No steps recorded_");
  } else {
    for (const step of report.steps) {
      const target = step.label || step.selector || step.url || "";
      lines.push(
        `${step.position + 1}. [${step.timestamp}] ${step.action}${target ? ` — ${target}` : ""}`,
      );
    }
  }
  lines.push("");
  lines.push("## Browser");
  const meta = report.browserMetadata || {};
  lines.push(`- Browser: ${[meta.browser, meta.browserVersion].filter(Boolean).join(" ") || "unknown"}`);
  lines.push(`- OS: ${meta.os || "unknown"}`);
  if (meta.viewport) {
    lines.push(`- Viewport: ${meta.viewport.width}×${meta.viewport.height}`);
  }
  if (meta.url) lines.push(`- Page: ${meta.url}`);
  lines.push("");
  lines.push("## Console errors");
  const errors = report.consoleEvents.filter((e) => e.level === "error");
  if (errors.length === 0) lines.push("_None_");
  else {
    for (const event of errors) {
      lines.push(`- [${event.timestamp}] ${event.message}`);
    }
  }
  lines.push("");
  lines.push("## Network failures");
  if (report.networkEvents.length === 0) lines.push("_None_");
  else {
    for (const event of report.networkEvents) {
      lines.push(
        `- [${event.timestamp}] ${event.method} ${event.url} → ${event.status ?? "failed"}${
          event.durationMs != null ? ` (${Math.round(event.durationMs)}ms)` : ""
        }`,
      );
    }
  }
  lines.push("");
  return lines.join("\n");
}

export function githubIssueUrl(repo: string, report: ExportableReport): string {
  const title = encodeURIComponent(report.title);
  const body = encodeURIComponent(reportToMarkdown(report));
  const base = repo.replace(/\/$/, "");
  return `${base}/issues/new?title=${title}&body=${body}`;
}

export function reportToJson(report: unknown): string {
  return JSON.stringify(report, null, 2);
}
