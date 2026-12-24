"use client";

import { FormEvent, useState } from "react";
import { SiteHeader } from "@/components/site-header";
import { Button, Card, Input } from "@/components/ui";
import { createClient } from "@/lib/supabase/client";

export default function ResetPage() {
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const form = new FormData(event.currentTarget);
    const supabase = createClient();
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(String(form.get("email")), {
      redirectTo: `${window.location.origin}/login`,
    });
    if (resetError) setError(resetError.message);
    else setMessage("If that account exists, a reset email was sent. Local Supabase stores it in Inbucket/Mailpit.");
  }

  return (
    <>
      <SiteHeader />
      <Card className="mx-auto mt-16 w-[calc(100%-2rem)] max-w-md">
        <h1 className="text-2xl font-semibold">Reset password</h1>
        <form className="mt-6 space-y-3" onSubmit={onSubmit}>
          <label className="block text-sm">
            Email
            <Input name="email" type="email" required />
          </label>
          {error ? <p className="text-sm text-[var(--danger)]">{error}</p> : null}
          {message ? <p className="text-sm">{message}</p> : null}
          <Button type="submit">Send reset link</Button>
        </form>
      </Card>
    </>
  );
}
