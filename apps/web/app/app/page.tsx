import Link from "next/link";
import { EmptyState } from "@/components/ui";
import { createServerSupabase } from "@/lib/supabase/server";
import { REPORT_STATUS_LABELS, SEVERITY_LABELS } from "@reprism/shared";

export default async function DashboardPage() {
  const supabase = await createServerSupabase();
  const { data: projects } = await supabase.from("projects").select("id, name");
  const { data: reports } = await supabase
    .from("reports")
    .select("id, title, status, severity, created_at, project_id")
    .order("created_at", { ascending: false })
    .limit(8);
  const { count: reportCount } = await supabase.from("reports").select("id", { count: "exact", head: true });
  const { count: openCount } = await supabase
    .from("reports")
    .select("id", { count: "exact", head: true })
    .eq("status", "open");

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs uppercase tracking-[0.16em] muted">Overview</p>
        <h1 className="mt-1 text-3xl">Dashboard</h1>
        <p className="muted">Counts and activity come from your projects and reports.</p>
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="solid rounded-2xl p-4">
          <p className="text-xs muted">Projects</p>
          <p className="mt-1 text-3xl">{projects?.length ?? 0}</p>
        </div>
        <div className="solid rounded-2xl p-4">
          <p className="text-xs muted">Reports</p>
          <p className="mt-1 text-3xl">{reportCount ?? 0}</p>
        </div>
        <div className="solid rounded-2xl p-4">
          <p className="text-xs muted">Open</p>
          <p className="mt-1 text-3xl">{openCount ?? 0}</p>
        </div>
      </div>
      {!reports?.length ? (
        <EmptyState
          title="No reports yet"
          body="Create a project, load the extension, and record a bug on the selected tab."
        />
      ) : (
        <div className="solid rounded-[22px] p-5">
          <h2 className="text-lg">Recent activity</h2>
          <ul className="mt-4 divide-y divide-[var(--line)]">
            {reports.map((report) => (
              <li key={report.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                <Link href={`/app/reports/${report.id}`}>{report.title}</Link>
                <span className={report.status === "verified" ? "mint" : "muted"}>
                  {SEVERITY_LABELS[report.severity as keyof typeof SEVERITY_LABELS]} ·{" "}
                  {REPORT_STATUS_LABELS[report.status as keyof typeof REPORT_STATUS_LABELS]}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
      <p className="text-sm">
        <Link href="/app/projects/new">Create a project</Link>
      </p>
    </div>
  );
}
