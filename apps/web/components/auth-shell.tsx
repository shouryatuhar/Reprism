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
      <main className="page-shell grid min-h-[calc(100vh-88px)] items-stretch gap-0 py-8 lg:grid-cols-[0.9fr_1.1fr]">
        <section className="hidden border border-[var(--line)] bg-[var(--paper)] p-8 lg:block">
          <p className="text-sm accent">Reprism</p>
          <h2 className="mt-6 text-5xl leading-[0.95]">Every bug has a story.</h2>
          <p className="mt-4 max-w-sm muted">Sign in to the same account the extension uses. Capture stays off until you start a session.</p>
          <div className="mt-10 space-y-3 text-sm">
            <p className="mono">console  Checkout failed 500</p>
            <p className="mono">POST /api/checkout → 500</p>
          </div>
        </section>
        <section className="border border-[var(--line)] bg-[var(--solid)] p-6 sm:p-10">
          <h1 className="text-3xl">{title}</h1>
          <p className="mt-2 text-sm muted">{subtitle}</p>
          <div className="mt-6">{children}</div>
        </section>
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
