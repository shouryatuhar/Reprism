import { SiteFooter, SiteHeader } from "@/components/site-header";

export default function TermsPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-3xl px-4 py-12 space-y-4">
        <h1 className="text-3xl font-semibold">Terms</h1>
        <p className="muted">
          Reprism is a local-first developer tool for capturing and reviewing bug evidence. You are
          responsible for the pages you record and for the people you share reports with.
        </p>
        <p className="muted">
          Automated verification is limited to the authorized local demo origin. Do not treat a failed
          or unsupported run as a claim that every recording can be replayed.
        </p>
      </main>
      <SiteFooter />
    </>
  );
}
