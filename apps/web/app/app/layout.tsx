import Link from "next/link";
import { redirect } from "next/navigation";
import { Wordmark } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { createServerSupabase } from "@/lib/supabase/server";
import { LogoutButton } from "@/components/logout-button";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createServerSupabase();
  const { data } = await supabase.auth.getUser();
  if (!data.user) redirect("/login");

  return (
    <div className="app-shell min-h-screen md:grid md:grid-cols-[220px_1fr]">
      <aside className="app-sidebar rail border-b md:sticky md:top-0 md:h-screen md:border-b-0 md:border-r">
        <div className="flex items-center justify-between p-4">
          <Link href="/app" className="shrink-0">
            <Wordmark />
          </Link>
          <ThemeToggle />
        </div>
        <p className="px-4 pb-2 text-[10px] uppercase tracking-[0.16em] muted">Workspace</p>
        <nav className="app-nav flex flex-wrap gap-1 px-2 pb-3 text-sm md:flex-col">
          <Link className="whitespace-nowrap px-3 py-2 hover:bg-white/5" href="/app"><span>◫</span> Reports</Link>
          <Link className="whitespace-nowrap px-3 py-2 hover:bg-white/5" href="/app/projects"><span>◇</span> Projects</Link>
          <Link className="whitespace-nowrap px-3 py-2 hover:bg-white/5" href="/app/settings"><span>⚙</span> Settings</Link>
          <Link className="whitespace-nowrap px-3 py-2 hover:bg-white/5" href="/app/onboarding"><span>↗</span> Get started</Link>
          <LogoutButton />
        </nav>
        <p className="app-account mono muted" title={data.user.email}>{data.user.email}</p>
      </aside>
      <div className="app-content min-w-0 p-3 sm:p-5 lg:p-7">{children}</div>
    </div>
  );
}
