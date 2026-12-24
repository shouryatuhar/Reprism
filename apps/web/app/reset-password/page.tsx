"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { AuthShell } from "@/components/auth-shell";
import { PasswordField } from "@/components/password-field";
import { Button } from "@/components/ui";
import { passwordIssues } from "@/lib/auth-messages";
import { createClient } from "@/lib/supabase/client";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError("");
    const form = new FormData(event.currentTarget);
    const password = String(form.get("password") || "");
    const confirm = String(form.get("confirm") || "");
    const issues = passwordIssues(password);
    if (issues.length || password !== confirm) {
      setPending(false);
      setError(issues.length ? `Password needs: ${issues.join(", ")}.` : "Passwords do not match.");
      return;
    }
    const supabase = createClient();
    const { error: updateError } = await supabase.auth.updateUser({ password });
    setPending(false);
    if (updateError) {
      setError("Could not update the password. Request a new reset link.");
      return;
    }
    router.push("/app");
    router.refresh();
  }

  return (
    <AuthShell title="Choose a new password" subtitle="Use the link from your email to open this page.">
      <form className="space-y-3" onSubmit={onSubmit}>
        <PasswordField name="password" label="New password" autoComplete="new-password" />
        <PasswordField name="confirm" label="Confirm password" autoComplete="new-password" />
        {error ? <p className="text-sm text-[var(--danger)]">{error}</p> : null}
        <Button type="submit" disabled={pending} className="w-full">
          {pending ? "Saving…" : "Update password"}
        </Button>
      </form>
    </AuthShell>
  );
}
