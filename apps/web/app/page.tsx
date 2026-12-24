import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/site-header";
import { HeroDemo } from "@/components/hero-demo";
import { InteractiveDemo } from "@/components/interactive-demo";
import { SUPPORTING_LINE, TAGLINE } from "@reprism/shared";

const faqs = [
  ["What does Reprism capture?", "Clicks, navigation, form submits, console errors, failed requests, screenshots, and browser metadata during an explicit recording session."],
  ["Does it record passwords?", "No. Typed field values, cookies, auth headers, and request bodies are not stored."],
  ["Can anyone open a shared report?", "Only with the unguessable share link. Tokens are hashed at rest and can be revoked."],
  ["Does verification replay every recording?", "No. Automated verification currently supports the local demo checkout scenario."],
];

export default function HomePage() {
  return (
    <>
      <SiteHeader />
      <main>
        <section className="page-shell pt-12">
          <p className="text-sm accent">A prism for browser failures</p>
          <div className="mt-4 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <h1 className="max-w-4xl text-5xl leading-[0.92] md:text-7xl">{TAGLINE}</h1>
            <div className="max-w-sm">
              <p className="muted">{SUPPORTING_LINE}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Link href="/signup" className="btn-primary px-4 py-2 text-sm text-white">Start recording</Link>
                <Link href="/demo" className="btn">Open seeded demo</Link>
              </div>
            </div>
          </div>
          <HeroDemo />
        </section>

        <section className="mt-20 border-y border-[var(--line)] bg-[var(--paper)]">
          <div className="page-shell grid gap-8 py-16 lg:grid-cols-[280px_1fr]">
            <div>
              <p className="text-sm ice">01</p>
              <h2 className="mt-2 text-4xl">Capture the failure</h2>
              <p className="mt-4 muted">An explicit session on the selected tab. Clicks, navigation, submits, timestamps. No typed values.</p>
            </div>
            <div className="grid gap-px bg-[var(--line)] md:grid-cols-[1.2fr_0.8fr]">
              <div className="bg-[var(--solid)] p-6">
                <p className="mono text-xs ice">session timeline</p>
                <ol className="mt-4 space-y-3 text-sm">
                  <li className="flex justify-between border-b border-[var(--line)] pb-2"><span>click add-aurora-lamp</span><span className="mono muted">12:00:01</span></li>
                  <li className="flex justify-between border-b border-[var(--line)] pb-2"><span>navigation /checkout</span><span className="mono muted">12:00:04</span></li>
                  <li className="flex justify-between"><span>submit Pay now</span><span className="mono muted">12:00:07</span></li>
                </ol>
              </div>
              <div className="bg-[var(--paper)] p-6">
                <p className="text-xs uppercase tracking-[0.16em] muted">Controls</p>
                <p className="mt-3 text-sm">Start · Pause · Mark bug · Stop</p>
                <p className="mt-6 text-sm muted">Capture stays off until the session starts.</p>
              </div>
            </div>
          </div>
        </section>

        <section className="page-shell py-16">
          <div className="grid gap-8 lg:grid-cols-[1fr_280px]">
            <div className="solid min-h-[280px] p-6">
              <p className="mono text-xs">evidence split</p>
              <div className="mt-6 grid gap-6 md:grid-cols-3">
                <div>
                  <p className="text-xs uppercase tracking-[0.16em] muted">Console</p>
                  <p className="mono mt-3 text-sm text-[var(--danger)]">Checkout failed 500</p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-[0.16em] muted">Request</p>
                  <p className="mono mt-3 text-sm">POST /api/checkout</p>
                  <p className="mono text-sm">status 500</p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-[0.16em] muted">Environment</p>
                  <p className="mono mt-3 text-sm">Chrome · 1280×800</p>
                </div>
              </div>
            </div>
            <div>
              <p className="text-sm ice">02</p>
              <h2 className="mt-2 text-4xl">Understand the evidence</h2>
              <p className="mt-4 muted">The failure separates into console, network, screenshot, and environment instead of a one-line ticket.</p>
            </div>
          </div>
        </section>

        <section className="border-y border-[var(--line)] bg-[var(--paper)]">
          <div className="page-shell grid gap-8 py-16 lg:grid-cols-[280px_1fr]">
            <div>
              <p className="text-sm ice">03</p>
              <h2 className="mt-2 text-4xl">Reproduce the bug</h2>
              <p className="mt-4 muted">The next person walks the same path with the URL, steps, and expected versus actual result attached.</p>
            </div>
            <div className="solid p-6">
              <p className="mono text-xs">http://127.0.0.1:4173/checkout</p>
              <div className="mt-6 grid gap-6 md:grid-cols-2">
                <div>
                  <p className="text-xs uppercase tracking-[0.16em] muted">Expected</p>
                  <p className="mt-2">POST /api/checkout returns 200</p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-[0.16em] muted">Actual</p>
                  <p className="mt-2">POST /api/checkout returns 500</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="page-shell py-16">
          <div className="grid gap-8 lg:grid-cols-[1fr_280px]">
            <div className="solid p-6">
              <p className="text-xs uppercase tracking-[0.16em] muted">Verification run</p>
              <p className="mono mt-4 text-sm">expected checkout 200</p>
              <p className="mono mt-2 text-sm">actual 500</p>
              <p className="mt-4 text-sm">Failed</p>
              <p className="mt-6 text-xs muted">Mint appears only after a verified pass. Arbitrary recordings are not replayed.</p>
            </div>
            <div>
              <p className="text-sm ice">04</p>
              <h2 className="mt-2 text-4xl">Prove the fix</h2>
              <p className="mt-4 muted">The supported demo scenario stores a real pass or fail with the response, visible state, and console result.</p>
            </div>
          </div>
        </section>

        <section className="border-y border-[var(--line)] bg-[var(--paper)] py-16">
          <div className="page-shell">
            <p className="text-sm ice">Seeded report</p>
            <h2 className="mt-2 text-4xl">Inspect the evidence without an account.</h2>
            <div className="mt-8">
              <InteractiveDemo />
            </div>
          </div>
        </section>

        <section className="page-shell grid gap-10 py-16 md:grid-cols-[220px_1fr]">
          <h2 className="text-3xl">FAQ</h2>
          <dl className="space-y-8">
            {faqs.map(([q, a]) => (
              <div key={q}>
                <dt className="text-lg">{q}</dt>
                <dd className="mt-2 text-sm muted">{a}</dd>
              </div>
            ))}
          </dl>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
