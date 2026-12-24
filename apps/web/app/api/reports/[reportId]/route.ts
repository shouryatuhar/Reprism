import { NextResponse } from "next/server";
import { updateReportSchema } from "@reprism/shared";
import { loadReportBundle } from "@/lib/reports";
import { createRequestSupabase } from "@/lib/supabase/request";

export async function GET(request: Request, { params }: { params: Promise<{ reportId: string }> }) {
  const { reportId } = await params;
  const { supabase, user } = await createRequestSupabase(request);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const bundle = await loadReportBundle(supabase, reportId);
  if (!bundle) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(bundle);
}

export async function PATCH(request: Request, { params }: { params: Promise<{ reportId: string }> }) {
  const { reportId } = await params;
  const { supabase, user } = await createRequestSupabase(request);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const parsed = updateReportSchema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "Invalid payload" }, { status: 400 });

  const { error } = await supabase.from("reports").update(parsed.data).eq("id", reportId);
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  if (parsed.data.steps) {
    await supabase.from("reproduction_steps").delete().eq("report_id", reportId);
    if (parsed.data.steps.length) {
      await supabase.from("reproduction_steps").insert(
        parsed.data.steps.map((step) => ({ ...step, report_id: reportId })),
      );
    }
  }
  return NextResponse.json({ ok: true });
}
