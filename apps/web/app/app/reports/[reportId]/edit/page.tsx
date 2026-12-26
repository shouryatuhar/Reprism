"use client";

import { useParams, useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { Button, Card, Input, Textarea } from "@/components/ui";
import { REPORT_STATUSES, SEVERITIES } from "@reprism/shared";
import type { Row } from "@/lib/supabase/database";

export default function EditReportPage() {
  const { reportId } = useParams<{ reportId: string }>();
  const router = useRouter();
  const [report, setReport] = useState<Row<"reports"> | null>(null);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  useEffect(() => {
    const abort = new AbortController();
    fetch(`/api/reports/${reportId}`, { signal: abort.signal })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Could not load the report.");
        setReport(data.report);
      })
      .catch((failure: Error) => { if (!abort.signal.aborted) setError(failure.message); });
    return () => abort.abort();
  }, [reportId]);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setPending(true);
    setError("");
    try {
      const res = await fetch(`/api/reports/${reportId}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(Object.fromEntries(form)),
      });
      if (!res.ok) throw new Error((await res.json()).error || "Could not save the report.");
      router.push(`/app/reports/${reportId}`);
      router.refresh();
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Could not save the report.");
    } finally {
      setPending(false);
    }
  }

  if (!report) return <p className="muted" role={error ? "alert" : "status"}>{error || "Loading report…"}</p>;

  return (
    <Card className="max-w-2xl">
      <h1 className="text-2xl font-semibold">Edit report</h1>
      <form className="mt-6 space-y-3" onSubmit={onSubmit}>
        <label className="block text-sm">Title<Input name="title" maxLength={160} defaultValue={report.title} required /></label>
        <label className="block text-sm">Description<Textarea maxLength={8000} name="description" defaultValue={report.description} rows={4} /></label>
        <label className="block text-sm">Expected<Textarea maxLength={8000} name="expected" defaultValue={report.expected} rows={3} /></label>
        <label className="block text-sm">Actual<Textarea maxLength={8000} name="actual" defaultValue={report.actual} rows={3} /></label>
        <label className="block text-sm">
          Severity
          <select name="severity" defaultValue={report.severity} className="mt-1 w-full rounded-lg border border-[var(--line)] bg-transparent px-3 py-2">
            {SEVERITIES.map((value) => <option key={value}>{value}</option>)}
          </select>
        </label>
        <label className="block text-sm">
          Status
          <select name="status" defaultValue={report.status} className="mt-1 w-full rounded-lg border border-[var(--line)] bg-transparent px-3 py-2">
            {REPORT_STATUSES.map((value) => <option key={value}>{value}</option>)}
          </select>
        </label>
        {error ? <p className="text-sm text-[var(--danger)]">{error}</p> : null}
        <Button type="submit" disabled={pending}>{pending ? "Saving…" : "Save report"}</Button>
      </form>
    </Card>
  );
}
