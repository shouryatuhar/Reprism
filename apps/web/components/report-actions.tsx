"use client";

import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";
import { Button, Input } from "./ui";
import { githubIssueUrl, reportToJson, reportToMarkdown, type ExportableReport } from "@reprism/shared";

export function ReportActions({ reportId, exportReport, githubRepository }: {
  reportId: string;
  exportReport: ExportableReport;
  githubRepository: string;
}) {
  const router = useRouter();
  const [share, setShare] = useState<{ url: string; expiresAt: string | null } | null>(null);
  const [expiration, setExpiration] = useState("");
  const [repo, setRepo] = useState(githubRepository);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function mutate(method: "POST" | "DELETE", resource: "" | "/share", payload?: object) {
    setBusy(true);
    setMessage("");
    try {
      const res = await fetch(`/api/reports/${reportId}${resource}`, {
        method,
        ...(payload ? { headers: { "content-type": "application/json" }, body: JSON.stringify(payload) } : {}),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not complete this action.");
      if (method === "POST") {
        setShare(data);
        setMessage("Share link created. Copy it before leaving this page.");
      } else if (resource === "/share") {
        setShare(null);
        setMessage("All share links revoked.");
      } else {
        router.push(`/app/projects/${data.projectId}`);
        router.refresh();
      }
    } catch (failure) {
      setMessage(failure instanceof Error ? failure.message : "Could not complete this action.");
    } finally {
      setBusy(false);
    }
  }

  async function copy(text: string, success: string) {
    try {
      await navigator.clipboard.writeText(text);
      setMessage(success);
    } catch {
      setMessage("Could not access the clipboard. You can select the link or download the Markdown.");
    }
  }

  function download(content: string, extension: string, mime: string) {
    const url = URL.createObjectURL(new Blob([content], { type: mime }));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `reprism-${reportId}.${extension}`;
    anchor.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function openGitHub(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const repository = repo.trim().replace(/\/$/, "");
    if (!/^https:\/\/github\.com\/[a-z\d][a-z\d-]*\/[a-z\d_.-]+$/i.test(repository)) {
      setMessage("Enter a repository URL such as https://github.com/owner/repo.");
      return;
    }
    const url = githubIssueUrl(repository, exportReport);
    if (url.length > 8000) {
      download(reportToMarkdown(exportReport), "md", "text/markdown");
      window.open(`${repository}/issues/new`, "_blank", "noopener,noreferrer");
      setMessage("Report downloaded as Markdown. Paste it into the GitHub issue draft.");
    } else {
      window.open(url, "_blank", "noopener,noreferrer");
      setMessage("GitHub opened with an issue draft.");
    }
  }

  return (
    <section className="report-actions space-y-3" aria-label="Sharing and exports">
      <div className="grid gap-2">
        <label className="grid gap-1 text-sm">Link expiration
          <select value={expiration} onChange={(event) => setExpiration(event.target.value)} className="border border-[var(--line)] bg-[var(--solid)] p-2">
            <option value="">Never</option>
            <option value="1">1 day</option>
            <option value="7">7 days</option>
            <option value="30">30 days</option>
          </select>
        </label>
        <Button disabled={busy} onClick={() => mutate("POST", "/share", { expiresInDays: Number(expiration) || null })}>Create share link</Button>
        <Button variant="ghost" disabled={busy} onClick={() => {
          if (window.confirm("Revoke all share links for this report?")) void mutate("DELETE", "/share");
        }}>Revoke all links</Button>
      </div>
      {share ? (
        <div className="flex flex-wrap items-end gap-2">
          <label className="min-w-0 flex-1 text-sm">Share link<Input value={share.url} readOnly onFocus={(event) => event.target.select()} /></label>
          <Button variant="ghost" onClick={() => copy(share.url, "Share link copied.")}>Copy link</Button>
          {share.expiresAt ? <p className="w-full text-xs muted">Expires {new Date(share.expiresAt).toLocaleString()}</p> : null}
        </div>
      ) : null}
      <details className="action-group"><summary>Export and hand off</summary>
        <div className="grid gap-2 pt-3">
          <Button variant="ghost" onClick={() => copy(reportToMarkdown(exportReport), "Markdown copied.")}>Copy Markdown</Button>
          <Button variant="ghost" onClick={() => download(reportToMarkdown(exportReport), "md", "text/markdown")}>Download Markdown</Button>
          <Button variant="ghost" onClick={() => download(reportToJson(exportReport), "json", "application/json")}>Download JSON</Button>
        </div>
        <form className="grid gap-2 pt-3" onSubmit={openGitHub}>
          <label className="text-sm">GitHub repository<Input type="url" value={repo} onChange={(event) => setRepo(event.target.value)} required placeholder="https://github.com/owner/repo" /></label>
          <Button type="submit" variant="ghost">Open GitHub issue draft</Button>
        </form>
      </details>
      <details className="action-group"><summary>Danger zone</summary>
        <Button variant="danger" disabled={busy} onClick={() => {
          if (window.confirm("Delete this report, screenshots and share links?")) void mutate("DELETE", "");
        }}>Delete report</Button>
      </details>
      {message ? <p className="text-sm muted" role="status">{message}</p> : null}
    </section>
  );
}
