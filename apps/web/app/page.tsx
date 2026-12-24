import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/site-header";
import { Card } from "@/components/ui";
import { SUPPORTING_LINE, TAGLINE } from "@reprism/shared";

const faqs = [
  ["What does Reprism capture?", "Clicks, navigation, form submits, console errors, failed requests, screenshots, and browser metadata during an explicit recording session."],
  ["Does it record passwords?", "No. Typed field values, cookies, auth headers, and request bodies are not stored."],
  ["Can anyone open a shared report?", "Only with the unguessable share link. Tokens are hashed at rest and can be revoked."],
  ["Does verification replay every recording?", "No. Automated verification currently supports the local demo checkout scenario. Other reports can store a manual scenario."],
];

export default function HomePage() {
  return (
    <>
      <SiteHeader />
      <main>
        <section className="mx-auto grid max-w-6xl gap-10 px-4 py-16 md:grid-cols-2 md:items-center">
          <div>
            <p className="text-sm accent">Browser bug reproduction</p>
            <h1 className="mt-3 text-4xl font-semibold tracking-tight md:text-5xl">{TAGLINE}</h1>
            <p className="mt-4 text-lg muted">{SUPPORTING_LINE}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/signup" className="rounded-lg bg-[var(--violet)] px-4 py-2 text-white">
                Start recording
              </Link>
              <Link href="/demo" className="rounded-lg glass px-4 py-2">
                Open seeded demo
              </Link>
            </div>
          </div>
          <div className="glass-strong rounded-[28px] p-2">
            <Card className="rounded-[22px]">
              <p className="text-xs ice">Report preview</p>
              <h2 className="mt-2 text-xl font-medium">Checkout returns 500</h2>
              <p className="mt-2 text-sm muted">Expected 200. Actual 500. Console: Checkout failed.</p>
              <ol className="mt-4 space-y-2 text-sm">
                <li>1. Add Aurora desk lamp to cart</li>
                <li>2. Open checkout</li>
                <li>3. Submit Pay now</li>
              </ol>
              <p className="mt-4 text-xs muted">POST /api/checkout → 500 · 1280×800 · Chrome</p>
            </Card>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-12">
          <h2 className="text-2xl font-medium">The report is usually thinner than the bug</h2>
          <p className="mt-3 max-w-3xl muted">
            A title and a sentence rarely include the click path, the failed request, or the console error.
            Reprism keeps that evidence together so the next person can reproduce the same failure.
          </p>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-12">
          <h2 className="text-2xl font-medium">How it works</h2>
          <div className="mt-6 grid gap-4 md:grid-cols-4">
            {[
              ["Record", "Start a session on the selected tab. Capture stops when you stop."],
              ["Report", "Review evidence, add expected and actual behavior, submit."],
              ["Reproduce", "Open the report, follow the timeline, inspect screenshots and failures."],
              ["Verify", "Run the supported demo scenario and store pass or fail with evidence."],
            ].map(([title, body]) => (
              <Card key={title}>
                <h3 className="font-medium">{title}</h3>
                <p className="mt-2 text-sm muted">{body}</p>
              </Card>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-12">
          <h2 className="text-2xl font-medium">What a report holds</h2>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {[
              ["Interaction timeline", "Selectors, labels, navigation, and timestamps. No typed values."],
              ["Console and network", "Errors, warnings, and failed requests with sanitized URLs."],
              ["Share and export", "Unguessable links, Markdown, JSON, and a GitHub issue draft URL."],
            ].map(([title, body]) => (
              <Card key={title}>
                <h3 className="font-medium">{title}</h3>
                <p className="mt-2 text-sm muted">{body}</p>
              </Card>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-12">
          <Card>
            <h2 className="text-2xl font-medium">Inspect a seeded report without an account</h2>
            <p className="mt-2 muted">The demo page shows a complete checkout failure report.</p>
            <Link href="/demo" className="mt-4 inline-block text-[var(--ice)]">
              View demo report
            </Link>
          </Card>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-12">
          <h2 className="text-2xl font-medium">FAQ</h2>
          <div className="mt-6 space-y-3">
            {faqs.map(([q, a]) => (
              <Card key={q}>
                <h3 className="font-medium">{q}</h3>
                <p className="mt-2 text-sm muted">{a}</p>
              </Card>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-16">
          <Card className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="text-2xl font-medium">Capture the next bug with the evidence attached</h2>
              <p className="mt-2 muted">Create a project, install the extension, record the session.</p>
            </div>
            <Link href="/signup" className="rounded-lg bg-[var(--violet)] px-4 py-2 text-white">
              Create an account
            </Link>
          </Card>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
