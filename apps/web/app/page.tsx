import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/site-header";
import { HeroDemo } from "@/components/hero-demo";
import { InteractiveDemo } from "@/components/interactive-demo";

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
      <main className="marketing">
        <section className="page-shell editorial-hero">
          <div className="hero-intro"><div><p className="eyebrow accent">BROWSER BUGS, MADE LEGIBLE</p><h1>From broken<br /><em>to understood.</em></h1></div><div className="hero-intro-side"><p>Capture the failure. Follow the evidence. Hand off a report anyone can reproduce.</p><div className="hero-ctas"><Link href="/signup" className="btn-primary">Start recording <span>↗</span></Link><Link href="#experience" className="btn">See how it works <span>↓</span></Link></div></div></div>
          <HeroDemo />
          <p className="hero-note mono">A checkout failure, shown through the same evidence types Reprism records.</p>
        </section>

        <section id="experience" className="story-section story-capture">
          <div className="page-shell story-grid">
            <div className="story-copy"><p className="eyebrow ice">01 / CAPTURE THE FAILURE</p><h2>Stay with the moment things break.</h2><p>Start a recording on the selected tab. Reprism follows clicks, navigation, form submits, console errors, failed requests, and screenshots without collecting typed values.</p><Link href="/signup">Get the extension workflow <span>↗</span></Link></div>
            <div className="capture-diagram"><div className="capture-top mono"><span>● &nbsp; RECORDING</span><span>SELECTED TAB</span></div><ol><li><span>01</span><strong>Open catalog</strong><small>navigation</small></li><li><span>02</span><strong>Add Aurora desk lamp</strong><small>click</small></li><li><span>03</span><strong>Open checkout</strong><small>navigation</small></li><li className="capture-failure"><span>04</span><strong>Submit Pay now</strong><small>500</small></li></ol><div className="capture-bottom mono">CONSOLE ERROR <span>Checkout failed 500</span></div></div>
          </div>
        </section>

        <section className="story-section story-understand"><div className="page-shell"><div className="story-heading"><p className="eyebrow ice">02 / UNDERSTAND THE EVIDENCE</p><h2>One failure.<br />Every signal in focus.</h2><p>The report puts what happened, what the browser saw, and what the customer expected into one readable record.</p></div><div className="evidence-spread"><div><span className="eyebrow">CONSOLE</span><p className="mono danger">error · Checkout failed 500</p></div><div><span className="eyebrow">REQUEST</span><p className="mono">POST /api/checkout <strong className="danger">500</strong></p></div><div><span className="eyebrow">CONTEXT</span><p className="mono">Chrome · 1280 × 800</p></div></div></div></section>

        <section className="story-section story-reproduce"><div className="page-shell story-grid"><div className="story-copy"><p className="eyebrow ice">03 / REPRODUCE THE BUG</p><h2>A path another person can follow.</h2><p>Every report carries an ordered interaction timeline alongside the expected result and the actual failure.</p></div><div className="reproduce-block"><div className="mono eyebrow">REPRODUCTION / CHECKOUT</div><ol><li>Open the catalog <span>01</span></li><li>Add Aurora desk lamp <span>02</span></li><li>Open checkout <span>03</span></li><li>Submit Pay now <span>04</span></li></ol><div className="reproduce-result"><span>EXPECTED <strong>Order placed · 200</strong></span><span>ACTUAL <strong className="danger">Checkout failed · 500</strong></span></div></div></div></section>

        <section className="story-section story-verify"><div className="page-shell story-grid"><div className="verify-visual"><div className="eyebrow">VERIFICATION RUN / DEMO CHECKOUT</div><div className="verify-track"><span>CAPTURED</span><span>REPLAYED</span><span>CHECKED</span></div><div className="verify-result"><span className="verify-dot" /><div><small>RESULT STORED</small><strong>Know when the fix holds.</strong></div></div><p className="mono muted">The local demo checkout scenario supports automated verification.</p></div><div className="story-copy"><p className="eyebrow ice">04 / VERIFY THE FIX</p><h2>Close the loop with proof.</h2><p>Run the supported checkout verification and keep its result attached to the report. A passing run marks the issue as verified.</p><Link href="/demo">Inspect the sample report <span>↗</span></Link></div></div></section>

        <section className="page-shell demo-section"><div><p className="eyebrow ice">TRY THE EVIDENCE VIEW</p><h2>Explore a report before you record.</h2><p className="muted">Switch between actions, console, network, screenshots, and verification.</p></div><InteractiveDemo /></section>

        <section className="page-shell faq-section"><h2>Questions, answered.</h2><dl>{faqs.map(([q, a]) => <div key={q}><dt>{q}</dt><dd>{a}</dd></div>)}</dl></section>
      </main>
      <SiteFooter />
    </>
  );
}
