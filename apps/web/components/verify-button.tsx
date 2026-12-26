"use client";

import { useState } from "react";
import type { VerificationResult } from "@reprism/shared";
import { Button } from "./ui";

export function VerifyButton({ reportId, supported }: { reportId: string; supported: boolean }) {
  const [result, setResult] = useState<VerificationResult | null>(null);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function run() {
    setPending(true);
    setError("");
    setResult(null);
    try {
      const res = await fetch(`/api/reports/${reportId}/verify`, { method: "POST" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not run verification.");
      setResult(data);
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Could not run verification.");
    } finally {
      setPending(false);
    }
  }

  return (
    <>
      <Button className="mt-4" disabled={pending} onClick={run}>
        {pending ? "Running…" : supported ? "Run checkout verification" : "Record as unsupported"}
      </Button>
      {error ? <p role="alert" className="mt-3 text-sm text-[var(--danger)]">{error}</p> : null}
      {result ? (
        <div className="mt-4 space-y-2" aria-live="polite">
          <h2 className="font-medium capitalize">{result.status}</h2>
          <p className="text-sm url-wrap">{result.summary}</p>
          {result.checks.map((check) => (
            <p key={check.name} className="text-sm url-wrap">
              {check.passed ? "Passed" : "Failed"} · {check.name}
              {check.expected && check.actual !== undefined ? ` (expected ${check.expected}, received ${check.actual})` : ""}
              {check.detail ? ` · ${check.detail}` : ""}
            </p>
          ))}
        </div>
      ) : null}
    </>
  );
}
