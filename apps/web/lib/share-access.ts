import "server-only";
import { hashToken } from "@reprism/shared";
import { createAdminClient } from "./supabase/admin";
import { getServiceRoleKey, getSupabasePublicEnv } from "./supabase/env";

export async function resolveShare(token: string) {
  if (!/^[a-f0-9]{64}$/.test(token) || !getServiceRoleKey() || !getSupabasePublicEnv().configured) return null;
  const admin = createAdminClient();
  const { data: link, error } = await admin.from("share_links").select("report_id, expires_at, revoked_at")
    .eq("token_hash", await hashToken(token)).maybeSingle();
  if (error) throw new Error("Could not load the share link.");
  if (!link || link.revoked_at || (link.expires_at && Date.parse(link.expires_at) <= Date.now())) return null;
  return { admin, reportId: link.report_id };
}
