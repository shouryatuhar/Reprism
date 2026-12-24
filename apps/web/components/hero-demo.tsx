"use client";

export function HeroDemo() {
  return (
    <div className="liquid relative z-10 mt-3 overflow-hidden p-2 sm:mt-10 sm:p-5 md:p-7">
      <div className="pointer-events-none absolute inset-y-8 left-[58%] hidden w-px bg-gradient-to-b from-transparent via-[var(--violet)] to-transparent opacity-50 lg:block" />
      <div className="grid gap-3 lg:grid-cols-[1.2fr_0.8fr] lg:gap-4">
        <div className="solid relative p-3 sm:p-5">
          <div className="flex items-center gap-2 border-b border-[var(--line)] pb-2">
            <span className="h-2 w-2 rounded-full bg-[var(--danger)]" />
            <span className="h-2 w-2 rounded-full bg-[var(--ice)]" />
            <span className="h-2 w-2 rounded-full bg-[var(--mint)]" />
            <p className="mono ml-2 truncate text-[11px] ice">http://127.0.0.1:4173/checkout</p>
          </div>
          <div className="mt-2 flex items-end justify-between gap-3">
            <h3 className="text-xl sm:text-3xl">Checkout</h3>
            <p className="text-xs muted">Northline Supply</p>
          </div>
          <div className="mt-2 grid grid-cols-2 gap-2">
            <div className="border border-[var(--line)] bg-[var(--paper)] p-2 text-sm">Aurora desk lamp · 1</div>
            <div className="border border-[var(--line)] bg-[var(--paper)] p-2 text-sm">Total · $48</div>
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <span className="btn-primary px-3 py-1.5 text-sm text-white">Pay now</span>
            <span className="text-sm text-[var(--danger)]">Checkout failed (500)</span>
          </div>
          <div className="mt-2 grid gap-2 border-t border-[var(--line)] pt-2 sm:grid-cols-2">
            <div>
              <p className="text-[10px] uppercase tracking-[0.16em] muted">Console</p>
              <p className="mono mt-1 text-xs text-[var(--danger)] sm:text-sm">error  Checkout failed 500</p>
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-[0.16em] muted">Network</p>
              <p className="mono mt-1 text-xs sm:text-sm">POST /api/checkout → 500 · 8ms</p>
            </div>
          </div>
        </div>

        <div className="grid gap-3">
          <div className="glass-thick p-3 sm:p-4">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[10px] uppercase tracking-[0.16em] muted">Recording</p>
              <p className="text-xs mint">REC · selected tab</p>
            </div>
            <div className="mt-2 flex flex-nowrap gap-1 overflow-x-auto text-[11px] sm:text-xs">
              <span className="btn shrink-0 px-2 py-1">Pause</span>
              <span className="btn-primary shrink-0 px-2 py-1 text-white">Mark bug</span>
              <span className="btn shrink-0 px-2 py-1">Screenshot</span>
              <span className="btn shrink-0 px-2 py-1">Stop</span>
            </div>
          </div>
          <div className="solid p-3 sm:p-4">
            <p className="text-[10px] uppercase tracking-[0.16em] muted">Report assembling</p>
            <h3 className="mt-1 text-lg sm:text-2xl">Checkout returns 500</h3>
            <div className="mt-1 space-y-0.5 text-xs sm:text-sm">
              <p className="mono">1. click Pay now</p>
              <p className="mono">2. POST /api/checkout → 500</p>
              <p className="mono">3. console error captured</p>
            </div>
            <p className="mt-2 text-xs muted">Expected 200 · Actual 500</p>
          </div>
        </div>
      </div>
    </div>
  );
}
