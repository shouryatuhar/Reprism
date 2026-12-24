import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { createRequestSupabase } from "@/lib/supabase/request";

export async function DELETE(request: Request) {
  const { user } = await createRequestSupabase(request);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const admin = createAdminClient();
  const { data: files } = await admin.storage.from("attachments").list(user.id);
  // Best-effort cleanup of nested objects happens via report cascade plus prefix listing.
  if (files?.length) {
    await admin.storage.from("attachments").remove(files.map((file) => `${user.id}/${file.name}`));
  }
  const { error } = await admin.auth.admin.deleteUser(user.id);
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true });
}
