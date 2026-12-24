import { NextResponse } from "next/server";
import { getSupabasePublicEnv } from "@/lib/supabase/env";

export async function GET() {
  const env = getSupabasePublicEnv();
  return NextResponse.json({ ok: true, supabaseConfigured: env.configured });
}
