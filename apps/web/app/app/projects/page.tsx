import Link from "next/link";
import { EmptyState } from "@/components/ui";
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
  const { data: projects, error } = await query;
  if (error) throw new Error("Could not load projects.");

  return (
    <div className="workspace project-index">
      <div className="flex items-center justify-between border-b border-[var(--line)] p-5">
        <div><p className="eyebrow">Workspace</p><h1 className="mt-1 text-3xl">Projects</h1></div>
        <Link href="/app/projects/new" className="btn btn-primary text-white">
          New project ↗
        </Link>
      </div>
      <form className="border-b border-[var(--line)] p-5">
        <input
          name="q"
          aria-label="Search projects"
          maxLength={80}
          defaultValue={q}
          placeholder="Search projects"
          className="w-full max-w-sm rounded-lg border border-[var(--line)] bg-transparent px-3 py-2 text-sm"
        />
      </form>
      {!projects?.length ? (
        <div className="p-5"><EmptyState title="No projects" body={q ? "No project names match your search." : "Create a project before recording a bug."} /></div>
      ) : (
        <div className="project-index-list">
          {projects.map((project) => (
            <Link key={project.id} href={`/app/projects/${project.id}`}>
              <span className="project-index-icon">◇</span><span><strong>{project.name}</strong><small>{project.description || project.url || "No description"}</small></span><span className="mono muted">{new Date(project.created_at).toLocaleDateString()}</span><span className="ice">↗</span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
