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
        <section className="page-shell relative pt-5 sm:pt-12">
          <div className="prism-field" />
          <p className="relative text-sm accent">A prism for browser failures</p>
          <div className="relative mt-2 flex flex-col gap-3 lg:mt-4 lg:flex-row lg:items-end lg:justify-between lg:gap-6">
            <h1 className="max-w-4xl text-[2.05rem] leading-[0.92] sm:text-5xl md:text-7xl">{TAGLINE}</h1>
            <div className="max-w-sm">
              <p className="text-sm muted sm:text-base">{SUPPORTING_LINE}</p>
              <div className="mt-2 flex flex-wrap gap-2 sm:mt-4">
                <Link href="/signup" className="btn-primary px-4 py-2 text-sm text-white">Start recording</Link>
                <Link href="/demo" className="btn">Open seeded demo</Link>
              </div>
            </div>
          </div>
          <HeroDemo />
        </section>

        <section className="mt-16">
          <div className="page-shell">
            <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-sm ice">01 · Capture</p>
                <h2 className="mt-1 text-4xl">The session stays on the selected tab.</h2>
              </div>
              <p className="max-w-sm text-sm muted">Start, pause, mark the bug, stop. Clicks, navigation, and submits land on a timeline. Typed values stay out.</p>
            </div>
            <div className="liquid grid min-h-[340px] overflow-hidden lg:grid-cols-[1.15fr_0.85fr]">
              <div className="solid m-3 p-4 sm:m-5 sm:p-5">
                <div className="flex items-center justify-between border-b border-[var(--line)] pb-2 text-xs">
                  <span className="mono ice">catalog · Northline Supply</span>
                  <span className="mint">REC</span>
                </div>
                <div className="mt-4 grid gap-2 sm:grid-cols-3">
                  <div className="border border-[var(--line)] bg-[var(--paper)] p-3 text-sm">Aurora desk lamp</div>
                  <div className="border border-[var(--line)] bg-[var(--paper)] p-3 text-sm">Oak tray</div>
                  <div className="border border-[var(--line)] bg-[var(--paper)] p-3 text-sm">Linen shade</div>
                </div>
                <p className="mt-4 text-sm">click add-aurora-lamp → navigation /checkout → submit Pay now</p>
              </div>
              <div className="border-t border-[var(--line)] p-4 lg:border-l lg:border-t-0 lg:p-5">
                <p className="text-[10px] uppercase tracking-[0.16em] muted">Session timeline</p>
                <ol className="mt-3 space-y-2 text-sm">
                  <li className="flex justify-between border-b border-[var(--line)] pb-2"><span>click add-aurora-lamp</span><span className="mono muted">12:00:01</span></li>
                  <li className="flex justify-between border-b border-[var(--line)] pb-2"><span>navigation /checkout</span><span className="mono muted">12:00:04</span></li>
                  <li className="flex justify-between"><span>submit Pay now</span><span className="mono muted">12:00:07</span></li>
                </ol>
                <div className="mt-5 flex flex-wrap gap-1.5 text-xs">
                  <span className="btn px-2 py-1">Pause</span>
                  <span className="btn-primary px-2 py-1 text-white">Mark bug</span>
                  <span className="btn px-2 py-1">Stop</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="page-shell py-16">
          <div className="mb-5">
            <p className="text-sm ice">02 · Understand</p>
            <h2 className="mt-1 max-w-3xl text-4xl">One failure separates into readable evidence.</h2>
          </div>
          <div className="liquid p-3 sm:p-5">
            <div className="solid mb-3 flex flex-wrap items-center justify-between gap-2 p-3">
              <p className="mono text-xs">Checkout failed 500</p>
              <p className="text-xs muted">Prism split · console, request, screenshot, environment</p>
            </div>
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
              <div className="glass-thick min-h-[160px] p-4">
                <p className="text-[10px] uppercase tracking-[0.16em] muted">Console</p>
                <p className="mono mt-4 text-sm text-[var(--danger)]">error Checkout failed 500</p>
              </div>
              <div className="solid min-h-[160px] p-4">
                <p className="text-[10px] uppercase tracking-[0.16em] muted">Request</p>
                <p className="mono mt-4 text-sm">POST /api/checkout</p>
                <p className="mono text-sm">status 500 · 8ms</p>
              </div>
              <div className="solid min-h-[160px] p-4">
                <p className="text-[10px] uppercase tracking-[0.16em] muted">Screenshot</p>
                <div className="mt-4 border border-[var(--line)] bg-[var(--paper)] p-3 text-xs">Checkout failed (500) visible after Pay now</div>
              </div>
              <div className="glass-thick min-h-[160px] p-4">
                <p className="text-[10px] uppercase tracking-[0.16em] muted">Environment</p>
                <p className="mono mt-4 text-sm">Chrome · 1280×800</p>
                <p className="mono text-sm muted">Linux</p>
              </div>
            </div>
          </div>
        </section>

        <section className="border-y border-[var(--line)] py-16">
          <div className="page-shell grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
            <div className="liquid p-4 sm:p-5">
              <p className="text-sm ice">03 · Reproduce</p>
              <h2 className="mt-2 text-4xl">Walk the same path.</h2>
              <ol className="mt-6 space-y-3 text-sm">
                <li className="border-b border-[var(--line)] pb-2">1. Open catalog</li>
                <li className="border-b border-[var(--line)] pb-2">2. Add Aurora desk lamp</li>
                <li className="border-b border-[var(--line)] pb-2">3. Open checkout</li>
                <li>4. Submit Pay now</li>
              </ol>
              <p className="mono mt-6 text-xs ice">http://127.0.0.1:4173/checkout</p>
            </div>
            <div className="grid gap-3">
              <div className="solid p-5">
                <p className="text-[10px] uppercase tracking-[0.16em] muted">Expected</p>
                <p className="mt-3 text-lg">POST /api/checkout returns 200</p>
                <p className="mt-2 text-sm muted">Order confirmation is shown.</p>
              </div>
              <div className="glass-thick p-5">
                <p className="text-[10px] uppercase tracking-[0.16em] muted">Actual</p>
                <p className="mt-3 text-lg text-[var(--danger)]">POST /api/checkout returns 500</p>
                <p className="mt-2 text-sm muted">Checkout failed (500) stays on the page.</p>
              </div>
            </div>
          </div>
        </section>

        <section className="page-shell py-16">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-sm ice">04 · Prove</p>
              <h2 className="mt-1 text-4xl">A verification run stores the result.</h2>
            </div>
            <p className="max-w-sm text-sm muted">Mint appears only after a verified pass. Arbitrary recordings are not replayed.</p>
          </div>
          <div className="liquid grid overflow-hidden lg:grid-cols-[220px_1fr_240px]">
            <div className="border-b border-[var(--line)] p-4 lg:border-b-0 lg:border-r">
              <p className="text-[10px] uppercase tracking-[0.16em] muted">Run</p>
              <p className="mt-3 text-sm">demo-checkout</p>
              <p className="mono mt-2 text-xs muted">127.0.0.1:4173</p>
            </div>
            <div className="solid m-3 p-4">
              <p className="text-[10px] uppercase tracking-[0.16em] muted">Evidence</p>
              <p className="mono mt-3 text-sm">expected checkout 200</p>
              <p className="mono mt-1 text-sm">actual 500</p>
              <p className="mono mt-1 text-sm">visible: Checkout failed (500)</p>
              <p className="mono mt-1 text-sm text-[var(--danger)]">console: Checkout failed 500</p>
            </div>
            <div className="border-t border-[var(--line)] p-4 lg:border-l lg:border-t-0">
              <p className="text-[10px] uppercase tracking-[0.16em] muted">Result</p>
              <p className="mt-3 text-2xl">Failed</p>
              <p className="mt-2 text-sm muted">The demo bug is still present.</p>
            </div>
          </div>
        </section>

        <section className="border-y border-[var(--line)] py-16">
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
