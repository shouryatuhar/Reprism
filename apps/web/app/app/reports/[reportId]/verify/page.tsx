import Link from "next/link";
import { notFound } from "next/navigation";
import { Card } from "@/components/ui";
import { VerifyButton } from "@/components/verify-button";
import { uuid } from "@/lib/http";
import { createServerSupabase } from "@/lib/supabase/server";

export default async function VerifyPage({ params }: { params: Promise<{ reportId: string }> }) {
  const { reportId } = await params;
  if (!uuid.safeParse(reportId).success) notFound();
  const supabase = await createServerSupabase();
  const { data: report, error } = await supabase.from("reports").select("title, scenario").eq("id", reportId).maybeSingle();
  if (error) throw new Error("Could not load the report.");
  if (!report) notFound();

  const supported = report.scenario?.kind === "demo-checkout";
  const available = !process.env.VERCEL && process.env.REPRISM_VERIFY_DEMO !== "0";
  return (
    <div className="max-w-2xl space-y-4">
      <Link href={`/app/reports/${reportId}`} className="text-sm ice">Back to {report.title} and run history</Link>
      <h1 className="text-2xl font-semibold">Verification</h1>
      <Card>
        <p className="text-sm muted">
          {supported
            ? available
              ? "Playwright opens the local demo shop, attempts checkout, and checks the response, browser errors, and displayed result."
              : "Demo verification requires a Node host with Chromium and the demo shop running on the same machine."
            : "This report uses a manual scenario. Only the demo checkout can run automatically."}
        </p>
        {(!supported || available) && <VerifyButton reportId={reportId} supported={supported} />}
      </Card>
    </div>
  );
}
