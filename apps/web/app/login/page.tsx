"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, Suspense, useState } from "react";
import { SiteHeader } from "@/components/site-header";
import { Button, Card, Input } from "@/components/ui";
import { createClient } from "@/lib/supabase/client";

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError("");
    const form = new FormData(event.currentTarget);
    const supabase = createClient();
    const { error: authError } = await supabase.auth.signInWithPassword({
      email: String(form.get("email")),
      password: String(form.get("password")),
    });
    setPending(false);
    if (authError) {
      setError(authError.message);
      return;
    }
    router.push(params.get("next") || "/app");
    router.refresh();
  }

  return (
    <Card className="mx-auto mt-16 w-full max-w-md">
      <h1 className="text-2xl font-semibold">Log in</h1>
      <form className="mt-6 space-y-3" onSubmit={onSubmit}>
        <label className="block text-sm">
          Email
          <Input name="email" type="email" required autoComplete="email" />
        </label>
        <label className="block text-sm">
          Password
          <Input name="password" type="password" required autoComplete="current-password" />
        </label>
        {error ? <p className="text-sm text-[var(--danger)]">{error}</p> : null}
        <Button type="submit" disabled={pending} className="w-full">
          {pending ? "Signing in…" : "Log in"}
        </Button>
      </form>
      <p className="mt-4 text-sm muted">
        <Link href="/reset">Forgot password</Link>
        {" · "}
        <Link href="/signup">Create an account</Link>
      </p>
    </Card>
  );
}

export default function LoginPage() {
  return (
    <>
      <SiteHeader />
      <div className="px-4 pb-16">
        <Suspense>
          <LoginForm />
        </Suspense>
      </div>
    </>
  );
}
