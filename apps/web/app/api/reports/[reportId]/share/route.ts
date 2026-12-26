import { NextResponse } from "next/server";
import { generateShareToken, hashToken } from "@reprism/shared";
import { createRequestSupabase } from "@/lib/supabase/request";
import { appUrl } from "@/lib/utils";
import { problem, readJson, uuid } from "@/lib/http";
import { getServiceRoleKey } from "@/lib/supabase/env";
import { z } from "zod";

const shareOptions = z.object({ expiresInDays: z.number().int().min(1).max(90).nullable().optional() });

export async function POST(request: Request, { params }: { params: Promise<{ reportId: string }> }) {
  const { reportId } = await params;
  if (!uuid.safeParse(reportId).success) return problem("Report not found.", 404);
  const { supabase, user } = await createRequestSupabase(request);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data: report } = await supabase.from("reports").select("id").eq("id", reportId).maybeSingle();
  if (!report) return NextResponse.json({ error: "Not found" }, { status: 404 });

  if (!getServiceRoleKey()) return problem("Share links are unavailable until the server is configured.", 503);
  const options = shareOptions.safeParse(request.body ? await readJson(request) : {});
  if (!options.success) return problem("Choose a valid share expiration.", 400);
  const days = options.data.expiresInDays;
  const expiresAt = days ? new Date(Date.now() + days * 86_400_000).toISOString() : null;

  const token = generateShareToken();
  const tokenHash = await hashToken(token);
  const { error } = await supabase.from("share_links").insert({
    report_id: reportId,
    token_hash: tokenHash,
    created_by: user.id,
    expires_at: expiresAt,
  });
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ url: `${appUrl()}/r/${token}`, expiresAt }, { status: 201 });
}

export async function DELETE(request: Request, { params }: { params: Promise<{ reportId: string }> }) {
  const { reportId } = await params;
  if (!uuid.safeParse(reportId).success) return problem("Report not found.", 404);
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
