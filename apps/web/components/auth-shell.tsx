import { getSupabasePublicEnv } from "@/lib/supabase/env";
import { SiteHeader } from "./site-header";

export function AuthShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <>
      <SiteHeader />
      <main className="relative flex min-h-[calc(100vh-76px)] items-center justify-center px-4 py-6 sm:py-10">
        <div className="prism-field" />
        <section className="liquid relative w-full max-w-[420px] p-5 sm:p-8">
          <p className="text-xs uppercase tracking-[0.16em] ice">Reprism</p>
          <h1 className="mt-3 text-3xl">{title}</h1>
          <p className="mt-2 text-sm muted">{subtitle}</p>
          <div className="mt-6">{getSupabasePublicEnv().configured ? children : (
            <p role="status" className="text-sm muted">Accounts are unavailable until this Reprism instance is configured.</p>
          )}</div>
        </section>
      </main>
    </>
  );
}

export function AuthDivider() {
  if (process.env.NEXT_PUBLIC_GOOGLE_AUTH_ENABLED !== "true") return null;
  return (
    <div className="my-5 flex items-center gap-3 text-xs muted">
      <span className="h-px flex-1 bg-[var(--line)]" />
      or continue with email
      <span className="h-px flex-1 bg-[var(--line)]" />
    </div>
  );
}
