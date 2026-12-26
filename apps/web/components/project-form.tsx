"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { createProjectSchema } from "@reprism/shared";
import { Button, Input, Textarea } from "./ui";

type Project = { id: string; name: string; url: string | null; description: string | null };

export function ProjectForm({ project, onCancel }: { project?: Project; onCancel?: () => void }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const fields = new FormData(event.currentTarget);
    const payload = createProjectSchema.safeParse({
      name: fields.get("name"),
      url: String(fields.get("url") ?? "").trim() || null,
      description: String(fields.get("description") ?? "").trim() || null,
    });
    if (!payload.success) return setError("Enter a project name and, if included, a valid HTTP or HTTPS URL.");

    setPending(true);
    try {
      const res = await fetch(project ? `/api/projects/${project.id}` : "/api/projects", {
        method: project ? "PATCH" : "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload.data),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not save the project.");
      if (project) {
        onCancel?.();
        router.refresh();
      } else {
        router.push(`/app/projects/${data.id}`);
        router.refresh();
      }
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Could not save the project.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form className="space-y-3" onSubmit={save}>
      <label className="block text-sm">Name<Input name="name" defaultValue={project?.name} required maxLength={80} /></label>
      <label className="block text-sm">Website<Input name="url" type="url" defaultValue={project?.url ?? ""} maxLength={2048} /></label>
      <label className="block text-sm">Description<Textarea name="description" defaultValue={project?.description ?? ""} rows={4} maxLength={2000} /></label>
      {error ? <p role="alert" className="text-sm text-[var(--danger)]">{error}</p> : null}
      <div className="flex flex-wrap gap-2">
        <Button disabled={pending} type="submit">{pending ? "Saving…" : project ? "Save project" : "Create project"}</Button>
        {onCancel ? <Button disabled={pending} type="button" variant="ghost" onClick={onCancel}>Cancel</Button> : null}
      </div>
    </form>
  );
}
