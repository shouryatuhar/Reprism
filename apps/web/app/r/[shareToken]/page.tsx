import { notFound } from "next/navigation";
import { SiteFooter, SiteHeader } from "@/components/site-header";
import { ReportView } from "@/components/report-view";
import { createAdminClient } from "@/lib/supabase/admin";
import { hashToken } from "@reprism/shared";

export default async function SharePage({ params }: { params: Promise<{ shareToken: string }> }) {
  const { shareToken } = await params;
  const admin = createAdminClient();
  const tokenHash = await hashToken(shareToken);
  const { data: link } = await admin
    .from("share_links")
    .select("report_id, revoked_at")
    .eq("token_hash", tokenHash)
    .maybeSingle();
  if (!link || link.revoked_at) notFound();

  const { data: report } = await admin.from("reports").select("*").eq("id", link.report_id).maybeSingle();
  if (!report) notFound();
  const [{ data: steps }, { data: consoleEvents }, { data: networkEvents }, { data: attachments }] = await Promise.all([
    admin.from("reproduction_steps").select("*").eq("report_id", report.id).order("position"),
    admin.from("console_events").select("*").eq("report_id", report.id),
    admin.from("network_events").select("*").eq("report_id", report.id),
    admin.from("attachments").select("*").eq("report_id", report.id),
  ]);

  const signed = [];
  for (const attachment of attachments || []) {
    const { data } = await admin.storage.from("attachments").createSignedUrl(attachment.storage_path, 60 * 30);
    signed.push({ ...attachment, url: data?.signedUrl ?? null });
  }

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-4xl px-4 py-10">
        <p className="mb-4 text-sm muted">Shared report · login not required</p>
        <ReportView
          publicView
          bundle={{
            report,
            steps: steps || [],
            consoleEvents: consoleEvents || [],
            networkEvents: networkEvents || [],
            attachments: signed,
          }}
        />
      </main>
      <SiteFooter />
    </>
  );
}
