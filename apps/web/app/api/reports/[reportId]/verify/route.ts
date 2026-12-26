import { NextResponse } from "next/server";
import { DEFAULT_DEMO_ORIGIN, type VerificationResult } from "@reprism/shared";
import { problem, uuid } from "@/lib/http";
import { createRequestSupabase } from "@/lib/supabase/request";

export const runtime = "nodejs";

export async function POST(request: Request, { params }: { params: Promise<{ reportId: string }> }) {
  const { reportId } = await params;
  if (!uuid.safeParse(reportId).success) return problem("Report not found.", 404);
  const { supabase, user } = await createRequestSupabase(request);
  if (!user) return problem("Sign in again to run verification.", 401);

  const { data: report, error: reportError } = await supabase.from("reports").select("scenario").eq("id", reportId).maybeSingle();
  if (reportError) return problem("Could not load the report.", 500);
  if (!report) return problem("Report not found.", 404);

  const origin = process.env.DEMO_TARGET_ORIGIN || DEFAULT_DEMO_ORIGIN;
  const scenario = report.scenario?.kind === "demo-checkout"
    ? { kind: "demo-checkout" as const, expectedCheckoutStatus: 200, origin }
    : { kind: "manual" as const, notes: report.scenario?.notes };

  if (scenario.kind === "demo-checkout" && (process.env.VERCEL || process.env.REPRISM_VERIFY_DEMO === "0")) {
    return problem("Demo verification requires a Node host with Chromium and the demo shop on the same machine.", 503);
  }

  const stale = await supabase.from("verification_runs")
    .update({ status: "failed", finished_at: new Date().toISOString() })
    .eq("report_id", reportId).eq("status", "running")
    .lt("started_at", new Date(Date.now() - 5 * 60_000).toISOString());
  if (stale.error) return problem("Could not prepare verification.", 500);

  const { data: run, error } = await supabase.from("verification_runs")
    .insert({ report_id: reportId, status: "running", scenario, started_at: new Date().toISOString() })
    .select("id").single();
  if (error?.code === "23505") return problem("Verification is already running for this report.", 409);
  if (error || !run) return problem("Could not start verification.", 500);

  let result: VerificationResult;
  try {
    if (scenario.kind === "manual") {
      result = {
        status: "unsupported", summary: "Manual scenarios are not executed automatically.",
        checks: [], evidence: { consoleErrors: [] }, limitations: ["Automated verification supports the local demo checkout."],
      };
    } else {
      const { runVerification } = await import("@reprism/test-runner");
      result = await runVerification({ origin, scenario });
    }
  } catch (failure) {
    result = {
      status: "failed",
      summary: failure instanceof Error ? failure.message.slice(0, 2000) : "Verification failed.",
      checks: [], evidence: { consoleErrors: [] }, limitations: [],
    };
  }
  const completion = await supabase.rpc("finish_verification", { run_id: run.id, outcome: result });
  if (completion.error || !completion.data) return problem("Could not save the verification result.", 500);
  return NextResponse.json(result);
}
