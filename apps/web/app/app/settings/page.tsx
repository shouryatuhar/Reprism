"use client";

import { FormEvent, useEffect, useState } from "react";
import { Button, Input } from "@/components/ui";
import { passwordIssues } from "@/lib/auth-messages";
import { createClient } from "@/lib/supabase/client";

export default function SettingsPage() {
  const [message, setMessage] = useState("");
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(async ({ data }) => {
      if (!data.user) return;
      setEmail(data.user.email || "");
      const { data: profile } = await supabase.from("profiles").select("display_name").eq("id", data.user.id).maybeSingle();
      setName(profile?.display_name || "");
      const { data: signed } = await supabase.storage.from("attachments").createSignedUrl(`${data.user.id}/avatar`, 60 * 10);
      if (signed?.signedUrl) setAvatarUrl(signed.signedUrl);
    });
  }, []);

  async function updateName(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const supabase = createClient();
    const { data } = await supabase.auth.getUser();
    if (!data.user) return;
    await supabase.from("profiles").update({ display_name: name }).eq("id", data.user.id);
    setMessage("Profile saved.");
  }

  async function updateAvatar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const file = form.get("avatar");
    if (!(file instanceof File) || file.size === 0) return;
    if (file.size > 1_500_000) {
      setMessage("Choose an image under 1.5 MB.");
      return;
    }
    const supabase = createClient();
    const { data } = await supabase.auth.getUser();
    if (!data.user) return;
    const { error } = await supabase.storage.from("attachments").upload(`${data.user.id}/avatar`, file, {
      upsert: true,
      contentType: file.type || "image/png",
    });
    if (error) {
      setMessage("Could not upload the profile picture.");
      return;
    }
    const { data: signed } = await supabase.storage.from("attachments").createSignedUrl(`${data.user.id}/avatar`, 60 * 10);
    setAvatarUrl(signed?.signedUrl || "");
    setMessage("Profile picture updated.");
  }

  async function changePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const password = String(form.get("password") || "");
    const issues = passwordIssues(password);
    if (issues.length) {
      setMessage(`Password needs: ${issues.join(", ")}.`);
      return;
    }
    const supabase = createClient();
    const { error } = await supabase.auth.updateUser({ password });
    setMessage(error ? "Could not change the password." : "Password updated.");
  }

  async function signOut() {
    await createClient().auth.signOut();
    window.location.href = "/";
  }

  async function deleteAccount() {
    if (!window.confirm("Delete your account and all reports?")) return;
    const res = await fetch("/api/account", { method: "DELETE" });
    if (res.ok) window.location.href = "/";
    else setMessage("Could not delete the account.");
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl">Settings</h1>
      <section className="solid rounded-[22px] p-5">
        <h2 className="text-lg">Profile</h2>
        <p className="mt-2 text-sm muted">Email</p>
        <p className="mono text-sm">{email || "—"}</p>
        {avatarUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={avatarUrl} alt="Profile" className="mt-3 h-16 w-16 rounded-full object-cover" />
        ) : null}
        <form className="mt-4 space-y-3" onSubmit={updateName}>
          <label className="block text-sm">Display name<Input name="name" value={name} onChange={(event) => setName(event.target.value)} /></label>
          <Button type="submit">Save name</Button>
        </form>
        <form className="mt-4 space-y-3" onSubmit={updateAvatar}>
          <label className="block text-sm">Profile picture<Input name="avatar" type="file" accept="image/png,image/jpeg,image/webp" /></label>
          <Button type="submit" variant="ghost">Upload picture</Button>
        </form>
      </section>
      <section className="solid rounded-[22px] p-5">
        <h2 className="text-lg">Password</h2>
        <form className="mt-3 space-y-3" onSubmit={changePassword}>
          <label className="block text-sm">New password<Input name="password" type="password" autoComplete="new-password" /></label>
          <Button type="submit">Change password</Button>
        </form>
      </section>
      <section className="solid rounded-[22px] p-5">
        <h2 className="text-lg">Session</h2>
        <Button variant="ghost" className="mt-3" onClick={signOut}>Sign out</Button>
      </section>
      <section className="solid rounded-[22px] p-5">
        <h2 className="text-lg">Delete data</h2>
        <p className="mt-2 text-sm muted">This removes your profile, projects, reports, and attachments.</p>
        <Button variant="danger" className="mt-3" onClick={deleteAccount}>Delete account</Button>
      </section>
      {message ? <p className="text-sm">{message}</p> : null}
    </div>
  );
}
