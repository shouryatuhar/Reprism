import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/site-header";
import { HeroDemo } from "@/components/hero-demo";
import { InteractiveDemo } from "@/components/interactive-demo";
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
        <section className="page-shell grid items-center gap-12 py-16 lg:grid-cols-[1.05fr_0.95fr]">
          <div>
            <p className="text-sm accent">A prism for browser failures</p>
            <h1 className="mt-4 text-5xl leading-[0.95] md:text-7xl">{TAGLINE}</h1>
            <p className="mt-5 max-w-xl text-lg muted">{SUPPORTING_LINE}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/signup" className="rounded-full bg-[var(--violet)] px-5 py-2.5 text-white">Start recording</Link>
              <Link href="/demo" className="glass rounded-full px-5 py-2.5">Open seeded demo</Link>
            </div>
          </div>
          <HeroDemo />
        </section>

        <div className="page-shell prism-rule" />

        <section className="page-shell grid items-center gap-10 py-16 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <p className="text-sm ice">01 · Capture the failure</p>
            <h2 className="mt-3 text-4xl">Record the tab while the bug is still happening.</h2>
            <p className="mt-4 muted">Start an explicit session. Reprism keeps clicks, navigation, submits, and timestamps. Typed values stay out.</p>
          </div>
          <div className="glass-thick rounded-[28px] p-5">
            <p className="mono text-xs ice">session · checkout</p>
            <ol className="mt-4 space-y-3 text-sm">
              <li className="solid rounded-xl px-3 py-2">1. click [data-testid=add-aurora-lamp]</li>
              <li className="solid rounded-xl px-3 py-2">2. navigation /checkout</li>
              <li className="solid rounded-xl px-3 py-2">3. submit Pay now</li>
            </ol>
          </div>
        </section>

        <section className="page-shell grid items-center gap-10 py-16 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="solid rounded-[28px] p-5 lg:order-1">
            <p className="text-xs muted">Separated evidence</p>
            <p className="mono mt-3 text-sm">console  Checkout failed 500</p>
            <p className="mono mt-2 text-sm">POST /api/checkout → 500</p>
            <p className="mono mt-2 text-sm">viewport 1280×800 · Chrome</p>
          </div>
          <div className="lg:order-2">
            <p className="text-sm ice">02 · Understand the evidence</p>
            <h2 className="mt-3 text-4xl">The failure splits into the facts a report needs.</h2>
            <p className="mt-4 muted">Console errors, failed requests, screenshots, and browser metadata sit beside expected and actual behavior.</p>
          </div>
        </section>

        <section className="page-shell grid items-center gap-10 py-16 lg:grid-cols-2">
          <div>
            <p className="text-sm ice">03 · Reproduce the bug</p>
            <h2 className="mt-3 text-4xl">Follow the same path the reporter took.</h2>
            <p className="mt-4 muted">The timeline, URL, and environment stay attached so the next person can walk the failure without reconstructing it from chat.</p>
          </div>
          <div className="glass rounded-[28px] p-5">
            <p className="mono text-xs">http://127.0.0.1:4173/checkout</p>
            <p className="mt-3 text-sm">Expected: POST /api/checkout returns 200</p>
            <p className="mt-1 text-sm">Actual: POST /api/checkout returns 500</p>
          </div>
        </section>

        <section className="page-shell grid items-center gap-10 py-16 lg:grid-cols-[0.85fr_1.15fr]">
          <div>
            <p className="text-sm ice">04 · Prove the fix</p>
            <h2 className="mt-3 text-4xl">Verification stores a real pass or fail.</h2>
            <p className="mt-4 muted">The supported demo scenario checks checkout status, visible state, and whether the console error remains. Mint is reserved for verified.</p>
          </div>
          <div className="solid rounded-[28px] p-5">
            <p className="text-sm mint">Verified states only</p>
            <p className="mono mt-3 text-sm">expected 200 · actual 500 · Failed</p>
            <p className="mt-2 text-sm muted">Arbitrary recordings are not replayed.</p>
          </div>
        </section>

        <section className="page-shell py-16">
          <p className="text-sm ice">Interactive seeded report</p>
          <h2 className="mt-3 text-4xl">Inspect the evidence without an account.</h2>
          <div className="mt-8">
            <InteractiveDemo />
          </div>
        </section>

        <section className="page-shell py-12">
          <h2 className="text-3xl">FAQ</h2>
          <div className="mt-6 divide-y divide-[var(--line)]">
            {faqs.map(([q, a]) => (
              <div key={q} className="py-4">
                <h3 className="text-lg">{q}</h3>
                <p className="mt-2 text-sm muted">{a}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="page-shell pb-8">
          <div className="glass-thick flex flex-col gap-4 rounded-[28px] p-8 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="text-3xl">Capture the next bug with the evidence attached</h2>
              <p className="mt-2 muted">Create a project, install the extension, record the session.</p>
            </div>
            <Link href="/signup" className="rounded-full bg-[var(--violet)] px-5 py-2.5 text-white">Create an account</Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
