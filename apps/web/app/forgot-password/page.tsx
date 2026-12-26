"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { FormEvent, Suspense, useState } from "react";
import { AuthShell } from "@/components/auth-shell";
import { Button, Input } from "@/components/ui";
import { createClient } from "@/lib/supabase/client";

function ForgotPasswordForm() {
  const params = useSearchParams();
  const [message, setMessage] = useState("");
  const [error, setError] = useState(params.has("error") ? "That reset link could not be used. Request a new one." : "");
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError("");
    setMessage("");
    const form = new FormData(event.currentTarget);
    const supabase = createClient();
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(String(form.get("email")), {
      redirectTo: `${window.location.origin}/auth/callback?next=/reset-password`,
    });
    setPending(false);
    if (resetError) setError("Could not send a reset email.");
    else setMessage("If that account exists, a reset email was sent.");
  }

  return (
    <AuthShell title="Forgot password" subtitle="We will email a reset link if the account exists.">
      <form className="space-y-3" onSubmit={onSubmit}>
        <label className="block text-sm">
          Email
          <Input name="email" type="email" required />
        </label>
        {error ? <p className="text-sm text-[var(--danger)]">{error}</p> : null}
        {message ? <p className="text-sm">{message}</p> : null}
        <Button type="submit" disabled={pending} className="w-full">
          {pending ? "Sending…" : "Send reset link"}
        </Button>
      </form>
      <p className="mt-4 text-sm muted"><Link href="/login">Back to login</Link></p>
    </AuthShell>
  );
}

export default function ForgotPasswordPage() {
  return <Suspense><ForgotPasswordForm /></Suspense>;
}
