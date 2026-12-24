"use client";

import { useRouter } from "next/navigation";
import { Button } from "./ui";
import { createClient } from "@/lib/supabase/client";

export function ProjectActions({ project }: { project: { id: string; name: string } }) {
  const router = useRouter();

  async function rename() {
    const name = window.prompt("Project name", project.name);
    if (!name) return;
    await createClient().from("projects").update({ name }).eq("id", project.id);
    router.refresh();
  }

  async function remove() {
    if (!window.confirm("Delete this project and its reports?")) return;
    await createClient().from("projects").delete().eq("id", project.id);
    router.push("/app/projects");
  }

  return (
    <div className="flex gap-2">
      <Button variant="ghost" onClick={rename}>Rename</Button>
      <Button variant="danger" onClick={remove}>Delete</Button>
    </div>
  );
}
