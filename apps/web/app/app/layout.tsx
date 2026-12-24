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
    <div className="min-h-screen md:grid md:grid-cols-[228px_1fr]">
      <aside className="glass-thick m-3 rounded-[24px] md:sticky md:top-3 md:h-[calc(100vh-24px)]">
        <div className="flex items-center justify-between p-4">
          <Link href="/app" className="shrink-0">
            <Wordmark />
          </Link>
          <ThemeToggle />
        </div>
        <p className="px-4 pb-2 text-[11px] uppercase tracking-[0.16em] muted">Workspace</p>
        <nav className="flex flex-wrap gap-1 px-3 pb-4 text-sm md:flex-col">
          <Link className="whitespace-nowrap rounded-xl px-3 py-2 hover:bg-white/5" href="/app">Overview</Link>
          <Link className="whitespace-nowrap rounded-xl px-3 py-2 hover:bg-white/5" href="/app/projects">Projects</Link>
          <Link className="whitespace-nowrap rounded-xl px-3 py-2 hover:bg-white/5" href="/app/settings">Settings</Link>
          <Link className="whitespace-nowrap rounded-xl px-3 py-2 hover:bg-white/5" href="/app/onboarding">Onboarding</Link>
          <LogoutButton />
        </nav>
      </aside>
      <div className="p-4 sm:p-6">{children}</div>
    </div>
  );
}
