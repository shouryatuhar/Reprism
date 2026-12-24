"use client";

import { useState } from "react";
import { Button } from "./ui";
import { githubIssueUrl, reportToJson, reportToMarkdown } from "@reprism/shared";
import { githubRepoUrl } from "@/lib/utils";

export function ReportActions({
  reportId,
  exportReport,
}: {
  reportId: string;
  exportReport: any;
}) {
  const [shareUrl, setShareUrl] = useState("");
  const [message, setMessage] = useState("");

  async function share() {
    const res = await fetch(`/api/reports/${reportId}/share`, { method: "POST" });
    const data = await res.json();
    if (!res.ok) {
      setMessage(data.error || "Could not create share link");
      return;
    }
    setShareUrl(data.url);
    await navigator.clipboard.writeText(data.url);
    setMessage("Share link copied.");
  }

  async function revoke() {
    if (!window.confirm("Revoke all share links for this report?")) return;
    const res = await fetch(`/api/reports/${reportId}/share`, { method: "DELETE" });
    setMessage(res.ok ? "Share links revoked." : "Could not revoke.");
    setShareUrl("");
  }

  function copyMarkdown() {
    navigator.clipboard.writeText(reportToMarkdown(exportReport));
    setMessage("Markdown copied.");
  }

  function downloadJson() {
    const blob = new Blob([reportToJson(exportReport)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${exportReport.title || "report"}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="flex flex-wrap gap-2">
      <Button variant="ghost" onClick={share}>Share</Button>
      <Button variant="ghost" onClick={revoke}>Revoke share</Button>
      <Button variant="ghost" onClick={copyMarkdown}>Copy Markdown</Button>
      <Button variant="ghost" onClick={downloadJson}>Download JSON</Button>
      <a
        className="inline-flex items-center rounded-lg glass px-3.5 py-2 text-sm"
        href={githubIssueUrl(githubRepoUrl(), exportReport)}
        target="_blank"
        rel="noreferrer"
      >
        Open GitHub issue draft
      </a>
      {shareUrl ? <p className="w-full text-sm">{shareUrl}</p> : null}
      {message ? <p className="w-full text-sm muted">{message}</p> : null}
    </div>
  );
}
