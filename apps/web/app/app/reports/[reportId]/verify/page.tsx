"use client";

import { useParams } from "next/navigation";
import { useState } from "react";
import { Button, Card } from "@/components/ui";

export default function VerifyPage() {
  const { reportId } = useParams<{ reportId: string }>();
  const [result, setResult] = useState<any>(null);
  const [pending, setPending] = useState(false);

  async function run() {
    setPending(true);
    const res = await fetch(`/api/reports/${reportId}/verify`, { method: "POST" });
    setResult(await res.json());
    setPending(false);
  }

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Verification</h1>
      <Card>
        <p className="text-sm muted">
          Automated runs open only the authorized local demo at http://127.0.0.1:4173.
          Arbitrary recordings are not replayed. Manual scenarios stay unsupported.
          No user JavaScript is executed. Results are stored with real evidence.
        </p>
        <Button className="mt-4" onClick={run} disabled={pending}>
          {pending ? "Running…" : "Run supported scenario"}
        </Button>
      </Card>
      {result ? (
        <Card>
          <h2 className="font-medium">{result.status || result.error}</h2>
          <p className="mt-2 text-sm">{result.summary}</p>
          <pre className="mt-3 overflow-auto text-xs">{JSON.stringify(result, null, 2)}</pre>
        </Card>
      ) : null}
    </div>
  );
}
