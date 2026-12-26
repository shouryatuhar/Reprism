import { NextResponse } from "next/server";
import { updateProjectSchema } from "@reprism/shared";
import { problem, readJson, uuid } from "@/lib/http";
import { removeAttachmentTree } from "@/lib/storage";
import { createRequestSupabase } from "@/lib/supabase/request";

type Context = { params: Promise<{ projectId: string }> };

export async function PATCH(request: Request, { params }: Context) {
  const { projectId } = await params;
  if (!uuid.safeParse(projectId).success) return problem("Project not found.", 404);
  const { supabase, user } = await createRequestSupabase(request);
  if (!user) return problem("Sign in again to edit this project.", 401);
  const patch = updateProjectSchema.safeParse(await readJson(request));
  if (!patch.success || !Object.keys(patch.data).length) return problem("Check the project details.", 400);

  const { data, error } = await supabase.from("projects").update(patch.data).eq("id", projectId).select("id").maybeSingle();
  if (error) return problem("Could not save the project.", 500);
  return data ? NextResponse.json(data) : problem("Project not found.", 404);
}

export async function DELETE(request: Request, { params }: Context) {
  const { projectId } = await params;
  if (!uuid.safeParse(projectId).success) return problem("Project not found.", 404);
  const { supabase, user } = await createRequestSupabase(request);
  if (!user) return problem("Sign in again to delete this project.", 401);
  const project = await supabase.from("projects").select("id").eq("id", projectId).maybeSingle();
  if (project.error) return problem("Could not load the project.", 500);
  if (!project.data) return problem("Project not found.", 404);

  try {
    for (let offset = 0; ; offset += 100) {
      const { data, error } = await supabase.from("reports").select("id").eq("project_id", projectId)
        .order("id").range(offset, offset + 99);
      if (error) throw error;
      for (const report of data) await removeAttachmentTree(supabase, `${user.id}/${report.id}`);
      if (data.length < 100) break;
    }
    const { error } = await supabase.from("projects").delete().eq("id", projectId);
    if (error) throw error;
    return NextResponse.json({ ok: true });
  } catch {
    return problem("Could not finish deleting the project. You can retry.", 500);
  }
}
