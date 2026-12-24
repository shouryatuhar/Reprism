"use client";

import { useState } from "react";

const tabs = [
  {
    id: "actions",
    label: "Actions",
    body: ["Open catalog", "Add Aurora desk lamp", "Open checkout", "Submit Pay now"],
  },
  {
    id: "console",
    label: "Console",
    body: ["error  Checkout failed 500"],
  },
  {
    id: "network",
    label: "Network",
    body: ["POST /api/checkout → 500"],
  },
  {
    id: "shots",
    label: "Screenshots",
    body: ["Checkout page after Pay now, status: Checkout failed (500)"],
  },
  {
    id: "verify",
    label: "Verification",
    body: ["Expected checkout 200", "Actual 500", "Failed"],
  },
] as const;

export function InteractiveDemo() {
  const [active, setActive] = useState<(typeof tabs)[number]["id"]>("actions");
  const current = tabs.find((tab) => tab.id === active) || tabs[0];

  return (
    <div className="grid gap-6 lg:grid-cols-[220px_1fr]">
      <div className="flex flex-wrap gap-2 lg:flex-col">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActive(tab.id)}
            className={`rounded-full px-3 py-2 text-left text-sm ${
              active === tab.id ? "bg-[var(--violet)] text-white" : "glass"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <div className="solid rounded-[24px] p-5">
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
