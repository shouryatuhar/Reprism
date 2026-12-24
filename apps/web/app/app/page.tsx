import Link from "next/link";
import { Card, EmptyState } from "@/components/ui";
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

  const counts = {
    projects: projects?.length ?? 0,
    reports: reports?.length ?? 0,
    open: reports?.filter((r) => r.status === "open").length ?? 0,
  };

  const { count: reportCount } = await supabase.from("reports").select("id", { count: "exact", head: true });
  const { count: openCount } = await supabase
    .from("reports")
    .select("id", { count: "exact", head: true })
    .eq("status", "open");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Dashboard</h1>
        <p className="muted">Counts and activity come from your projects and reports.</p>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <p className="text-sm muted">Projects</p>
          <p className="mt-2 text-3xl">{projects?.length ?? 0}</p>
        </Card>
        <Card>
          <p className="text-sm muted">Reports</p>
          <p className="mt-2 text-3xl">{reportCount ?? 0}</p>
        </Card>
        <Card>
          <p className="text-sm muted">Open</p>
          <p className="mt-2 text-3xl">{openCount ?? 0}</p>
        </Card>
      </div>
      {!reports?.length ? (
        <EmptyState
          title="No reports yet"
          body="Create a project, load the extension, and record a bug on the selected tab."
        />
      ) : (
        <Card>
          <h2 className="font-medium">Recent activity</h2>
          <ul className="mt-4 divide-y divide-[var(--line)]">
            {reports.map((report) => (
              <li key={report.id} className="flex items-center justify-between py-3 text-sm">
                <Link href={`/app/reports/${report.id}`}>{report.title}</Link>
                <span className="muted">
                  {SEVERITY_LABELS[report.severity as keyof typeof SEVERITY_LABELS]} ·{" "}
                  {REPORT_STATUS_LABELS[report.status as keyof typeof REPORT_STATUS_LABELS]}
                </span>
              </li>
            ))}
          </ul>
        </Card>
      )}
      <p className="text-sm">
        <Link href="/app/projects/new">Create a project</Link>
      </p>
      <span className="hidden">{counts.reports}</span>
    </div>
  );
}
