import { createClient } from "@supabase/supabase-js";
import { createServerSupabase } from "./server";

export async function createRequestSupabase(request: Request) {
  const header = request.headers.get("authorization");
  if (header?.toLowerCase().startsWith("bearer ")) {
    const token = header.slice(7);
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        global: { headers: { Authorization: `Bearer ${token}` } },
        auth: { persistSession: false, autoRefreshToken: false },
      },
    );
    const { data, error } = await supabase.auth.getUser(token);
    return { supabase, user: data.user, error };
  }
  const supabase = await createServerSupabase();
  const { data, error } = await supabase.auth.getUser();
  return { supabase, user: data.user, error };
}
