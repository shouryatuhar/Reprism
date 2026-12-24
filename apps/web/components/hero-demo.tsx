"use client";

export function HeroDemo() {
  return (
    <div className="relative mt-10 min-h-[520px] overflow-hidden border border-[var(--line)] bg-[var(--paper)] p-4 md:min-h-[620px] md:p-8">
      <div className="pointer-events-none absolute inset-y-0 left-1/2 w-px bg-gradient-to-b from-transparent via-[var(--violet)] to-transparent opacity-40" />
      <div className="grid gap-4 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="solid relative min-h-[280px] p-4 md:p-6">
          <div className="flex flex-col gap-1 border-b border-[var(--line)] pb-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="mono break-all text-xs ice">http://127.0.0.1:4173/checkout</p>
            <p className="text-xs muted">Northline Supply</p>
          </div>
          <h3 className="mt-5 text-3xl">Checkout</h3>
          <div className="mt-5 grid gap-3 md:grid-cols-2">
            <div className="border border-[var(--line)] p-3 text-sm">Aurora desk lamp · 1</div>
            <div className="border border-[var(--line)] p-3 text-sm">Total · $48</div>
          </div>
          <div className="mt-5 flex items-center gap-3">
            <span className="btn-primary px-4 py-2 text-sm text-white">Pay now</span>
            <span className="text-sm text-[var(--danger)]">Checkout failed (500)</span>
          </div>
          <div className="mt-6 border-t border-[var(--line)] pt-4">
            <p className="text-xs uppercase tracking-[0.16em] muted">Console</p>
            <p className="mono mt-2 text-sm text-[var(--danger)]">error  Checkout failed 500</p>
            <p className="text-xs uppercase tracking-[0.16em] muted mt-4">Network</p>
            <p className="mono mt-2 text-sm">POST /api/checkout → 500 · 8ms</p>
          </div>
        </div>

        <div className="grid gap-4">
          <div className="glass-thick p-4">
            <p className="text-xs uppercase tracking-[0.16em] muted">Recording</p>
            <p className="mt-2 text-sm mint">REC · selected tab</p>
            <div className="mt-4 flex flex-wrap gap-2 text-xs">
              <span className="btn">Pause</span>
              <span className="btn-primary px-3 py-1.5 text-white">Mark bug</span>
              <span className="btn">Screenshot</span>
              <span className="btn">Stop</span>
            </div>
          </div>
          <div className="solid p-4">
            <p className="text-xs uppercase tracking-[0.16em] muted">Report assembling</p>
            <h3 className="mt-2 text-2xl">Checkout returns 500</h3>
            <div className="mt-4 space-y-2 text-sm">
              <p className="mono">1. click Pay now</p>
              <p className="mono">2. POST /api/checkout → 500</p>
              <p className="mono">3. console error captured</p>
            </div>
            <p className="mt-4 text-xs muted">Expected 200 · Actual 500</p>
          </div>
        </div>
      </div>
    </div>
  );
}
