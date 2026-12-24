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
    <div className="min-h-screen md:grid md:grid-cols-[200px_1fr]">
      <aside className="rail border-b md:sticky md:top-0 md:h-screen md:border-b-0 md:border-r">
        <div className="flex items-center justify-between p-3">
          <Link href="/app" className="shrink-0">
            <Wordmark />
          </Link>
          <ThemeToggle />
        </div>
        <p className="px-3 pb-2 text-[11px] uppercase tracking-[0.16em] muted">Workspace</p>
        <nav className="flex flex-wrap gap-1 px-2 pb-3 text-sm md:flex-col">
          <Link className="whitespace-nowrap px-3 py-2 hover:bg-white/5" href="/app">Overview</Link>
          <Link className="whitespace-nowrap px-3 py-2 hover:bg-white/5" href="/app/projects">Projects</Link>
          <Link className="whitespace-nowrap px-3 py-2 hover:bg-white/5" href="/app/settings">Settings</Link>
          <Link className="whitespace-nowrap px-3 py-2 hover:bg-white/5" href="/app/onboarding">Onboarding</Link>
          <LogoutButton />
        </nav>
      </aside>
      <div className="p-3 sm:p-4">{children}</div>
    </div>
  );
}
