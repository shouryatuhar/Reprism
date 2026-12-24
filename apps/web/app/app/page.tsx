import Link from "next/link";
import { createServerSupabase } from "@/lib/supabase/server";
import { loadReportBundle } from "@/lib/reports";
import { REPORT_STATUS_LABELS, SEVERITY_LABELS } from "@reprism/shared";

export default async function DashboardPage() {
  const supabase = await createServerSupabase();
  const { data: projects } = await supabase.from("projects").select("id, name");
  const projectName = new Map((projects || []).map((project) => [project.id, project.name]));
  const { data: reports } = await supabase
    .from("reports")
    .select("id, title, status, severity, created_at, project_id, page_url, expected, actual, description")
    .order("created_at", { ascending: false })
    .limit(20);
  const { count: reportCount } = await supabase.from("reports").select("id", { count: "exact", head: true });
  const { count: openCount } = await supabase
    .from("reports")
    .select("id", { count: "exact", head: true })
    .eq("status", "open");
  const latest = reports?.[0];
  const latestBundle = latest ? await loadReportBundle(supabase, latest.id) : null;

  return (
    <div className="workspace flex flex-col">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[var(--line)] px-4 py-3">
        <div>
          <p className="text-[11px] uppercase tracking-[0.16em] muted">Debugging workspace</p>
          <h1 className="text-2xl">Reports</h1>
        </div>
        <p className="mono text-xs muted">
          {projects?.length ?? 0} projects · {reportCount ?? 0} reports · {openCount ?? 0} open
        </p>
      </div>

      {!reports?.length ? (
        <div className="px-4 py-10">
          <h2 className="text-2xl">No reports yet</h2>
          <p className="mt-2 muted">Create a project, load the extension, and record a bug on the selected tab.</p>
          <Link href="/app/projects/new" className="btn mt-6 inline-flex">Create a project</Link>
        </div>
      ) : (
        <div className="grid min-h-0 flex-1 lg:grid-cols-[minmax(0,1.05fr)_minmax(320px,0.95fr)]">
          <div className="flex min-w-0 flex-col border-b border-[var(--line)] lg:border-b-0 lg:border-r">
            {reports.map((report) => (
              <Link key={report.id} href={`/app/reports/${report.id}`} className="block border-b border-[var(--line)] px-4 py-3 hover:bg-white/5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p>{report.title}</p>
                  <p className={`text-xs ${report.status === "verified" ? "mint" : "muted"}`}>
                    {REPORT_STATUS_LABELS[report.status as keyof typeof REPORT_STATUS_LABELS]}
                  </p>
                </div>
                <p className="mt-1 text-xs muted">
                  {projectName.get(report.project_id) || "—"} · {SEVERITY_LABELS[report.severity as keyof typeof SEVERITY_LABELS]} · expected {report.expected || "—"} · actual {report.actual || "—"}
                </p>
                <p className="mono url-wrap mt-1 text-[11px] ice">{report.page_url}</p>
              </Link>
            ))}
            {latestBundle ? (
              <div className="px-4 py-3">
                <p className="text-[11px] uppercase tracking-[0.14em] muted">Open evidence</p>
                <div className="solid mt-3 p-3">
                  <p className="text-[11px] uppercase tracking-[0.14em] muted">Timeline</p>
                  <ol className="mt-2 space-y-1">
                    {latestBundle.steps.map((step) => (
                      <li key={step.id || step.position} className="mono text-xs">
                        {step.position + 1}. {step.action} {step.label || step.selector || ""}
                      </li>
                    ))}
                  </ol>
                  <p className="mt-3 text-[11px] uppercase tracking-[0.14em] muted">Console</p>
                  {latestBundle.consoleEvents.length === 0 ? <p className="mt-1 text-xs muted">None</p> : null}
                  {latestBundle.consoleEvents.map((event) => (
                    <p key={event.id} className="mono mt-1 text-xs text-[var(--danger)]">{event.level}: {event.message}</p>
                  ))}
                  <p className="mt-3 text-[11px] uppercase tracking-[0.14em] muted">Network</p>
                  {latestBundle.networkEvents.length === 0 ? <p className="mt-1 text-xs muted">None</p> : null}
                  {latestBundle.networkEvents.map((event) => (
                    <p key={event.id} className="mono url-wrap mt-1 text-xs">
                      {event.method} {event.url} → {event.status ?? "failed"}
                    </p>
                  ))}
                </div>
              </div>
            ) : null}
          </div>
          {latest && latestBundle ? (
            <aside className="rail px-4 py-4">
              <p className="text-[11px] uppercase tracking-[0.16em] muted">Latest report</p>
              <h2 className="mt-2 text-2xl">{latest.title}</h2>
              <p className="mt-2 text-sm muted">
                {projectName.get(latest.project_id) || "—"} · {SEVERITY_LABELS[latest.severity as keyof typeof SEVERITY_LABELS]} ·{" "}
                {REPORT_STATUS_LABELS[latest.status as keyof typeof REPORT_STATUS_LABELS]}
              </p>
              <p className="mono url-wrap mt-3 text-xs ice">{latest.page_url}</p>
              <p className="mt-3 text-sm">{latest.description || "No description"}</p>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <div className="solid p-3">
                  <p className="text-xs muted">Expected</p>
                  <p className="mt-1 text-sm">{latest.expected || "None"}</p>
                </div>
                <div className="solid p-3">
                  <p className="text-xs muted">Actual</p>
                  <p className="mt-1 text-sm">{latest.actual || "None"}</p>
                </div>
              </div>
              <div className="mt-4">
                <p className="text-[11px] uppercase tracking-[0.14em] muted">Timeline</p>
                <ol className="mt-2 space-y-1 text-sm">
                  {latestBundle.steps.map((step) => (
                    <li key={step.id || step.position} className="mono text-xs">
                      {step.position + 1}. {step.action} {step.label || step.selector || ""}
                    </li>
                  ))}
                </ol>
              </div>
              <div className="solid mt-4 p-3">
                <p className="text-[11px] uppercase tracking-[0.14em] muted">Evidence</p>
                {latestBundle.consoleEvents.map((event) => (
                  <p key={event.id} className="mono mt-2 text-xs text-[var(--danger)]">{event.level}: {event.message}</p>
                ))}
                {latestBundle.networkEvents.map((event) => (
                  <p key={event.id} className="mono url-wrap mt-1 text-xs">{event.method} {event.url} → {event.status ?? "failed"}</p>
                ))}
                {latestBundle.consoleEvents.length === 0 && latestBundle.networkEvents.length === 0 ? (
                  <p className="mt-2 text-xs muted">No console or network evidence</p>
                ) : null}
              </div>
              <Link href={`/app/reports/${latest.id}`} className="btn mt-4 inline-flex">Open report</Link>
            </aside>
          ) : null}
        </div>
      )}
    </div>
  );
}
