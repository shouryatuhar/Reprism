import { NextResponse } from "next/server";
import { safeAuthRedirect } from "@/lib/auth-redirect";
import { getSupabasePublicEnv } from "@/lib/supabase/env";
import { createServerSupabase } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const tokenHash = url.searchParams.get("token_hash");
  const type = url.searchParams.get("type");
  const next = safeAuthRedirect(url.searchParams.get("next"));
  // Keep the browser on the host that received the session cookie. Next.js can
  // normalize the server-side request URL from 127.0.0.1 to localhost.
  const redirect = (location: string) => new NextResponse(null, { status: 303, headers: { Location: location } });
  const failed = () => redirect(
    next === "/reset-password" || type === "recovery" ? "/forgot-password?error=callback" : "/login?error=callback",
  );

  if (!getSupabasePublicEnv().configured) return failed();
  const supabase = await createServerSupabase();
  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return redirect(next);
  } else if (tokenHash && (type === "email" || type === "signup" || type === "recovery")) {
    const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type });
    if (!error) {
      const destination = type === "recovery" ? "/reset-password" : "/app/onboarding";
      return redirect(destination);
    }
  }
  return failed();
}
