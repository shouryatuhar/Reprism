import Link from "next/link";
import { notFound } from "next/navigation";
import { Card, EmptyState } from "@/components/ui";
import { ProjectActions } from "@/components/project-actions";
import { createServerSupabase } from "@/lib/supabase/server";
import { REPORT_STATUS_LABELS, SEVERITY_LABELS } from "@reprism/shared";

export default async function ProjectDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ projectId: string }>;
  searchParams: Promise<{ q?: string; status?: string; severity?: string }>;
}) {
  const { projectId } = await params;
  const filters = await searchParams;
  const supabase = await createServerSupabase();
  const { data: project } = await supabase.from("projects").select("*").eq("id", projectId).maybeSingle();
  if (!project) notFound();

  let query = supabase
    .from("reports")
    .select("id, title, status, severity, created_at")
    .eq("project_id", projectId)
    .order("created_at", { ascending: false });
  if (filters.q) query = query.ilike("title", `%${filters.q}%`);
  if (filters.status) query = query.eq("status", filters.status);
  if (filters.severity) query = query.eq("severity", filters.severity);
  const { data: reports } = await query;

  return (
    <div className="space-y-6">
      <p className="text-sm muted">
        <Link href="/app/projects">Projects</Link> / {project.name}
      </p>
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">{project.name}</h1>
          <p className="muted">{project.description || "No description"}</p>
          {project.url ? <p className="text-sm">{project.url}</p> : null}
        </div>
        <ProjectActions project={project} />
      </div>
      <form className="flex flex-wrap gap-2">
        <input name="q" defaultValue={filters.q} placeholder="Search reports" className="rounded-lg border border-[var(--line)] bg-transparent px-3 py-2 text-sm" />
        <select name="status" defaultValue={filters.status || ""} className="rounded-lg border border-[var(--line)] bg-transparent px-3 py-2 text-sm">
          <option value="">All statuses</option>
          {Object.entries(REPORT_STATUS_LABELS).map(([value, label]) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
        <select name="severity" defaultValue={filters.severity || ""} className="rounded-lg border border-[var(--line)] bg-transparent px-3 py-2 text-sm">
          <option value="">All severities</option>
          {Object.entries(SEVERITY_LABELS).map(([value, label]) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
        <button className="rounded-lg glass px-3 py-2 text-sm">Filter</button>
      </form>
      {!reports?.length ? (
        <EmptyState title="No reports" body="Record a bug with the extension and submit it to this project." />
      ) : (
        <Card>
          <ul className="divide-y divide-[var(--line)]">
            {reports.map((report) => (
              <li key={report.id} className="flex justify-between py-3 text-sm">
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
    </div>
  );
}
