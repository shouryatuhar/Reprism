import { FormEvent, useEffect, useState } from "react";
import { createClient, type Session } from "@supabase/supabase-js";
import {
  createReportSchema, DEFAULT_APP_ORIGIN, DEFAULT_DEMO_ORIGIN, MAX_REPORT_BYTES, SEVERITIES,
} from "@reprism/shared";
import type { CaptureState } from "../../src/capture";
import { serializeCapture } from "../../src/capture";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnon = import.meta.env.VITE_SUPABASE_ANON_KEY;
const storeBuild = import.meta.env.MODE === "store";
const appUrl = import.meta.env.VITE_APP_URL || (storeBuild ? "" : DEFAULT_APP_ORIGIN);
const demoOrigin = storeBuild ? "" : (import.meta.env.VITE_DEMO_TARGET_ORIGIN || DEFAULT_DEMO_ORIGIN);
const configured = Boolean(supabaseUrl && supabaseAnon && appUrl && !supabaseAnon.startsWith("replace-with"));
const supabase = configured ? createClient(supabaseUrl, supabaseAnon, {
  auth: {
    persistSession: true,
    detectSessionInUrl: false,
    storage: {
      getItem: async (key) => (await chrome.storage.local.get(key))[key] as string | undefined ?? null,
      setItem: (key, value) => chrome.storage.local.set({ [key]: value }),
      removeItem: (key) => chrome.storage.local.remove(key),
    },
  },
}) : null;

type Draft = { title: string; description: string; expected: string; actual: string; severity: string; projectId: string };
const emptyDraft: Draft = { title: "", description: "", expected: "", actual: "", severity: "medium", projectId: "" };

type CaptureResponse = CaptureState | { error: string };
type EvidenceKind = "step" | "console" | "network" | "screenshot";

function errorMessage(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback;
}

export default function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [initializing, setInitializing] = useState(Boolean(supabase));
  const [projects, setProjects] = useState<{ id: string; name: string }[] | null>(null);
  const [reloadProjects, setReloadProjects] = useState(0);
  const [capture, setCapture] = useState<CaptureState | null>(null);
  const [draft, setDraft] = useState<Draft>(emptyDraft);
  const [draftReady, setDraftReady] = useState(false);
  const [error, setError] = useState("");
  const [reportUrl, setReportUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const userId = session?.user.id;
  const draftKey = capture?.idempotencyKey ? `draft:${capture.idempotencyKey}` : "";

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data, error }) => {
      setSession(data.session);
      if (error) setError("Your session expired. Sign in again.");
      setInitializing(false);
    });
    const { data } = supabase.auth.onAuthStateChange((_event, next) => setSession(next));
    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!userId) return;
    let mounted = true;
    const refresh = async () => {
      try {
        const next = await chrome.runtime.sendMessage({ type: "get-state", ownerId: userId }) as CaptureResponse;
        if (mounted && !("error" in next)) setCapture(next);
      } catch {
        if (mounted) setError("Could not read the recording. Reopen the extension to retry.");
      }
    };
    void refresh();
    const timer = window.setInterval(refresh, 1000);
    return () => {
      mounted = false;
      window.clearInterval(timer);
    };
  }, [userId]);

  useEffect(() => {
    setDraftReady(false);
    if (!draftKey) {
      setDraft(emptyDraft);
      return;
    }
    let mounted = true;
    chrome.storage.local.get(draftKey).then((stored) => {
      if (!mounted) return;
      setDraft(stored[draftKey] as Draft | undefined ?? emptyDraft);
      setDraftReady(true);
    });
    return () => { mounted = false; };
  }, [draftKey]);

  useEffect(() => {
    if (!session) return;
    const abort = new AbortController();
    setProjects(null);
    fetch(`${appUrl}/api/projects`, {
      headers: { Authorization: `Bearer ${session.access_token}` },
      signal: abort.signal,
    }).then(async (res) => {
      if (res.status === 401) {
        setError("Your session expired. Sign in again to recover your draft.");
        await supabase?.auth.signOut({ scope: "local" });
        return [];
      }
      if (!res.ok) throw new Error("Could not load projects. Check that the web app is running.");
      return (await res.json()).projects as { id: string; name: string }[];
    }).then((rows) => {
      if (!abort.signal.aborted) setProjects(rows);
    }).catch((failure: unknown) => {
      if (!abort.signal.aborted) {
        setProjects([]);
        setError(errorMessage(failure, "Could not load projects."));
      }
    });
    return () => abort.abort();
  }, [session, reloadProjects]);

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setError("");
    setBusy(true);
    try {
      const response = await supabase?.auth.signInWithPassword({
        email: String(form.get("email")).trim(), password: String(form.get("password")),
      });
      if (response?.error) setError(response.error.message);
    } catch {
      setError("Could not reach authentication. Try again.");
    } finally {
      setBusy(false);
    }
  }

  async function action(type: string, extra: { kind?: EvidenceKind; index?: number } = {}) {
    setError("");
    setBusy(true);
    try {
      const next = await chrome.runtime.sendMessage({ type, ownerId: userId, ...extra }) as CaptureResponse;
      if ("error" in next) throw new Error(next.error);
      setCapture(next);
      if (type === "reset" && draftKey) await chrome.storage.local.remove(draftKey);
      if (type === "start") setReportUrl("");
    } catch (failure) {
      setError(errorMessage(failure, "Capture failed. Try again."));
    } finally {
      setBusy(false);
    }
  }

  function edit<Field extends keyof Draft>(field: Field, value: Draft[Field]) {
    const next = { ...draft, [field]: value };
    setDraft(next);
    if (draftKey) void chrome.storage.local.set({ [draftKey]: next }).catch(() => setError("Could not save edits on this device."));
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!session || !capture || !capture.idempotencyKey || !capture.browserMetadata) return;
    const projectId = draft.projectId || projects?.[0]?.id;
    if (!projectId) return setError("Create a project before submitting.");

    const evidence = serializeCapture(capture);
    const demo = [capture.browserMetadata.url, capture.pageUrl, ...evidence.steps.map((step) => step.url)]
      .some((url) => {
        try { return new URL(url ?? "").origin === new URL(demoOrigin).origin; } catch { return false; }
      });
    const parsed = createReportSchema.safeParse({
      ...evidence,
      ...draft,
      idempotencyKey: capture.idempotencyKey,
      projectId,
      browserMetadata: capture.browserMetadata,
      scenario: demo ? { kind: "demo-checkout" } : { kind: "manual" },
    });
    if (!parsed.success) return setError("Check the title and evidence limits before submitting.");
    const body = JSON.stringify(parsed.data);
    if (new TextEncoder().encode(body).byteLength > MAX_REPORT_BYTES) {
      return setError("Report is too large. Remove screenshots and retry.");
    }
    setBusy(true);
    setError("");
    try {
      const res = await fetch(`${appUrl}/api/reports`, {
        method: "POST",
        headers: { "content-type": "application/json", Authorization: `Bearer ${session.access_token}` },
        body,
      });
      if (res.status === 401) {
        await supabase?.auth.signOut({ scope: "local" });
        throw new Error("Your session expired. Sign in again and retry your saved draft.");
      }
      if (res.status === 413) throw new Error("Report is too large. Remove screenshots and retry.");
      const data = await res.json();
      if (!res.ok || !data.id) throw new Error(data.error || "Could not submit the report. Retry from this draft.");
      setReportUrl(`${appUrl}/app/reports/${data.id}`);
      await chrome.runtime.sendMessage({ type: "reset", ownerId: userId });
      await chrome.storage.local.remove(draftKey);
      setCapture(null);
    } catch (failure) {
      setError(errorMessage(failure, "Could not reach the server. Retry from this draft."));
    } finally {
      setBusy(false);
    }
  }

  const heading = <div className="brand"><h1><span className="mark" />Reprism</h1><span className="brand-mode">CAPTURE UTILITY</span></div>;
  if (!supabase || initializing || !session) {
    return (
      <main>
        {heading}
        <div className="section panel">
          {!supabase ? <p>{storeBuild
            ? "This preview is not connected. A hosted Reprism app and Supabase project are required before store release."
            : "Configure the extension’s Supabase URL and public key, then rebuild it."}</p>
          : initializing ? <p>Loading session…</p>
          : <>
              <p className="panel-eyebrow">YOUR WORKSPACE</p><h2>Sign in to capture.</h2>
              <form onSubmit={signIn}>
                <label>Email<input name="email" type="email" required autoComplete="email" /></label>
                <label>Password<input name="password" type="password" required autoComplete="current-password" /></label>
                <button className="primary" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button>
              </form>
              <p className="muted">Use your dashboard account. If you signed up with Google, set a password in Settings first.</p>
              <a href={`${appUrl}/login`} target="_blank" rel="noreferrer">Open Reprism</a>
            </>}
          {error ? <p role="alert" className="error">{error}</p> : null}
        </div>
      </main>
    );
  }

  const remove = (kind: EvidenceKind, index: number) => void action("remove", { kind, index });
  const projectId = draft.projectId || projects?.[0]?.id || "";
  return (
    <main>
      {heading}
      {reportUrl ? (
        <div className="section panel">
          <p className="panel-eyebrow">REPORT READY</p><h2 role="status">Report submitted.</h2>
          <a href={reportUrl} target="_blank" rel="noreferrer">Open dashboard report</a>
        </div>
      ) : null}
      {!capture ? <p className="section muted">Loading recording…</p> : null}
      {capture?.notice ? <p className="section muted" role="status">{capture.notice}</p> : null}

      {capture && !capture.idempotencyKey ? (
        <div className="section panel">
          <p className="panel-eyebrow">READY TO RECORD</p><h2>Capture this tab.</h2><p className="muted">Reprism records interactions, console errors, and failed requests in the selected tab.</p>
          <button className="primary" disabled={busy} onClick={() => action("start")}>Start recording</button>
        </div>
      ) : null}

      {capture?.recording ? (
        <div className="section panel">
          <p className="panel-eyebrow">SESSION IN PROGRESS</p>
          <p className="rec">{capture.paused ? "PAUSED" : "RECORDING"}</p>
          <p className="muted">{capture.steps.length} steps · {capture.consoleEvents.length} console · {capture.networkEvents.length} requests · {capture.screenshots.length} screenshots</p>
          <div className="toolbar">
            {capture.paused ? <button disabled={busy} onClick={() => action("resume")}>Resume</button>
              : <button disabled={busy} onClick={() => action("pause")}>Pause</button>}
            {!capture.paused && capture.notice ? <button disabled={busy} onClick={() => action("resume")}>Reconnect</button> : null}
            <button disabled={busy || capture.paused} onClick={() => action("mark")}>Mark bug</button>
            <button disabled={busy || capture.paused} onClick={() => action("screenshot")}>Screenshot</button>
            <button className="primary" disabled={busy} onClick={() => action("stop")}>Stop</button>
          </div>
          <p className="muted">Review screenshots before submitting. Visible page content may include sensitive information.</p>
        </div>
      ) : null}

      {capture?.idempotencyKey && !capture.recording && draftReady ? (
        <form className="section panel" onSubmit={submit}>
          <p className="panel-eyebrow">EVIDENCE REVIEW</p><h2>Shape the report.</h2><p className="muted">Check captured evidence before sharing it with your workspace.</p>
          <label>Project
            <select value={projectId} onChange={(event) => edit("projectId", event.target.value)} required>
              <option value="">Choose a project</option>
              {projects?.map((project) => <option key={project.id} value={project.id}>{project.name}</option>)}
            </select>
          </label>
          {!projects ? <p className="muted">Loading projects…</p> : null}
          {projects?.length === 0 ? (
            <p><a href={`${appUrl}/app/projects/new`} target="_blank" rel="noreferrer">Create a project</a>{" "}
              <button type="button" onClick={() => setReloadProjects((count) => count + 1)}>Reload</button></p>
          ) : null}
          <label>Title<input required maxLength={160} value={draft.title} onChange={(e) => edit("title", e.target.value)} /></label>
          <label>Description<textarea maxLength={8000} value={draft.description} onChange={(e) => edit("description", e.target.value)} /></label>
          <label>Expected<textarea required maxLength={8000} value={draft.expected} onChange={(e) => edit("expected", e.target.value)} /></label>
          <label>Actual<textarea required maxLength={8000} value={draft.actual} onChange={(e) => edit("actual", e.target.value)} /></label>
          <label>Severity<select value={draft.severity} onChange={(e) => edit("severity", e.target.value)}>
            {SEVERITIES.map((severity) => <option key={severity}>{severity}</option>)}
          </select></label>

          <details><summary>Timeline ({capture.steps.length})</summary>
            {capture.steps.map((step, index) => <p key={step.position}>{step.action} {step.selector || step.url} <button type="button" disabled={busy} onClick={() => remove("step", index)}>Remove</button></p>)}
          </details>
          <details><summary>Console ({capture.consoleEvents.length})</summary>
            {capture.consoleEvents.map((event, index) => <p key={index}>{event.level} · {event.message} <button type="button" disabled={busy} onClick={() => remove("console", index)}>Remove</button></p>)}
          </details>
          <details><summary>Network ({capture.networkEvents.length})</summary>
            {capture.networkEvents.map((event, index) => <p key={index}>{event.method} {event.url} · {event.status ?? "Failed"} <button type="button" disabled={busy} onClick={() => remove("network", index)}>Remove</button></p>)}
          </details>
          <details open><summary>Screenshots ({capture.screenshots.length})</summary>
            {capture.screenshots.map((shot, index) => <div key={shot.name}>
              <img src={shot.dataUrl} alt={`Evidence ${index + 1}`} />
              <button type="button" disabled={busy} onClick={() => remove("screenshot", index)}>Remove</button>
            </div>)}
          </details>
          <button className="primary" disabled={busy || !projects?.some((project) => project.id === projectId)}>{busy ? "Working…" : "Submit report"}</button>
          <button type="button" disabled={busy} onClick={() => { if (window.confirm("Discard this recording and draft?")) void action("reset"); }}>Discard draft</button>
        </form>
      ) : null}
      {error ? <p role="alert" className="error section">{error}</p> : null}
      <div className="section">
        <button disabled={busy || capture?.recording} onClick={async () => {
          const { error } = await supabase.auth.signOut({ scope: "local" });
          if (error) setError(error.message);
          else {
            setCapture(null);
            setReportUrl("");
            setError("");
          }
        }}>Sign out</button>
      </div>
    </main>
  );
}
