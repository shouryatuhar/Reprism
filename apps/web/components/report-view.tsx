"use client";

import { useState, type ReactNode } from "react";
import { browserMetadataSchema, REPORT_STATUS_LABELS, SEVERITY_LABELS, type BrowserMetadata } from "@reprism/shared";
import type { Row } from "@/lib/supabase/database";

type Bundle = {
  report: Pick<Row<"reports">, "title" | "description" | "expected" | "actual" | "status" | "severity" | "page_url" | "browser_metadata" | "created_at">;
  project?: { id: string; name: string } | null;
  steps: Row<"reproduction_steps">[];
  consoleEvents: Row<"console_events">[];
  networkEvents: Row<"network_events">[];
  attachments: { id: string; url: string | null }[];
  runs?: Row<"verification_runs">[];
};

const panes = ["all", "console", "network", "screenshots"] as const;

function formatTime(value?: string) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString();
}

function viewportLabel(meta: Partial<BrowserMetadata>) {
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

export function ReportView({ bundle, publicView = false, actions }: { bundle: Bundle; publicView?: boolean; actions?: ReactNode }) {
  const { report } = bundle;
  const meta: Partial<BrowserMetadata> = browserMetadataSchema.safeParse(report.browser_metadata).data ?? {};
  const [pane, setPane] = useState<(typeof panes)[number]>("screenshots");
  const [copied, setCopied] = useState("");
  const [selectedStep, setSelectedStep] = useState<number | null>(null);
  async function copyEvidence(kind: string, value: string) {
    try { await navigator.clipboard.writeText(value); setCopied(kind); } catch { setCopied("Select the evidence text to copy it."); }
  }
  const verified = report.status === "verified";
  const showConsole = pane === "all" || pane === "console";
  const showNetwork = pane === "all" || pane === "network";
  const showShots = pane === "all" || pane === "screenshots";

  return (
    <div className="workspace report-workspace flex flex-col">
      <div className="report-head flex flex-wrap items-end justify-between gap-3 border-b border-[var(--line)] px-4 py-3">
        <div>
          <p className="eyebrow">{bundle.project?.name || "Shared report"} / Incident report</p>
          <h1 className="text-2xl sm:text-3xl">{report.title}</h1>
          <p className="mt-2 max-w-2xl text-sm muted">{report.description || "Captured browser evidence and reproduction steps."}</p>
        </div>
        <p className={`status-pill text-sm ${verified ? "mint" : "muted"}`}>
          {SEVERITY_LABELS[report.severity as keyof typeof SEVERITY_LABELS]} ·{" "}
          {REPORT_STATUS_LABELS[report.status as keyof typeof REPORT_STATUS_LABELS]}
        </p>
      </div>

      <div className="report-grid grid flex-1 lg:grid-cols-[245px_minmax(0,1fr)_255px]">
        <aside className="report-timeline rail border-b px-3 py-3 lg:border-b-0 lg:border-r">
          <p className="eyebrow">Reproduction timeline</p>
          <ol className="mt-3 space-y-3 text-sm">
            {bundle.steps.map((step) => (
              <li key={step.id || step.position} className={`report-step ${selectedStep === step.position ? "selected-step" : ""}`}>
                <p><span className="mono step-number">{String(step.position + 1).padStart(2, "0")}</span><button type="button" className="timeline-select capitalize" aria-pressed={selectedStep === step.position} onClick={() => { setSelectedStep(step.position); setPane("all"); }}>{step.action}</button></p>
                <p className="mono url-wrap text-[11px] muted">{step.label || step.selector || step.url || "Browser interaction"}</p>
                <p className="mono text-[11px] muted">{formatTime(step.timestamp)}</p>
              </li>
            ))}
          </ol>
        </aside>

        <section className="report-main border-b border-[var(--line)] px-3 py-3 lg:border-b-0">
          <div className="report-main-heading"><p className="eyebrow">Captured evidence</p><p className="mono url-wrap text-xs muted">{report.page_url}</p></div>
          <div className="evidence-tabs flex flex-wrap gap-4 border-b border-[var(--line)]" role="tablist" aria-label="Evidence type">
            {panes.map((item) => (
              <button
                key={item}
                type="button"
                role="tab"
                aria-selected={pane === item}
                onClick={() => setPane(item)}
                className={`pb-2 text-sm ${pane === item ? "border-b-2 border-[var(--violet)]" : "muted"}`}
              >
                {item}
              </button>
            ))}
          </div>
          <div className="solid mt-3 p-3">
            {copied ? <p role="status" className="text-xs muted">{copied === "console" || copied === "network" ? "Evidence copied." : copied}</p> : null}
            {pane === "all" ? (
              <div className="mb-3 border-b border-[var(--line)] pb-3">
                <p className="text-[11px] uppercase tracking-[0.14em] muted">Event log</p>
                <ul className="mt-2 space-y-1 text-sm">
                  {bundle.steps.map((step) => (
                    <li key={`step-${step.id || step.position}`} className="mono text-xs">
                      {step.position + 1}. {step.action} {step.label || step.selector || step.url || ""}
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
                <div className="flex items-center justify-between"><p className="text-[11px] uppercase tracking-[0.14em] muted">Console</p><button type="button" className="evidence-copy" onClick={() => copyEvidence("console", bundle.consoleEvents.map((event) => `${event.level}: ${event.message}`).join("\n"))}>{copied === "console" ? "Copied ✓" : "Copy console"}</button></div>
                <ul className="mt-2 space-y-1 text-sm">
                  {bundle.consoleEvents.length === 0 ? <li className="muted">None</li> : null}
                  {bundle.consoleEvents.map((event) => (
                    <li key={event.id} className="mono url-wrap">{event.level}: {event.message}</li>
                  ))}
                </ul>
              </div>
            ) : null}
            {showNetwork ? (
              <div className={showConsole ? "mt-3 border-t border-[var(--line)] pt-3" : ""}>
                <div className="flex items-center justify-between"><p className="text-[11px] uppercase tracking-[0.14em] muted">Network</p><button type="button" className="evidence-copy" onClick={() => copyEvidence("network", bundle.networkEvents.map((event) => `${event.method} ${event.url} → ${event.status ?? "failed"}`).join("\n"))}>{copied === "network" ? "Copied ✓" : "Copy requests"}</button></div>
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
                  {bundle.attachments.length === 0 ? <div className="evidence-empty"><span className="text-3xl">◫</span><p>No screenshot in this recording</p><p className="text-xs muted">The timeline, console, and request evidence are still available.</p></div> : null}
                  {bundle.attachments.map((attachment) =>
                    attachment.url ? (
                      <a key={attachment.id} href={attachment.url} target="_blank" rel="noreferrer" aria-label="Open screenshot at full size">
                        {/* Signed and shared evidence URLs must reach the browser directly. */}
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={attachment.url} alt="Recorded browser screenshot" className="border border-[var(--line)]" />
                      </a>
                    ) : <p key={attachment.id} className="text-sm muted">Screenshot unavailable</p>,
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

        <aside className="report-inspector rail px-3 py-3 text-sm lg:border-l">
          <p className="text-[11px] uppercase tracking-[0.14em] muted">Metadata</p>
          <p className="mt-3">{[meta.browser, meta.browserVersion].filter(Boolean).join(" ") || "Browser not recorded"}</p>
          <p className="muted">{meta.os || "OS not recorded"} · {viewportLabel(meta)}</p>
          <UrlText value={report.page_url} />
          <p className="mono mt-2 text-xs muted">{formatTime(report.created_at)}</p>
          {actions ? <div className="report-action-slot"><p className="eyebrow">Report actions</p>{actions}</div> : null}
          {!publicView && bundle.runs ? (
            <div className="mt-4">
              <p className="text-xs muted">Verification</p>
              <ul className="mt-2 space-y-1">
                {bundle.runs.length === 0 ? <li className="muted">No runs yet</li> : null}
                {bundle.runs.map((run) => (
                  <li key={run.id} className={run.status === "passed" ? "mint" : ""}>
                    <details>
                      <summary>{run.status} · {formatTime(run.finished_at ?? run.created_at)}</summary>
                      <p className="mt-1 url-wrap">{run.result?.summary || (run.status === "failed" ? "The run did not complete." : "Run in progress.")}</p>
                      {run.result?.checks.map((check) => (
                        <p key={check.name} className="mt-1 text-xs url-wrap">
                          {check.passed ? "Passed" : "Failed"} · {check.name}
                          {check.expected && check.actual !== undefined ? ` (expected ${check.expected}, received ${check.actual})` : ""}
                          {check.detail ? ` · ${check.detail}` : ""}
                        </p>
                      ))}
                    </details>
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
