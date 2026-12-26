import Link from "next/link";
import { notFound } from "next/navigation";
import { ReportActions } from "@/components/report-actions";
import { ReportView } from "@/components/report-view";
import { toExportReport } from "@/lib/export-shape";
import { githubRepoUrl } from "@/lib/utils";
import { uuid } from "@/lib/http";
import { loadReportBundle } from "@/lib/reports";
import { createServerSupabase } from "@/lib/supabase/server";

export default async function ReportPage({ params }: { params: Promise<{ reportId: string }> }) {
  const { reportId } = await params;
  if (!uuid.safeParse(reportId).success) notFound();
  const supabase = await createServerSupabase();
  const bundle = await loadReportBundle(supabase, reportId);
  if (!bundle) notFound();

  return (
    <div className="space-y-3">
      <p className="text-sm muted">
        <Link href="/app/projects">Projects</Link>
        {bundle.project ? (
          <>
            {" / "}
            <Link href={`/app/projects/${bundle.project.id}`}>{bundle.project.name}</Link>
          </>
        ) : null}
        {" / "}
        {bundle.report.title}
      </p>
      <div className="flex flex-wrap gap-2">
        <Link href={`/app/reports/${reportId}/edit`} className="btn">Edit</Link>
        <Link href={`/app/reports/${reportId}/verify`} className="btn">Verify</Link>
      </div>
      <ReportView bundle={bundle} actions={<ReportActions reportId={reportId} exportReport={toExportReport(bundle)} githubRepository={githubRepoUrl()} />} />
    </div>
  );
}
