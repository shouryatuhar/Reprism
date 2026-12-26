import Link from "next/link";
import { notFound } from "next/navigation";
import { EmptyState } from "@/components/ui";
import { uuid } from "@/lib/http";
import { pageSize, reportPage, ReportFilters, ReportPagination, type Filters } from "@/components/report-filters";
import { ProjectActions } from "@/components/project-actions";
import { createServerSupabase } from "@/lib/supabase/server";
import { REPORT_STATUS_LABELS, SEVERITY_LABELS, reportStatusSchema, severitySchema } from "@reprism/shared";

export default async function ProjectDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ projectId: string }>;
  searchParams: Promise<Filters>;
}) {
  const { projectId } = await params;
  if (!uuid.safeParse(projectId).success) notFound();
  const filters = await searchParams;
  const offset = (reportPage(filters) - 1) * pageSize;
  const supabase = await createServerSupabase();
  const { data: project, error: projectError } = await supabase.from("projects").select("*").eq("id", projectId).maybeSingle();
  if (projectError) throw new Error("Could not load the project.");
  if (!project) notFound();

  let query = supabase
    .from("reports")
    .select("id, title, status, severity, created_at", { count: "exact" })
    .eq("project_id", projectId)
    .order("created_at", { ascending: false }).order("id").range(offset, offset + pageSize - 1);
  const status = reportStatusSchema.safeParse(filters.status);
  const severity = severitySchema.safeParse(filters.severity);
  if (filters.q?.trim()) query = query.ilike("title", `%${filters.q.trim().slice(0, 160)}%`);
  if (status.success) query = query.eq("status", status.data);
  if (severity.success) query = query.eq("severity", severity.data);
  const { data: reports, count, error } = await query;
  if (error) throw new Error("Could not load reports.");

  return (
    <div className="space-y-4">
      <p className="text-sm muted">
        <Link href="/app/projects">Projects</Link> / {project.name}
      </p>
      <div className="workspace project-workspace">
        <header className="project-head">
          <div><p className="eyebrow">Project / {String(count ?? 0).padStart(2, "0")} reports</p><h1>{project.name}</h1>{project.description ? <p className="muted whitespace-pre-wrap">{project.description}</p> : null}</div>
          {project.url ? <a className="mono url-wrap" href={project.url} target="_blank" rel="noreferrer">{project.url} ↗</a> : null}
        </header>
        <div className="project-toolbar"><ReportFilters filters={filters} /><ProjectActions project={project} /></div>
        <div className="project-list-head eyebrow"><span>Report</span><span>Severity</span><span>Status</span><span>Captured</span></div>
        {!reports?.length ? (
          <div className="p-5"><EmptyState title="No reports" body={filters.q || filters.status || filters.severity ? "No reports match these filters." : "Record a bug with the extension and submit it to this project."} /></div>
        ) : (
          <ul className="project-report-list">
            {reports.map((report) => (
              <li key={report.id}><Link href={`/app/reports/${report.id}`}><strong>{report.title}</strong><span>{SEVERITY_LABELS[report.severity as keyof typeof SEVERITY_LABELS]}</span><span className={report.status === "verified" ? "mint" : "muted"}>{REPORT_STATUS_LABELS[report.status as keyof typeof REPORT_STATUS_LABELS]}</span><time className="mono muted">{new Date(report.created_at).toLocaleDateString()}</time></Link></li>
            ))}
          </ul>
        )}
        <ReportPagination filters={filters} base={`/app/projects/${projectId}`} total={count ?? 0} />
      </div>
    </div>
  );
}
