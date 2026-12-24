import { SiteFooter, SiteHeader } from "@/components/site-header";

export default function PrivacyPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-3xl px-4 py-12">
        <div className="glass rounded-2xl p-6 space-y-4">
        <h1 className="text-3xl font-semibold">Privacy</h1>
        <p className="muted">
          Reprism records a bug only during an explicit session on the tab you select. Capture includes
          clicks, navigation, form submits, element identifiers, timestamps, console errors and warnings,
          failed network requests, screenshots you keep, and browser metadata.
        </p>
        <p className="muted">
          Reprism does not store passwords, cookies, auth headers, bearer tokens, API keys, typed field
          values, session tokens, or request and response bodies by default. URLs and query parameters are
          sanitized. Console messages are scanned for secrets.
        </p>
        <p className="muted">
          Reports are private by default. Share links use unguessable tokens stored as hashes. You can
          revoke a link and delete your account data from settings.
        </p>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
