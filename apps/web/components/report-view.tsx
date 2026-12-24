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

const panes = ["all", "console", "network", "screenshots"] as const;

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

function UrlText({ value }: { value?: string }) {
  if (!value) return <p className="mt-2 text-xs muted">URL not recorded</p>;
  const parts = value.split(/(?<=\/)/);
  return (
    <p className="mono url-wrap mt-2 text-xs leading-5">
      {parts.map((part, index) => (
        <span key={`${part}-${index}`}>
          {part}
          {part.endsWith("/") ? <wbr /> : null}
        </span>
      ))}
    </p>
  );
}

export function ReportView({ bundle, publicView = false }: { bundle: Bundle; publicView?: boolean }) {
  const { report } = bundle;
  const meta = report.browser_metadata || {};
  const [pane, setPane] = useState<(typeof panes)[number]>("all");
  const verified = report.status === "verified";
  const showConsole = pane === "all" || pane === "console";
  const showNetwork = pane === "all" || pane === "network";
  const showShots = pane === "all" || pane === "screenshots";

  return (
    <div className="workspace flex flex-col">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[var(--line)] px-4 py-3">
        <div>
          <p className="text-sm muted">{bundle.project?.name || "Shared report"}</p>
          <h1 className="text-2xl sm:text-3xl">{report.title}</h1>
        </div>
        <p className={`text-sm ${verified ? "mint" : "muted"}`}>
          {SEVERITY_LABELS[report.severity as keyof typeof SEVERITY_LABELS]} ·{" "}
          {REPORT_STATUS_LABELS[report.status as keyof typeof REPORT_STATUS_LABELS]}
        </p>
      </div>

      <div className="grid flex-1 lg:grid-cols-[200px_minmax(0,1fr)_240px]">
        <aside className="rail border-b px-3 py-3 lg:border-b-0 lg:border-r">
          <p className="text-[11px] uppercase tracking-[0.14em] muted">Timeline</p>
          <ol className="mt-3 space-y-3 text-sm">
            {bundle.steps.map((step) => (
              <li key={step.id || step.position}>
                <p>{step.position + 1}. {step.action} {step.label || step.selector || ""}</p>
                <p className="mono text-[11px] muted">{formatTime(step.timestamp)}</p>
              </li>
            ))}
          </ol>
        </aside>

        <section className="border-b border-[var(--line)] px-3 py-3 lg:border-b-0">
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
          <div className="solid mt-3 p-3">
            {pane === "all" ? (
              <div className="mb-3 border-b border-[var(--line)] pb-3">
                <p className="text-[11px] uppercase tracking-[0.14em] muted">Event log</p>
                <ul className="mt-2 space-y-1 text-sm">
                  {bundle.steps.map((step) => (
                    <li key={`step-${step.id || step.position}`} className="mono text-xs">
                      {step.position + 1}. {step.action} {step.label || step.selector || ""}
                    </li>
                  ))}
                  {bundle.consoleEvents.map((event) => (
                    <li key={`console-${event.id}`} className="mono text-xs text-[var(--danger)]">
                      {event.level}: {event.message}
                    </li>
                  ))}
                  {bundle.networkEvents.map((event) => (
                    <li key={`network-${event.id}`} className="mono url-wrap text-xs">
                      {event.method} {event.url} → {event.status ?? "failed"}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
            {showConsole ? (
              <div>
                <p className="text-[11px] uppercase tracking-[0.14em] muted">Console</p>
                <ul className="mt-2 space-y-1 text-sm">
                  {bundle.consoleEvents.length === 0 ? <li className="muted">None</li> : null}
                  {bundle.consoleEvents.map((event) => (
                    <li key={event.id} className="mono">{event.level}: {event.message}</li>
                  ))}
                </ul>
              </div>
            ) : null}
            {showNetwork ? (
              <div className={showConsole ? "mt-3 border-t border-[var(--line)] pt-3" : ""}>
                <p className="text-[11px] uppercase tracking-[0.14em] muted">Network</p>
                <ul className="mt-2 space-y-1 text-sm">
                  {bundle.networkEvents.length === 0 ? <li className="muted">None</li> : null}
                  {bundle.networkEvents.map((event) => (
                    <li key={event.id} className="mono url-wrap">
                      {event.method} {event.url} → {event.status ?? "failed"}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
            {showShots ? (
              <div className={showConsole || showNetwork ? "mt-3 border-t border-[var(--line)] pt-3" : ""}>
                <p className="text-[11px] uppercase tracking-[0.14em] muted">Screenshots</p>
                <div className="mt-2 grid gap-3">
                  {bundle.attachments.length === 0 ? <p className="text-sm muted">None</p> : null}
                  {bundle.attachments.map((attachment) =>
                    attachment.url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img key={attachment.id} src={attachment.url} alt="Bug screenshot" className="border border-[var(--line)]" />
                    ) : null,
                  )}
                </div>
              </div>
            ) : null}
          </div>
          <div className="mt-3 grid gap-3 md:grid-cols-2">
            <div className="solid p-3">
              <p className="text-xs muted">Expected</p>
              <p className="mt-1 text-sm whitespace-pre-wrap">{report.expected || "None"}</p>
            </div>
            <div className="solid p-3">
              <p className="text-xs muted">Actual</p>
              <p className="mt-1 text-sm whitespace-pre-wrap">{report.actual || "None"}</p>
            </div>
          </div>
        </section>

        <aside className="rail px-3 py-3 text-sm lg:border-l">
          <p className="text-[11px] uppercase tracking-[0.14em] muted">Metadata</p>
          <p className="mt-3">{[meta.browser, meta.browserVersion].filter(Boolean).join(" ") || "Browser not recorded"}</p>
          <p className="muted">{meta.os || "OS not recorded"} · {viewportLabel(meta)}</p>
          <UrlText value={report.page_url} />
          <p className="mono mt-2 text-xs muted">{formatTime(report.created_at)}</p>
          <p className="mt-3 text-sm whitespace-pre-wrap">{report.description || "No description"}</p>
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
