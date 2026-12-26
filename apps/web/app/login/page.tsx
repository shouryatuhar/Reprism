"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, Suspense, useState } from "react";
import { AuthDivider, AuthShell } from "@/components/auth-shell";
import { GoogleButton } from "@/components/google-button";
import { PasswordField } from "@/components/password-field";
import { Button, Input } from "@/components/ui";
import { safeAuthRedirect } from "@/lib/auth-redirect";
import { publicAuthError } from "@/lib/auth-messages";
import { createClient } from "@/lib/supabase/client";

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const next = safeAuthRedirect(params.get("next"));
  const [error, setError] = useState(params.has("error") ? "That sign-in link could not be used. Try signing in again." : "");
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError("");
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email") || "");
    const password = String(form.get("password") || "");
    if (!email.includes("@") || password.length < 8) {
      setPending(false);
      setError("Enter a valid email and a password of at least 8 characters.");
      return;
    }
    const supabase = createClient();
    const { error: authError } = await supabase.auth.signInWithPassword({ email, password });
    setPending(false);
    if (authError) {
      setError(publicAuthError(authError.message, "Email or password is incorrect."));
      return;
    }
    router.push(next);
    router.refresh();
  }

  return (
    <AuthShell title="Log in" subtitle="Use the same account as the Reprism extension.">
      <GoogleButton next={next} />
      <AuthDivider />
      <form className="space-y-3" onSubmit={onSubmit}>
        <label className="block text-sm">
          Email
          <Input name="email" type="email" required autoComplete="email" />
        </label>
        <PasswordField name="password" label="Password" autoComplete="current-password" />
        {error ? <p className="text-sm text-[var(--danger)]">{error}</p> : null}
        <Button type="submit" disabled={pending} className="w-full">
          {pending ? "Signing in…" : "Sign in"}
        </Button>
      </form>
      <p className="mt-4 text-sm muted">
        <Link href="/forgot-password">Forgot password</Link>
        {" · "}
        <Link href="/signup">Create an account</Link>
      </p>
    </AuthShell>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
