"use client";

import { useState } from "react";

const tabs = [
  { id: "actions", label: "Actions", body: ["Open catalog", "Add Aurora desk lamp", "Open checkout", "Submit Pay now"] },
  { id: "console", label: "Console", body: ["error  Checkout failed 500"] },
  { id: "network", label: "Network", body: ["POST /api/checkout → 500"] },
  { id: "shots", label: "Screenshots", body: ["Checkout page after Pay now, status: Checkout failed (500)"] },
  { id: "verify", label: "Verification", body: ["Expected checkout 200", "Actual 500", "Failed"] },
] as const;

export function InteractiveDemo() {
  const [active, setActive] = useState<(typeof tabs)[number]["id"]>("actions");
  const current = tabs.find((tab) => tab.id === active) || tabs[0];

  return (
    <div className="solid">
      <div className="flex flex-wrap border-b border-[var(--line)]">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActive(tab.id)}
            className={`px-4 py-3 text-sm ${active === tab.id ? "border-b-2 border-[var(--violet)]" : "muted"}`}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <div className="p-6">
        <p className="text-xs muted">Seeded report · no account required</p>
        <h3 className="mt-2 text-2xl">Checkout returns 500</h3>
        <ul className="mt-4 space-y-2">
          {current.body.map((line) => (
            <li key={line} className="mono text-sm">{line}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}
