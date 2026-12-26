import { NextResponse } from "next/server";
import { updateReportSchema } from "@reprism/shared";
import { problem, readJson, uuid } from "@/lib/http";
import { loadReportBundle, sanitizeStep } from "@/lib/reports";
import { removeAttachmentTree } from "@/lib/storage";
import { createRequestSupabase } from "@/lib/supabase/request";

type Context = { params: Promise<{ reportId: string }> };

export async function GET(request: Request, { params }: Context) {
  const { reportId } = await params;
  if (!uuid.safeParse(reportId).success) return problem("Report not found.", 404);
  const { supabase, user } = await createRequestSupabase(request);
  if (!user) return problem("Sign in again to open this report.", 401);
  try {
    const bundle = await loadReportBundle(supabase, reportId);
    return bundle ? NextResponse.json(bundle) : problem("Report not found.", 404);
  } catch {
    return problem("Could not load the report.", 500);
  }
}

export async function PATCH(request: Request, { params }: Context) {
  const { reportId } = await params;
  if (!uuid.safeParse(reportId).success) return problem("Report not found.", 404);
  const { supabase, user } = await createRequestSupabase(request);
  if (!user) return problem("Sign in again to edit this report.", 401);
  const parsed = updateReportSchema.safeParse(await readJson(request));
  if (!parsed.success || !Object.keys(parsed.data).length) return problem("Check the report details.", 400);

  const { steps, ...patch } = parsed.data;
  const { data, error } = await supabase.rpc("replace_report_steps", {
    target_id: reportId,
    patch,
    steps: steps?.map((step, index) => {
      const { metadata: _metadata, ...sanitized } = sanitizeStep({ ...step, position: index });
      return sanitized;
    }) ?? null,
  });
  if (error) return problem("Could not save the report.", 500);
  return data ? NextResponse.json({ ok: true }) : problem("Report not found.", 404);
}

export async function DELETE(request: Request, { params }: Context) {
  const { reportId } = await params;
  if (!uuid.safeParse(reportId).success) return problem("Report not found.", 404);
  const { supabase, user } = await createRequestSupabase(request);
  if (!user) return problem("Sign in again to delete this report.", 401);

  const { data, error } = await supabase.from("reports").select("project_id").eq("id", reportId).maybeSingle();
  if (error) return problem("Could not load the report.", 500);
  if (!data) return problem("Report not found.", 404);

  try {
    await removeAttachmentTree(supabase, `${user.id}/${reportId}`);
    const deletion = await supabase.from("reports").delete().eq("id", reportId);
    if (deletion.error) throw deletion.error;
    return NextResponse.json({ projectId: data.project_id });
  } catch {
    return problem("Could not finish deleting the report. You can retry.", 500);
  }
}
