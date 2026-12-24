"use client";

import { useEffect, useState } from "react";

const frames = [
  { key: "fail", label: "Broken checkout" },
  { key: "record", label: "Recording" },
  { key: "split", label: "Evidence separates" },
] as const;

export function HeroDemo() {
  const [frame, setFrame] = useState(0);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    const timer = window.setInterval(() => setFrame((value) => (value + 1) % frames.length), 2800);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div className="relative min-h-[280px] lg:min-h-[420px]">
      <div className="absolute inset-x-8 top-8 hidden h-40 rounded-full bg-[var(--violet)]/20 blur-3xl lg:block" />
      <div className="relative grid gap-3 lg:block lg:[perspective:1200px]">
        <div className="glass-thick rounded-[22px] p-4 hover-lift lg:absolute lg:left-0 lg:top-6 lg:w-[78%] lg:rotate-[-4deg]">
          <p className="mono text-[11px] ice">127.0.0.1:4173/checkout</p>
          <h3 className="mt-2 text-lg">Northline checkout</h3>
          <div className="solid mt-3 rounded-xl p-3 text-sm">
            <p>Aurora desk lamp · 1</p>
            <button className="mt-3 rounded-lg bg-[var(--violet)] px-3 py-1.5 text-white" type="button">Pay now</button>
            <p className="mt-3 text-[var(--danger)]">Checkout failed (500)</p>
          </div>
        </div>

        <div className="glass rounded-[20px] p-3 lg:absolute lg:right-0 lg:top-0 lg:w-[46%] lg:rotate-[5deg]">
          <p className="text-xs muted">Reprism recording</p>
          <p className="mt-1 text-sm mint">REC · selected tab</p>
          <div className="mt-3 flex flex-wrap gap-2 text-xs">
            <span className="rounded-full border border-[var(--line)] px-2 py-1">Pause</span>
            <span className="rounded-full bg-[var(--violet)] px-2 py-1 text-white">Mark bug</span>
            <span className="rounded-full border border-[var(--line)] px-2 py-1">Stop</span>
          </div>
        </div>

        <div className="solid rounded-[20px] p-4 lg:absolute lg:bottom-0 lg:left-[12%] lg:w-[76%]">
          <p className="text-xs muted">Assembled report</p>
          <h3 className="mt-1 text-xl">Checkout returns 500</h3>
          <div className="mt-3 grid gap-2 text-xs sm:grid-cols-3">
            <div className="rounded-lg border border-[var(--line)] p-2">
              <p className="muted">Action</p>
              <p className="mono mt-1">click Pay now</p>
            </div>
            <div className="rounded-lg border border-[var(--line)] p-2">
              <p className="muted">Network</p>
              <p className="mono mt-1">POST /api/checkout → 500</p>
            </div>
            <div className="rounded-lg border border-[var(--line)] p-2">
              <p className="muted">Console</p>
              <p className="mono mt-1">Checkout failed 500</p>
            </div>
          </div>
          <p className="mt-3 text-xs muted">{frames[frame].label}</p>
        </div>
      </div>
    </div>
  );
}
