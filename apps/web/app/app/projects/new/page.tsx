"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { Button, Card, Input, Textarea } from "@/components/ui";
import { createClient } from "@/lib/supabase/client";

export default function NewProjectPage() {
  const router = useRouter();
  const [error, setError] = useState("");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const supabase = createClient();
    const { data: userData } = await supabase.auth.getUser();
    if (!userData.user) {
      setError("Session expired. Log in again.");
      return;
    }
    const { data, error: insertError } = await supabase
      .from("projects")
      .insert({
        owner_id: userData.user.id,
        name: String(form.get("name")),
        url: String(form.get("url") || "") || null,
        description: String(form.get("description") || "") || null,
      })
      .select("id")
      .single();
    if (insertError) {
      setError(insertError.message);
      return;
    }
    router.push(`/app/projects/${data.id}`);
  }

  return (
    <Card className="max-w-lg">
      <h1 className="text-2xl font-semibold">New project</h1>
      <form className="mt-6 space-y-3" onSubmit={onSubmit}>
        <label className="block text-sm">Name<Input name="name" required /></label>
        <label className="block text-sm">URL<Input name="url" placeholder="http://127.0.0.1:4173" /></label>
        <label className="block text-sm">Description<Textarea name="description" rows={4} /></label>
        {error ? <p className="text-sm text-[var(--danger)]">{error}</p> : null}
        <Button type="submit">Create project</Button>
      </form>
    </Card>
  );
}
