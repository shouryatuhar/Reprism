import { SiteHeader } from "./site-header";
import { Wordmark } from "./logo";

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
      <main className="page-shell flex min-h-[calc(100vh-88px)] items-center justify-center py-10">
        <div className="glass-thick w-full max-w-md rounded-[28px] p-6 sm:p-8">
          <Wordmark />
          <h1 className="mt-5 text-3xl">{title}</h1>
          <p className="mt-2 text-sm muted">{subtitle}</p>
          <div className="mt-6">{children}</div>
        </div>
      </main>
    </>
  );
}

export function AuthDivider() {
  return (
    <div className="my-5 flex items-center gap-3 text-xs muted">
      <span className="h-px flex-1 bg-[var(--line)]" />
      or continue with email
      <span className="h-px flex-1 bg-[var(--line)]" />
    </div>
  );
}
