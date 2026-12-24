"use client";

import { FormEvent, useState } from "react";
import { Button, Card, Input } from "@/components/ui";
import { createClient } from "@/lib/supabase/client";

export default function SettingsPage() {
  const [message, setMessage] = useState("");

  async function updateName(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const supabase = createClient();
    const { data } = await supabase.auth.getUser();
    if (!data.user) return;
    await supabase.from("profiles").update({ display_name: String(form.get("name")) }).eq("id", data.user.id);
    setMessage("Profile saved.");
  }

  async function deleteAccount() {
    if (!window.confirm("Delete your account and all reports?")) return;
    const res = await fetch("/api/account", { method: "DELETE" });
    if (res.ok) window.location.href = "/";
    else setMessage("Could not delete the account.");
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Settings</h1>
      <Card>
        <form className="space-y-3" onSubmit={updateName}>
          <label className="block text-sm">Display name<Input name="name" /></label>
          <Button type="submit">Save</Button>
        </form>
        {message ? <p className="mt-3 text-sm">{message}</p> : null}
      </Card>
      <Card>
        <h2 className="font-medium">Privacy</h2>
        <p className="mt-2 text-sm muted">
          Reports stay private until you create a share link. Typed values and secrets are not stored.
        </p>
      </Card>
      <Card>
        <h2 className="font-medium">Delete data</h2>
        <p className="mt-2 text-sm muted">This removes your profile, projects, reports, and attachments.</p>
        <Button variant="danger" className="mt-3" onClick={deleteAccount}>Delete account</Button>
      </Card>
    </div>
  );
}
