"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { AuthDivider, AuthShell } from "@/components/auth-shell";
import { GoogleButton } from "@/components/google-button";
import { PasswordField } from "@/components/password-field";
import { Button, Input } from "@/components/ui";
import { passwordIssues, publicAuthError } from "@/lib/auth-messages";
import { createClient } from "@/lib/supabase/client";

export default function SignupPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError("");
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email") || "");
    const password = String(form.get("password") || "");
    const confirm = String(form.get("confirm") || "");
    const consent = form.get("consent");
    const issues = passwordIssues(password);
    if (!consent) {
      setPending(false);
      setError("Accept the terms and privacy notice to continue.");
      return;
    }
    if (issues.length) {
      setPending(false);
      setError(`Password needs: ${issues.join(", ")}.`);
      return;
    }
    if (password !== confirm) {
      setPending(false);
      setError("Passwords do not match.");
      return;
    }
    const supabase = createClient();
    const { data, error: authError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { display_name: String(form.get("name") || "") },
        emailRedirectTo: `${window.location.origin}/auth/callback?next=/app/onboarding`,
      },
    });
    setPending(false);
    if (authError) {
      setError(publicAuthError(authError.message, "Could not create the account. Try logging in or resetting the password."));
      return;
    }
    if (!data.session) {
      router.push(`/verify-email?email=${encodeURIComponent(email)}`);
      return;
    }
    router.push("/app/onboarding");
    router.refresh();
  }

  return (
    <AuthShell title="Create an account" subtitle="Capture the failure. Keep the evidence.">
      <GoogleButton next="/app/onboarding" />
      <AuthDivider />
      <form className="space-y-2 sm:space-y-3" onSubmit={onSubmit}>
        <label className="block text-sm">
          Full name
          <Input name="name" required autoComplete="name" />
        </label>
        <label className="block text-sm">
          Email
          <Input name="email" type="email" required autoComplete="email" />
        </label>
        <PasswordField name="password" label="Password" autoComplete="new-password" />
        <ul className="text-xs muted">
          <li>At least 8 characters</li>
          <li>One letter and one number</li>
        </ul>
        <PasswordField name="confirm" label="Confirm password" autoComplete="new-password" />
        <label className="flex items-start gap-2 text-sm">
          <input name="consent" type="checkbox" className="mt-1" required />
          <span>
            I agree to the <Link href="/terms">terms</Link> and <Link href="/privacy">privacy</Link> notice.
          </span>
        </label>
        {error ? <p className="text-sm text-[var(--danger)]">{error}</p> : null}
        <Button type="submit" disabled={pending} className="w-full">
          {pending ? "Creating…" : "Create account"}
        </Button>
      </form>
      <p className="mt-4 text-sm muted">
        Already have an account? <Link href="/login">Log in</Link>
      </p>
    </AuthShell>
  );
}
