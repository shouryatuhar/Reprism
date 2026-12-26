import type { Database } from "./database";
import { createClient } from "@supabase/supabase-js";
import { getSupabasePublicEnv } from "./env";
import { createServerSupabase } from "./server";

export async function createRequestSupabase(request: Request) {
  const env = getSupabasePublicEnv();
  if (!env.configured) return { supabase: null, user: null, error: null };
  const header = request.headers.get("authorization");
  if (header?.toLowerCase().startsWith("bearer ")) {
    const token = header.slice(7);
    const supabase = createClient<Database>(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        global: { headers: { Authorization: `Bearer ${token}` } },
        auth: { persistSession: false, autoRefreshToken: false },
      },
    );
    const { data, error } = await supabase.auth.getUser(token);
    return data.user ? { supabase, user: data.user, error } : { supabase: null, user: null, error };
  }
  const supabase = await createServerSupabase();
  const { data, error } = await supabase.auth.getUser();
  return data.user ? { supabase, user: data.user, error } : { supabase: null, user: null, error };
}
