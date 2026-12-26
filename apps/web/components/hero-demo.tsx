"use client";

import { useState } from "react";
import Link from "next/link";

type Stage = "catalog" | "cart" | "failed";

export function HeroDemo() {
  const [stage, setStage] = useState<Stage>("catalog");
  const [added, setAdded] = useState(false);
  const steps = stage === "failed" ? 4 : stage === "cart" ? 3 : added ? 2 : 1;

  return (
    <div className="hero-stage" aria-label="Interactive checkout failure preview">
      <div className="hero-stage-top"><span className="mono">INTERACTIVE PREVIEW</span><span className="hero-rec"><i /> CAPTURING TAB</span></div>
      <div className="hero-stage-grid">
        <div className="mock-browser">
          <div className="browser-chrome"><span className="traffic"><i /><i /><i /></span><span className="browser-address mono">northline.supply / {stage === "catalog" ? "catalog" : "checkout"}</span><span className="browser-lock">⌁</span></div>
          <div className="shop-content">
            <div className="shop-nav"><strong>NORTHLINE <span>SUPPLY</span></strong><span>Objects for the everyday.</span><button type="button" onClick={() => setStage("cart")}>Bag {added ? "· 1" : "· 0"}</button></div>
            {stage === "catalog" ? (
              <div className="shop-product"><div className="lamp-art" aria-hidden="true"><div className="lamp-shade" /><div className="lamp-stem" /><div className="lamp-base" /></div><div className="shop-product-copy"><span className="shop-kicker">DESK OBJECTS / 01</span><h3>Aurora desk lamp</h3><p>Soft light for the spaces where ideas take shape.</p><strong>$48.00</strong><button type="button" onClick={() => { setAdded(true); setStage("cart"); }}>Add to bag <span>↗</span></button></div></div>
            ) : (
              <div className="shop-checkout"><span className="shop-kicker">SECURE CHECKOUT</span><h3>Complete your order.</h3><div className="shop-order"><span>Aurora desk lamp <small>Qty 1</small></span><strong>$48.00</strong></div><div className="shop-order total"><span>Total</span><strong>$48.00</strong></div><button type="button" onClick={() => setStage("failed")}>Pay now <span>→</span></button>{stage === "failed" && <p className="shop-failure" role="status">Checkout failed (500). Please try again.</p>}</div>
            )}
          </div>
        </div>
        <div className="hero-evidence">
          <div className="hero-evidence-heading"><span className="eyebrow">Live evidence preview</span><span className="mono">{String(steps).padStart(2, "0")} EVENTS</span></div>
          <div className="hero-signal"><span className="signal-glyph">⌖</span><div><small>INTERACTION</small><p>{stage === "catalog" ? "Open catalog" : stage === "cart" ? "Open checkout" : "Submit Pay now"}</p></div><span className="mono signal-time">00:0{steps}</span></div>
          {stage === "failed" ? <><div className="hero-signal failed"><span className="signal-glyph">!</span><div><small>NETWORK · 500</small><p className="mono">POST /api/checkout</p></div></div><div className="hero-signal failed"><span className="signal-glyph">›</span><div><small>CONSOLE ERROR</small><p className="mono">Checkout failed 500</p></div></div></> : <p className="hero-evidence-hint">Try the checkout to see how a failed request becomes a report.</p>}
          <div className="hero-report"><span className="eyebrow">STRUCTURED REPORT</span><h3>Checkout returns 500</h3><div><span>Expected</span><strong>Order placed · 200</strong></div><div><span>Actual</span><strong className={stage === "failed" ? "danger" : ""}>{stage === "failed" ? "Checkout failed · 500" : "Waiting for failure"}</strong></div><Link href="/demo">Explore sample report <span>↗</span></Link></div>
        </div>
      </div>
      <div className="hero-stage-foot"><span>01 / CAPTURE</span><span>02 / UNDERSTAND</span><span>03 / REPRODUCE</span><span>04 / VERIFY</span></div>
    </div>
  );
}
