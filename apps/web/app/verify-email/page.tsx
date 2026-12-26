"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { AuthShell } from "@/components/auth-shell";
import { Button } from "@/components/ui";
import { createClient } from "@/lib/supabase/client";

function VerifyEmailInner() {
  const params = useSearchParams();
  const email = params.get("email") || "";
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);

  async function resend() {
    if (!email) return;
    setPending(true);
    const supabase = createClient();
    const { error } = await supabase.auth.resend({
      type: "signup", email,
      options: { emailRedirectTo: `${window.location.origin}/auth/callback?next=/app/onboarding` },
    });
    setPending(false);
    setMessage(error ? "Could not resend the email." : "If that account exists, a confirmation email was sent.");
  }

  return (
    <AuthShell title="Check your email" subtitle="Confirm the address before opening the dashboard.">
      <p className="text-sm">
        {email ? <>We sent a confirmation link to <span className="mono">{email}</span>.</> : "Open the confirmation link from your email."}
      </p>
      <Button className="mt-5" type="button" onClick={resend} disabled={!email || pending}>{pending ? "Sending…" : "Resend confirmation"}</Button>
      {message ? <p className="mt-3 text-sm">{message}</p> : null}
      <p className="mt-4 text-sm muted"><Link href="/login">Back to login</Link></p>
    </AuthShell>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense>
      <VerifyEmailInner />
    </Suspense>
  );
}
