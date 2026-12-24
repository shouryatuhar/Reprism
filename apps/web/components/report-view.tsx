import { Badge, Card } from "./ui";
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

export function ReportView({ bundle, publicView = false }: { bundle: Bundle; publicView?: boolean }) {
  const { report } = bundle;
  const meta = report.browser_metadata || {};
  return (
    <div className="space-y-4">
      <div>
        <p className="text-sm muted">{bundle.project?.name || "Shared report"}</p>
        <h1 className="text-3xl font-semibold tracking-tight">{report.title}</h1>
        <div className="mt-2 flex flex-wrap gap-2">
          <Badge>{SEVERITY_LABELS[report.severity as keyof typeof SEVERITY_LABELS]}</Badge>
          <Badge>{REPORT_STATUS_LABELS[report.status as keyof typeof REPORT_STATUS_LABELS]}</Badge>
          <Badge>{new Date(report.created_at).toLocaleString()}</Badge>
        </div>
      </div>
      <Card>
        <h2 className="font-medium">Description</h2>
        <p className="mt-2 text-sm whitespace-pre-wrap">{report.description || "None"}</p>
      </Card>
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <h2 className="font-medium">Expected</h2>
          <p className="mt-2 text-sm whitespace-pre-wrap">{report.expected || "None"}</p>
        </Card>
        <Card>
          <h2 className="font-medium">Actual</h2>
          <p className="mt-2 text-sm whitespace-pre-wrap">{report.actual || "None"}</p>
        </Card>
      </div>
      <Card>
        <h2 className="font-medium">Steps</h2>
        <ol className="mt-3 space-y-2 text-sm">
          {bundle.steps.map((step) => (
            <li key={step.id || step.position}>
              {step.position + 1}. {step.action} {step.label || step.selector || step.url || ""}{" "}
              <span className="muted">{step.timestamp}</span>
            </li>
          ))}
        </ol>
      </Card>
      <Card>
        <h2 className="font-medium">Browser</h2>
        <p className="mt-2 text-sm muted">
          {meta.browser} {meta.browserVersion} · {meta.os} · {meta.viewport?.width}×{meta.viewport?.height}
        </p>
        <p className="text-sm">{report.page_url}</p>
      </Card>
      <Card>
        <h2 className="font-medium">Console</h2>
        <ul className="mt-2 space-y-1 text-sm">
          {bundle.consoleEvents.length === 0 ? <li className="muted">None</li> : null}
          {bundle.consoleEvents.map((event) => (
            <li key={event.id}>{event.level}: {event.message}</li>
          ))}
        </ul>
      </Card>
      <Card>
        <h2 className="font-medium">Network failures</h2>
        <ul className="mt-2 space-y-1 text-sm">
          {bundle.networkEvents.length === 0 ? <li className="muted">None</li> : null}
          {bundle.networkEvents.map((event) => (
            <li key={event.id}>
              {event.method} {event.url} → {event.status ?? "failed"}
            </li>
          ))}
        </ul>
      </Card>
      <Card>
        <h2 className="font-medium">Screenshots</h2>
        <div className="mt-3 grid gap-3 md:grid-cols-2">
          {bundle.attachments.length === 0 ? <p className="text-sm muted">None</p> : null}
          {bundle.attachments.map((attachment) =>
            attachment.url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={attachment.id} src={attachment.url} alt="Bug screenshot" className="rounded-lg border border-[var(--line)]" />
            ) : null,
          )}
        </div>
      </Card>
      {!publicView && bundle.runs ? (
        <Card>
          <h2 className="font-medium">Verification history</h2>
          <ul className="mt-2 space-y-2 text-sm">
            {bundle.runs.length === 0 ? <li className="muted">No runs yet</li> : null}
            {bundle.runs.map((run) => (
              <li key={run.id}>
                {run.status} · {run.result?.summary || "Pending"} · {run.created_at}
              </li>
            ))}
          </ul>
        </Card>
      ) : null}
    </div>
  );
}
