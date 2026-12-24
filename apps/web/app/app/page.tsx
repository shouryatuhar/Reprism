import Link from "next/link";
import { createServerSupabase } from "@/lib/supabase/server";
import { REPORT_STATUS_LABELS, SEVERITY_LABELS } from "@reprism/shared";

export default async function DashboardPage() {
  const supabase = await createServerSupabase();
  const { data: projects } = await supabase.from("projects").select("id, name");
  const projectName = new Map((projects || []).map((project) => [project.id, project.name]));
  const { data: reports } = await supabase
    .from("reports")
    .select("id, title, status, severity, created_at, project_id")
    .order("created_at", { ascending: false })
    .limit(20);
  const { count: reportCount } = await supabase.from("reports").select("id", { count: "exact", head: true });
  const { count: openCount } = await supabase
    .from("reports")
    .select("id", { count: "exact", head: true })
    .eq("status", "open");

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--line)] pb-4">
        <div>
          <p className="text-xs uppercase tracking-[0.16em] muted">Workspace</p>
          <h1 className="mt-1 text-3xl">Reports</h1>
        </div>
        <p className="mono text-xs muted">
          {projects?.length ?? 0} projects · {reportCount ?? 0} reports · {openCount ?? 0} open
        </p>
      </div>

      {!reports?.length ? (
        <div className="py-16">
          <h2 className="text-2xl">No reports yet</h2>
          <p className="mt-2 muted">Create a project, load the extension, and record a bug on the selected tab.</p>
          <Link href="/app/projects/new" className="btn mt-6 inline-flex">Create a project</Link>
        </div>
      ) : (
        <>
        <div className="mt-4 space-y-3 md:hidden">
          {reports.map((report) => (
            <Link key={report.id} href={`/app/reports/${report.id}`} className="block border-b border-[var(--line)] py-3">
              <p>{report.title}</p>
              <p className="mt-1 text-xs muted">
                {projectName.get(report.project_id) || "—"} · {SEVERITY_LABELS[report.severity as keyof typeof SEVERITY_LABELS]} ·{" "}
                {REPORT_STATUS_LABELS[report.status as keyof typeof REPORT_STATUS_LABELS]}
              </p>
            </Link>
          ))}
        </div>
        <div className="hidden overflow-x-auto md:block">
          <table className="mt-2 w-full text-left text-sm">
            <thead className="text-xs uppercase tracking-[0.14em] muted">
              <tr className="border-b border-[var(--line)]">
                <th className="py-3 font-medium">Report</th>
                <th className="py-3 font-medium">Project</th>
                <th className="py-3 font-medium">Severity</th>
                <th className="py-3 font-medium">Status</th>
                <th className="py-3 font-medium">Created</th>
              </tr>
            </thead>
            <tbody>
              {reports.map((report) => (
                <tr key={report.id} className="border-b border-[var(--line)]">
                  <td className="py-3">
                    <Link href={`/app/reports/${report.id}`}>{report.title}</Link>
                  </td>
                  <td className="py-3 muted">{projectName.get(report.project_id) || "—"}</td>
                  <td className="py-3">{SEVERITY_LABELS[report.severity as keyof typeof SEVERITY_LABELS]}</td>
                  <td className={`py-3 ${report.status === "verified" ? "mint" : ""}`}>
                    {REPORT_STATUS_LABELS[report.status as keyof typeof REPORT_STATUS_LABELS]}
                  </td>
                  <td className="mono py-3 text-xs muted">{new Date(report.created_at).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        </>
      )}
    </div>
  );
}
