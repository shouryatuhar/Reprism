"use client";

import { useState } from "react";
import { REPORT_STATUS_LABELS, SEVERITY_LABELS } from "@reprism/shared";

type Bundle = {
  report: Record<string, any>;
  project?: { id: string; name: string } | null;
  steps: any[];
  consoleEvents: any[];
  networkEvents: any[];
  attachments: any[];
  runs?: any[];
};

const panes = ["console", "network", "screenshots"] as const;

function formatTime(value?: string) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString();
}

function viewportLabel(meta: Record<string, any>) {
  const width = meta.viewport?.width;
  const height = meta.viewport?.height;
  if (!width || !height) return "Viewport not recorded";
  return `${width}×${height}`;
}

export function ReportView({ bundle, publicView = false }: { bundle: Bundle; publicView?: boolean }) {
  const { report } = bundle;
  const meta = report.browser_metadata || {};
  const [pane, setPane] = useState<(typeof panes)[number]>("console");
  const verified = report.status === "verified";

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[var(--line)] pb-4">
        <div>
          <p className="text-sm muted">{bundle.project?.name || "Shared report"}</p>
          <h1 className="text-3xl">{report.title}</h1>
        </div>
        <p className={`text-sm ${verified ? "mint" : "muted"}`}>
          {SEVERITY_LABELS[report.severity as keyof typeof SEVERITY_LABELS]} ·{" "}
          {REPORT_STATUS_LABELS[report.status as keyof typeof REPORT_STATUS_LABELS]}
        </p>
      </div>

      <div className="grid lg:grid-cols-[220px_minmax(0,1fr)_220px]">
        <aside className="border-b border-[var(--line)] py-4 lg:border-b-0 lg:border-r lg:pr-4">
          <p className="text-xs uppercase tracking-[0.14em] muted">Timeline</p>
          <ol className="mt-3 space-y-3 text-sm">
            {bundle.steps.map((step) => (
              <li key={step.id || step.position}>
                <p>{step.position + 1}. {step.action} {step.label || step.selector || ""}</p>
                <p className="mono text-[11px] muted">{formatTime(step.timestamp)}</p>
              </li>
            ))}
          </ol>
        </aside>

        <section className="border-b border-[var(--line)] py-4 lg:border-b-0 lg:px-4">
          <div className="flex flex-wrap gap-4 border-b border-[var(--line)]">
            {panes.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setPane(item)}
                className={`pb-2 text-sm ${pane === item ? "border-b-2 border-[var(--violet)]" : "muted"}`}
              >
                {item}
              </button>
            ))}
          </div>
          <div className="mt-4 min-h-[180px]">
            {pane === "console" ? (
              <ul className="space-y-2 text-sm">
                {bundle.consoleEvents.length === 0 ? <li className="muted">None</li> : null}
                {bundle.consoleEvents.map((event) => (
                  <li key={event.id} className="mono">{event.level}: {event.message}</li>
                ))}
              </ul>
            ) : null}
            {pane === "network" ? (
              <ul className="space-y-2 text-sm">
                {bundle.networkEvents.length === 0 ? <li className="muted">None</li> : null}
                {bundle.networkEvents.map((event) => (
                  <li key={event.id} className="mono">
                    {event.method} {event.url} → {event.status ?? "failed"}
                  </li>
                ))}
              </ul>
            ) : null}
            {pane === "screenshots" ? (
              <div className="grid gap-3">
                {bundle.attachments.length === 0 ? <p className="text-sm muted">None</p> : null}
                {bundle.attachments.map((attachment) =>
                  attachment.url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img key={attachment.id} src={attachment.url} alt="Bug screenshot" className="border border-[var(--line)]" />
                  ) : null,
                )}
              </div>
            ) : null}
          </div>
          <div className="mt-6 grid gap-4 border-t border-[var(--line)] pt-4 md:grid-cols-2">
            <div>
              <p className="text-xs muted">Expected</p>
              <p className="mt-1 text-sm whitespace-pre-wrap">{report.expected || "None"}</p>
            </div>
            <div>
              <p className="text-xs muted">Actual</p>
              <p className="mt-1 text-sm whitespace-pre-wrap">{report.actual || "None"}</p>
            </div>
          </div>
        </section>

        <aside className="py-4 text-sm lg:border-l lg:border-[var(--line)] lg:pl-4">
          <p className="text-xs uppercase tracking-[0.14em] muted">Metadata</p>
          <p className="mt-3">{[meta.browser, meta.browserVersion].filter(Boolean).join(" ") || "Browser not recorded"}</p>
          <p className="muted">{meta.os || "OS not recorded"} · {viewportLabel(meta)}</p>
          <p className="mono mt-2 break-all text-xs">{report.page_url}</p>
          <p className="mono mt-2 text-xs muted">{formatTime(report.created_at)}</p>
          <p className="mt-4 text-sm whitespace-pre-wrap">{report.description || "No description"}</p>
          {!publicView && bundle.runs ? (
            <div className="mt-4">
              <p className="text-xs muted">Verification</p>
              <ul className="mt-2 space-y-1">
                {bundle.runs.length === 0 ? <li className="muted">No runs yet</li> : null}
                {bundle.runs.map((run) => (
                  <li key={run.id} className={run.status === "passed" ? "mint" : ""}>
                    {run.status} · {run.result?.summary || "Pending"}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </aside>
      </div>
    </div>
  );
}
