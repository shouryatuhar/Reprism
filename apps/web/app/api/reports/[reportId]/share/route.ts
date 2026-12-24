import { NextResponse } from "next/server";
import { generateShareToken, hashToken } from "@reprism/shared";
import { createRequestSupabase } from "@/lib/supabase/request";
import { appUrl } from "@/lib/utils";

export async function POST(request: Request, { params }: { params: Promise<{ reportId: string }> }) {
  const { reportId } = await params;
  const { supabase, user } = await createRequestSupabase(request);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data: report } = await supabase.from("reports").select("id").eq("id", reportId).maybeSingle();
  if (!report) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const token = generateShareToken();
  const tokenHash = await hashToken(token);
  const { error } = await supabase.from("share_links").insert({
    report_id: reportId,
    token_hash: tokenHash,
    created_by: user.id,
  });
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ url: `${appUrl()}/r/${token}` });
}

export async function DELETE(request: Request, { params }: { params: Promise<{ reportId: string }> }) {
  const { reportId } = await params;
  const { supabase, user } = await createRequestSupabase(request);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { error } = await supabase
    .from("share_links")
    .update({ revoked_at: new Date().toISOString() })
    .eq("report_id", reportId)
    .is("revoked_at", null);
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true });
}
