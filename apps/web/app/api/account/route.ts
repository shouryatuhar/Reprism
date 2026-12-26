import { NextResponse } from "next/server";
import { problem } from "@/lib/http";
import { removeAttachmentTree } from "@/lib/storage";
import { createAdminClient } from "@/lib/supabase/admin";
import { createRequestSupabase } from "@/lib/supabase/request";

export async function DELETE(request: Request) {
  const { user } = await createRequestSupabase(request);
  if (!user) return problem("Sign in again to delete your account.", 401);

  try {
    const admin = createAdminClient();
    await removeAttachmentTree(admin, user.id);
    const { error } = await admin.auth.admin.deleteUser(user.id);
    if (error) throw error;
    return NextResponse.json({ ok: true });
  } catch {
    return problem("Could not finish deleting your account. You can retry.", 500);
  }
}
