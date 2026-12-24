import Link from "next/link";
import { createServerSupabase } from "@/lib/supabase/server";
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

  return (
    <div className="workspace flex min-h-[calc(100vh-1.5rem)] flex-col">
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
        <div className="grid min-h-0 flex-1 lg:grid-cols-[minmax(0,1.2fr)_minmax(280px,0.8fr)]">
          <div className="min-w-0 border-b border-[var(--line)] lg:border-b-0 lg:border-r">
            <div className="md:hidden">
              {reports.map((report) => (
                <Link key={report.id} href={`/app/reports/${report.id}`} className="block border-b border-[var(--line)] px-4 py-3">
                  <p>{report.title}</p>
                  <p className="mt-1 text-xs muted">
                    {projectName.get(report.project_id) || "—"} · {SEVERITY_LABELS[report.severity as keyof typeof SEVERITY_LABELS]} ·{" "}
                    {REPORT_STATUS_LABELS[report.status as keyof typeof REPORT_STATUS_LABELS]}
                  </p>
                  <p className="mono mt-1 truncate text-[11px] ice">{report.page_url}</p>
                </Link>
              ))}
            </div>
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left text-sm">
                <thead className="text-[11px] uppercase tracking-[0.14em] muted">
                  <tr className="border-b border-[var(--line)]">
                    <th className="px-4 py-2 font-medium">Report</th>
                    <th className="px-4 py-2 font-medium">Project</th>
                    <th className="px-4 py-2 font-medium">Severity</th>
                    <th className="px-4 py-2 font-medium">Status</th>
                    <th className="px-4 py-2 font-medium">Page</th>
                  </tr>
                </thead>
                <tbody>
                  {reports.map((report) => (
                    <tr key={report.id} className="border-b border-[var(--line)] hover:bg-white/5">
                      <td className="px-4 py-2.5">
                        <Link href={`/app/reports/${report.id}`}>{report.title}</Link>
                      </td>
                      <td className="px-4 py-2.5 muted">{projectName.get(report.project_id) || "—"}</td>
                      <td className="px-4 py-2.5">{SEVERITY_LABELS[report.severity as keyof typeof SEVERITY_LABELS]}</td>
                      <td className={`px-4 py-2.5 ${report.status === "verified" ? "mint" : ""}`}>
                        {REPORT_STATUS_LABELS[report.status as keyof typeof REPORT_STATUS_LABELS]}
                      </td>
                      <td className="mono max-w-[220px] truncate px-4 py-2.5 text-xs ice">{report.page_url}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          {latest ? (
            <aside className="rail px-4 py-4">
              <p className="text-[11px] uppercase tracking-[0.16em] muted">Latest report</p>
              <h2 className="mt-2 text-2xl">{latest.title}</h2>
              <p className="mt-2 text-sm muted">
                {projectName.get(latest.project_id) || "—"} · {SEVERITY_LABELS[latest.severity as keyof typeof SEVERITY_LABELS]} ·{" "}
                {REPORT_STATUS_LABELS[latest.status as keyof typeof REPORT_STATUS_LABELS]}
              </p>
              <p className="mono url-wrap mt-3 text-xs ice">{latest.page_url}</p>
              <p className="mt-4 text-sm">{latest.description || "No description"}</p>
              <div className="mt-4 grid gap-3">
                <div className="solid p-3">
                  <p className="text-xs muted">Expected</p>
                  <p className="mt-1 text-sm">{latest.expected || "None"}</p>
                </div>
                <div className="solid p-3">
                  <p className="text-xs muted">Actual</p>
                  <p className="mt-1 text-sm">{latest.actual || "None"}</p>
                </div>
              </div>
              <Link href={`/app/reports/${latest.id}`} className="btn mt-4 inline-flex">Open report</Link>
            </aside>
          ) : null}
        </div>
      )}
    </div>
  );
}
