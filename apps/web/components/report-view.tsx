"use client";

import { useState } from "react";
import { Badge } from "./ui";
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

export function ReportView({ bundle, publicView = false }: { bundle: Bundle; publicView?: boolean }) {
  const { report } = bundle;
  const meta = report.browser_metadata || {};
  const [pane, setPane] = useState<(typeof panes)[number]>("console");
  const verified = report.status === "verified";

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-sm muted">{bundle.project?.name || "Shared report"}</p>
          <h1 className="text-3xl">{report.title}</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <Badge>{SEVERITY_LABELS[report.severity as keyof typeof SEVERITY_LABELS]}</Badge>
          <Badge tone={verified ? "verified" : "neutral"}>
            {REPORT_STATUS_LABELS[report.status as keyof typeof REPORT_STATUS_LABELS]}
          </Badge>
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-[240px_minmax(0,1fr)_240px]">
        <aside className="solid rounded-[22px] p-4">
          <p className="text-xs uppercase tracking-[0.14em] muted">Timeline</p>
          <ol className="mt-3 space-y-3 text-sm">
            {bundle.steps.map((step) => (
              <li key={step.id || step.position}>
                <p>{step.position + 1}. {step.action} {step.label || step.selector || ""}</p>
                <p className="mono text-[11px] muted">{step.timestamp}</p>
              </li>
            ))}
          </ol>
        </aside>

        <section className="solid rounded-[22px] p-4">
          <div className="flex flex-wrap gap-2">
            {panes.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setPane(item)}
                className={`rounded-full px-3 py-1 text-sm ${pane === item ? "bg-[var(--violet)] text-white" : "border border-[var(--line)]"}`}
              >
                {item}
              </button>
            ))}
          </div>
          <div className="mt-4">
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
                    <img key={attachment.id} src={attachment.url} alt="Bug screenshot" className="rounded-xl border border-[var(--line)]" />
                  ) : null,
                )}
              </div>
            ) : null}
          </div>
          <div className="mt-5 grid gap-3 md:grid-cols-2">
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

        <aside className="solid rounded-[22px] p-4 text-sm">
          <p className="text-xs uppercase tracking-[0.14em] muted">Metadata</p>
          <p className="mt-3">{meta.browser} {meta.browserVersion}</p>
          <p className="muted">{meta.os || "Unknown OS"} · {meta.viewport?.width || "?"}×{meta.viewport?.height || "?"}</p>
          <p className="mono mt-2 break-all text-xs">{report.page_url}</p>
          <p className="mono mt-2 text-xs muted">{new Date(report.created_at).toLocaleString()}</p>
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
