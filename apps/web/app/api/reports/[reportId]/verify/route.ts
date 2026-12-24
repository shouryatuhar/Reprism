import { spawn } from "node:child_process";
import path from "node:path";
import { NextResponse } from "next/server";
import { verificationResultSchema } from "@reprism/shared";
import { createRequestSupabase } from "@/lib/supabase/request";

function runCli(origin: string, scenario: unknown) {
  return new Promise<string>((resolve, reject) => {
    const cwd = path.resolve(process.cwd(), "../../packages/test-runner");
    const child = spawn("pnpm", ["exec", "tsx", "src/cli.ts"], {
      cwd,
      env: {
        ...process.env,
        DEMO_TARGET_ORIGIN: origin,
        REPRISM_SCENARIO: JSON.stringify(scenario),
      },
    });
    let stdout = "";
    let stderr = "";
    child.stdout.on("data", (chunk) => {
      stdout += chunk;
    });
    child.stderr.on("data", (chunk) => {
      stderr += chunk;
    });
    child.on("error", reject);
    child.on("close", (code) => {
      if (!stdout) reject(new Error(stderr || `Verifier exited ${code}`));
      else resolve(stdout);
    });
  });
}

export async function POST(request: Request, { params }: { params: Promise<{ reportId: string }> }) {
  const { reportId } = await params;
  const { supabase, user } = await createRequestSupabase(request);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data: report } = await supabase.from("reports").select("*").eq("id", reportId).maybeSingle();
  if (!report) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const { data: run } = await supabase
    .from("verification_runs")
    .insert({
      report_id: reportId,
      status: "running",
      scenario: report.scenario,
      started_at: new Date().toISOString(),
    })
    .select("id")
    .single();

  const origin = process.env.DEMO_TARGET_ORIGIN || "http://127.0.0.1:4173";
  const scenario =
    report.scenario?.kind === "demo-checkout"
      ? { kind: "demo-checkout" as const, origin, expectedCheckoutStatus: 200 }
      : { kind: "manual" as const, notes: report.scenario?.notes };

  try {
    const raw = await runCli(origin, scenario);
    const result = verificationResultSchema.parse(JSON.parse(raw));
    if (run?.id) {
      await supabase
        .from("verification_runs")
        .update({
          status: result.status,
          result,
          finished_at: new Date().toISOString(),
        })
        .eq("id", run.id);
    }
    if (result.status === "passed") {
      await supabase.from("reports").update({ status: "verified" }).eq("id", reportId);
    }
    return NextResponse.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Verification failed";
    if (run?.id) {
      await supabase
        .from("verification_runs")
        .update({
          status: "failed",
          result: { status: "failed", summary: message, checks: [], evidence: { consoleErrors: [] }, limitations: [] },
          finished_at: new Date().toISOString(),
        })
        .eq("id", run.id);
    }
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
