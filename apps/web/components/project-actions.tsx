"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button, Card } from "./ui";
import { ProjectForm } from "./project-form";

export function ProjectActions({ project }: {
  project: { id: string; name: string; url: string | null; description: string | null };
}) {
  const router = useRouter();
  const [mode, setMode] = useState<"edit" | "delete" | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function remove() {
    setPending(true);
    setError("");
    try {
      const res = await fetch(`/api/projects/${project.id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not delete the project.");
      router.push("/app/projects");
      router.refresh();
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Could not delete the project.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="project-actions space-y-3">
      <div className="flex flex-wrap gap-2">
        <Button variant="ghost" onClick={() => setMode("edit")} disabled={pending}>Edit project</Button>
        <Button variant="ghost" onClick={() => setMode("delete")} disabled={pending}>Delete project</Button>
      </div>
      {mode === "edit" ? <Card className="max-w-lg"><ProjectForm project={project} onCancel={() => setMode(null)} /></Card> : null}
      {mode === "delete" ? (
        <Card>
          <p className="mb-3 text-sm">Delete {project.name} and all its reports, screenshots, and share links?</p>
          <div className="flex flex-wrap gap-2">
            <Button variant="danger" onClick={remove} disabled={pending}>{pending ? "Deleting…" : "Delete project and reports"}</Button>
            <Button variant="ghost" onClick={() => setMode(null)} disabled={pending}>Cancel</Button>
          </div>
          {error ? <p role="alert" className="mt-2 text-sm text-[var(--danger)]">{error}</p> : null}
        </Card>
      ) : null}
    </div>
  );
}
