"use client";

import { useParams, useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { Button, Card, Input, Textarea } from "@/components/ui";
import { REPORT_STATUSES, SEVERITIES } from "@reprism/shared";
import { createClient } from "@/lib/supabase/client";

export default function EditReportPage() {
  const { reportId } = useParams<{ reportId: string }>();
  const router = useRouter();
  const [report, setReport] = useState<any>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    createClient()
      .from("reports")
      .select("*")
      .eq("id", reportId)
      .maybeSingle()
      .then(({ data }) => setReport(data));
  }, [reportId]);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const res = await fetch(`/api/reports/${reportId}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        title: form.get("title"),
        description: form.get("description"),
        expected: form.get("expected"),
        actual: form.get("actual"),
        severity: form.get("severity"),
        status: form.get("status"),
      }),
    });
    if (!res.ok) {
      setError("Could not save the report.");
      return;
    }
    router.push(`/app/reports/${reportId}`);
  }

  if (!report) return <p className="muted">Loading report…</p>;

  return (
    <Card className="max-w-2xl">
      <h1 className="text-2xl font-semibold">Edit report</h1>
      <form className="mt-6 space-y-3" onSubmit={onSubmit}>
        <label className="block text-sm">Title<Input name="title" defaultValue={report.title} required /></label>
        <label className="block text-sm">Description<Textarea name="description" defaultValue={report.description} rows={4} /></label>
        <label className="block text-sm">Expected<Textarea name="expected" defaultValue={report.expected} rows={3} /></label>
        <label className="block text-sm">Actual<Textarea name="actual" defaultValue={report.actual} rows={3} /></label>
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
        <Button type="submit">Save</Button>
      </form>
    </Card>
  );
}
