import Link from "next/link";
import { Card, EmptyState } from "@/components/ui";
import { createServerSupabase } from "@/lib/supabase/server";

export default async function ProjectsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const supabase = await createServerSupabase();
  let query = supabase.from("projects").select("id, name, url, description, created_at").order("created_at", { ascending: false });
  if (q) query = query.ilike("name", `%${q}%`);
  const { data: projects } = await query;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Projects</h1>
        <Link href="/app/projects/new" className="rounded-lg bg-[var(--violet)] px-3 py-2 text-sm text-white">
          New project
        </Link>
      </div>
      <form>
        <input
          name="q"
          defaultValue={q}
          placeholder="Search projects"
          className="w-full max-w-sm rounded-lg border border-[var(--line)] bg-transparent px-3 py-2 text-sm"
        />
      </form>
      {!projects?.length ? (
        <EmptyState title="No projects" body="Create a project before recording a bug." />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {projects.map((project) => (
            <Card key={project.id}>
              <Link href={`/app/projects/${project.id}`} className="font-medium">
                {project.name}
              </Link>
              <p className="mt-2 text-sm muted">{project.description || project.url || "No description"}</p>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
