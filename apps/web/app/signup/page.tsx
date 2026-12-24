"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { SiteHeader } from "@/components/site-header";
import { Button, Card, Input } from "@/components/ui";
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
    const supabase = createClient();
    const { error: authError } = await supabase.auth.signUp({
      email: String(form.get("email")),
      password: String(form.get("password")),
      options: { data: { display_name: String(form.get("name") || "") } },
    });
    setPending(false);
    if (authError) {
      setError(authError.message);
      return;
    }
    router.push("/app/onboarding");
    router.refresh();
  }

  return (
    <>
      <SiteHeader />
      <Card className="mx-auto mt-16 w-[calc(100%-2rem)] max-w-md">
        <h1 className="text-2xl font-semibold">Create an account</h1>
        <form className="mt-6 space-y-3" onSubmit={onSubmit}>
          <label className="block text-sm">
            Name
            <Input name="name" autoComplete="name" />
          </label>
          <label className="block text-sm">
            Email
            <Input name="email" type="email" required autoComplete="email" />
          </label>
          <label className="block text-sm">
            Password
            <Input name="password" type="password" required minLength={8} autoComplete="new-password" />
          </label>
          {error ? <p className="text-sm text-[var(--danger)]">{error}</p> : null}
          <Button type="submit" disabled={pending} className="w-full">
            {pending ? "Creating…" : "Sign up"}
          </Button>
        </form>
        <p className="mt-4 text-sm muted">
          Already have an account? <Link href="/login">Log in</Link>
        </p>
      </Card>
    </>
  );
}
