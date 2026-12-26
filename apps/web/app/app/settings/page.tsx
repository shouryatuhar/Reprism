"use client";

import { FormEvent, useEffect, useState } from "react";
import { Button, Input } from "@/components/ui";
import { passwordIssues } from "@/lib/auth-messages";
import { createClient } from "@/lib/supabase/client";

export default function SettingsPage() {
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [pending, setPending] = useState(false);
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");

  useEffect(() => {
    const supabase = createClient();
    async function load() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Session expired. Sign in again.");
      setEmail(user.email || "");
      const { data: profile, error } = await supabase.from("profiles").select("display_name").eq("id", user.id).maybeSingle();
      if (error) throw new Error("Could not load your profile.");
      setName(profile?.display_name || "");
      const { data: signed } = await supabase.storage.from("attachments").createSignedUrl(`${user.id}/avatar`, 600);
      setAvatarUrl(signed?.signedUrl ?? "");
    }
    void load().catch((failure: Error) => setMessage(failure.message)).finally(() => setLoading(false));
  }, []);

  async function save(action: () => Promise<string>) {
    setPending(true);
    setMessage("");
    try {
      setMessage(await action());
    } catch (failure) {
      setMessage(failure instanceof Error ? failure.message : "Could not save your settings.");
    } finally {
      setPending(false);
    }
  }

  async function updateName(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await save(async () => {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Session expired. Sign in again.");
      const { error } = await supabase.from("profiles").update({ display_name: name.trim() || null }).eq("id", user.id);
      if (error) throw new Error("Could not save your profile.");
      return "Profile saved.";
    });
  }

  async function updateAvatar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const file = form.get("avatar");
    if (!(file instanceof File) || !file.size || !["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
      return setMessage("Choose a PNG, JPEG or WebP image.");
    }
    if (file.size > 1_500_000) return setMessage("Choose an image under 1.5 MB.");

    await save(async () => {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Session expired. Sign in again.");
      const path = `${user.id}/avatar`;
      const { error } = await supabase.storage.from("attachments").upload(path, file, { upsert: true, contentType: file.type });
      if (error) throw new Error("Could not upload the profile picture.");
      const { data } = await supabase.storage.from("attachments").createSignedUrl(path, 600, { download: false });
      setAvatarUrl(data?.signedUrl ?? "");
      return "Profile picture updated.";
    });
  }

  async function changePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const password = String(form.get("password") || "");
    const issues = passwordIssues(password);
    if (issues.length) return setMessage(`Password needs ${issues.join(", ")}.`);
    if (password !== form.get("confirm")) return setMessage("Passwords do not match.");

    await save(async () => {
      const { error } = await createClient().auth.updateUser({ password });
      if (error) throw new Error(error.message);
      return "Password updated.";
    });
  }

  async function signOut() {
    await save(async () => {
      const { error } = await createClient().auth.signOut({ scope: "local" });
      if (error) throw new Error(error.message);
      window.location.assign("/");
      return "Signed out.";
    });
  }

  async function deleteAccount() {
    if (!window.confirm("Delete your account and all reports?")) return;
    await save(async () => {
      const res = await fetch("/api/account", { method: "DELETE" });
      if (!res.ok) throw new Error((await res.json()).error || "Could not delete the account.");
      await createClient().auth.signOut({ scope: "local" });
      window.location.assign("/");
      return "Account deleted.";
    });
  }

  if (loading) return <p role="status" className="muted">Loading settings…</p>;

  return (
    <div className="settings-page space-y-6">
      <header><p className="eyebrow">Workspace / Account</p><h1 className="text-3xl">Settings</h1><p className="mt-2 text-sm muted">Manage your profile, sign-in credentials, and account data.</p></header>
      <div className="settings-grid">
      <section className="solid p-5">
        <h2 className="text-lg">Profile</h2>
        <p className="mt-2 text-sm muted">Email</p>
        <p className="mono text-sm">{email || "—"}</p>
        {avatarUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={avatarUrl} alt="Profile" className="mt-3 h-16 w-16 rounded-full object-cover" />
        ) : null}
        <form className="mt-4 space-y-3" onSubmit={updateName}>
          <label className="block text-sm">Display name<Input name="name" value={name} maxLength={80} onChange={(event) => setName(event.target.value)} /></label>
          <Button disabled={pending} type="submit">Save name</Button>
        </form>
        <form className="mt-4 space-y-3" onSubmit={updateAvatar}>
          <label className="block text-sm">Profile picture<Input name="avatar" type="file" required accept="image/png,image/jpeg,image/webp" /></label>
          <Button disabled={pending} type="submit" variant="ghost">Upload picture</Button>
        </form>
      </section>
      <section className="solid p-5">
        <h2 className="text-lg">Password</h2>
        <form className="mt-3 space-y-3" onSubmit={changePassword}>
          <label className="block text-sm">New password<Input name="password" type="password" autoComplete="new-password" /></label>
          <label className="block text-sm">Confirm new password<Input name="confirm" type="password" autoComplete="new-password" required /></label>
          <Button disabled={pending} type="submit">Change password</Button>
        </form>
      </section>
      <section className="solid p-5">
        <h2 className="text-lg">Session</h2>
        <Button disabled={pending} variant="ghost" className="mt-3" onClick={signOut}>Sign out</Button>
      </section>
      <section className="solid p-5">
        <h2 className="text-lg">Delete data</h2>
        <p className="mt-2 text-sm muted">This removes your profile, projects, reports, and attachments.</p>
        <Button disabled={pending} variant="danger" className="mt-3" onClick={deleteAccount}>Delete account</Button>
      </section>
      </div>
      {message ? <p role="status" className="text-sm">{message}</p> : null}
    </div>
  );
}
