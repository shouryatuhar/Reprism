import { notFound } from "next/navigation";
import { SiteFooter, SiteHeader } from "@/components/site-header";
import { ReportView } from "@/components/report-view";
import { resolveShare } from "@/lib/share-access";

export const dynamic = "force-dynamic";
export const metadata = { robots: { index: false, follow: false }, referrer: "no-referrer" };

export default async function SharePage({ params }: { params: Promise<{ shareToken: string }> }) {
  const { shareToken } = await params;
  const access = await resolveShare(shareToken);
  if (!access) notFound();
  const { admin, reportId } = access;
  const [report, steps, consoleEvents, networkEvents, attachments] = await Promise.all([
    admin.from("reports").select("id, title, description, expected, actual, status, severity, page_url, browser_metadata, created_at").eq("id", reportId).maybeSingle(),
    admin.from("reproduction_steps").select("*").eq("report_id", reportId).order("position"),
    admin.from("console_events").select("*").eq("report_id", reportId).order("timestamp"),
    admin.from("network_events").select("*").eq("report_id", reportId).order("timestamp"),
    admin.from("attachments").select("id").eq("report_id", reportId),
  ]);
  if ([report, steps, consoleEvents, networkEvents, attachments].some((result) => result.error)) {
    throw new Error("Could not load the shared report.");
  }
  if (!report.data) notFound();

  return (
    <>
      <SiteHeader />
      <main className="page-shell py-10">
        <p className="mb-4 text-sm ice">Shared report · login not required</p>
        <ReportView publicView bundle={{
          report: report.data,
          steps: steps.data ?? [],
          consoleEvents: consoleEvents.data ?? [],
          networkEvents: networkEvents.data ?? [],
          attachments: (attachments.data ?? []).map(({ id }) => ({ id, url: `/r/${shareToken}/attachments/${id}` })),
        }} />
      </main>
      <SiteFooter />
    </>
  );
}
