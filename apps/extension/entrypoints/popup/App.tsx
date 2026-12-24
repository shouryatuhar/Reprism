import { FormEvent, useEffect, useMemo, useState } from "react";
import { createClient, type Session } from "@supabase/supabase-js";
import type { CaptureState } from "../../src/capture";
import { serializeCapture } from "../../src/capture";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || "http://127.0.0.1:54321";
const supabaseAnon = import.meta.env.VITE_SUPABASE_ANON_KEY || "";
const appUrl = import.meta.env.VITE_APP_URL || "http://127.0.0.1:3000";

const supabase = createClient(supabaseUrl, supabaseAnon, {
  auth: {
    persistSession: true,
    storage: {
      getItem: async (key) => {
        const value = await chrome.storage.local.get(key);
        return (value[key] as string | undefined) ?? null;
      },
      setItem: async (key, value) => {
        await chrome.storage.local.set({ [key]: value });
      },
      removeItem: async (key) => {
        await chrome.storage.local.remove(key);
      },
    },
  },
});

function browserName(ua: string) {
  if (ua.includes("Edg/")) return "Edge";
  if (ua.includes("Chrome/")) return "Chrome";
  if (ua.includes("Firefox/")) return "Firefox";
  return "Unknown";
}

export default function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [projectsLoaded, setProjectsLoaded] = useState(false);
  const [projects, setProjects] = useState<{ id: string; name: string }[]>([]);
  const [projectId, setProjectId] = useState("");
  const [state, setState] = useState<CaptureState | null>(null);
  const [title, setTitle] = useState("Checkout returns 500");
  const [description, setDescription] = useState("");
  const [expected, setExpected] = useState("Checkout returns 200 and the order is placed.");
  const [actual, setActual] = useState("Checkout returns 500.");
  const [severity, setSeverity] = useState("high");
  const [error, setError] = useState("");
  const [reportUrl, setReportUrl] = useState("");
  const [busy, setBusy] = useState(false);

  const refresh = async () => {
    const next = await chrome.runtime.sendMessage({ type: "get-state" });
    setState(next);
  };

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = supabase.auth.onAuthStateChange((_event, next) => setSession(next));
    refresh();
    const timer = window.setInterval(() => {
      refresh();
    }, 1000);
    return () => {
      data.subscription.unsubscribe();
      window.clearInterval(timer);
    };
  }, []);

  useEffect(() => {
    if (!session) return;
    setProjectsLoaded(false);
    fetch(`${appUrl}/api/projects`, {
      headers: { Authorization: `Bearer ${session.access_token}` },
    })
      .then(async (res) => {
        if (res.status === 401) {
          await supabase.auth.signOut();
          setError("Session expired. Sign in again.");
          return { projects: [] };
        }
        return res.json();
      })
      .then((data) => {
        setProjects(data.projects || []);
        if (data.projects?.[0]) setProjectId(data.projects[0].id);
        setProjectsLoaded(true);
      })
      .catch(() => {
        setProjectsLoaded(true);
        setError("Could not load projects. Is the web app running?");
      });
  }, [session]);

  const recording = Boolean(state?.recording);
  const paused = Boolean(state?.paused);

  async function login(event: FormEvent) {
    event.preventDefault();
    setError("");
    setAuthBusy(true);
    const { error: authError } = await supabase.auth.signInWithPassword({ email, password });
    setAuthBusy(false);
    setPassword("");
    if (authError) setError("Email or password is incorrect.");
  }

  async function send(type: string, extra: Record<string, unknown> = {}) {
    setError("");
    const next = await chrome.runtime.sendMessage({ type, ...extra });
    if (next?.error) setError(next.error);
    else setState(next);
  }

  async function submit() {
    if (!session || !state) return;
    if (!projectId) {
      setError("Create a project in the dashboard first.");
      return;
    }
    setBusy(true);
    setError("");
    const meta = await chrome.runtime.sendMessage({ type: "browser-meta" });
    const payload = {
      idempotencyKey: crypto.randomUUID(),
      projectId,
      title,
      description,
      expected,
      actual,
      severity,
      browserMetadata: {
        userAgent: meta.userAgent,
        browser: browserName(meta.userAgent || ""),
        browserVersion: "",
        os: navigator.platform,
        viewport: { width: window.screen.width, height: window.screen.height },
        url: state.pageUrl,
        capturedAt: new Date().toISOString(),
      },
      ...serializeCapture(state),
      scenario: state.pageUrl.includes("4173")
        ? { kind: "demo-checkout", origin: "http://127.0.0.1:4173", expectedCheckoutStatus: 200 }
        : { kind: "manual" },
    };
    try {
      const res = await fetch(`${appUrl}/api/reports`, {
        method: "POST",
        headers: {
          "content-type": "application/json",
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (res.status === 401) {
        await supabase.auth.signOut();
        throw new Error("Session expired. Sign in again.");
      }
      if (!res.ok) throw new Error(data.error || "Submit failed");
      const url = `${appUrl}/app/reports/${data.id}`;
      setReportUrl(url);
      await chrome.runtime.sendMessage({ type: "reset" });
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Submit failed");
    } finally {
      setBusy(false);
    }
  }

  const evidenceCount = useMemo(
    () => (state ? state.steps.length + state.consoleEvents.length + state.networkEvents.length : 0),
    [state],
  );

  if (!session) {
    return (
      <main>
        <div className="brand"><h1><span className="mark" />Reprism</h1></div>
        <div className="section panel">
          <p className="muted">Same account as the dashboard.</p>
          <form onSubmit={login}>
            <label>Email<input value={email} onChange={(e) => setEmail(e.target.value)} type="email" required /></label>
            <label>Password
              <span className="pass">
                <input value={password} onChange={(e) => setPassword(e.target.value)} type={showPassword ? "text" : "password"} required />
                <button type="button" onClick={() => setShowPassword((value) => !value)}>{showPassword ? "Hide" : "Show"}</button>
              </span>
            </label>
            {error ? <p className="error">{error}</p> : null}
            <button className="primary" type="submit" disabled={authBusy}>{authBusy ? "Signing in…" : "Log in"}</button>
          </form>
          <p className="muted" style={{ marginTop: 8 }}>Typed values, passwords, cookies, and tokens are never recorded.</p>
        </div>
      </main>
    );
  }

  return (
    <main>
      <div className="brand">
        <h1><span className="mark" />Reprism</h1>
        {recording ? <span className="rec">{paused ? "PAUSED" : "REC"}</span> : <span className="muted">Idle</span>}
      </div>
      <div className="section panel">
        <label>
          Project
          <select value={projectId} onChange={(e) => setProjectId(e.target.value)}>
            {projects.map((project) => (
              <option key={project.id} value={project.id}>{project.name}</option>
            ))}
          </select>
        </label>
        {!projectsLoaded ? <p className="muted">Loading projects…</p> : null}
        {projectsLoaded && !projects.length ? <p className="muted">No projects yet. Create one in the dashboard.</p> : null}
      </div>

      {!recording && !state?.steps.length ? (
        <div className="section">
          <p className="muted">Debugger reads console errors and failed requests on the selected tab. Capture starts only after Start.</p>
          <div className="toolbar" style={{ padding: "10px 0 0", border: 0 }}>
            <button className="primary" onClick={() => send("start")}>Start recording</button>
          </div>
        </div>
      ) : null}

      {recording ? (
        <div className="toolbar">
          {paused ? <button onClick={() => send("resume")}>Resume</button> : <button onClick={() => send("pause")}>Pause</button>}
          <button className="primary" onClick={() => send("mark")}>Mark bug</button>
          <button onClick={() => send("screenshot")}>Shot</button>
          <button onClick={() => send("stop")}>Stop</button>
          <p className="status" style={{ width: "100%", marginTop: 4 }}>{evidenceCount} evidence · {state?.screenshots.length || 0} shots</p>
        </div>
      ) : null}

      {!recording && state && (state.steps.length > 0 || state.marked) ? (
        <div className="section">
          <label>Title<input value={title} onChange={(e) => setTitle(e.target.value)} /></label>
          <label>Description<textarea value={description} onChange={(e) => setDescription(e.target.value)} /></label>
          <label>Expected<textarea value={expected} onChange={(e) => setExpected(e.target.value)} /></label>
          <label>Actual<textarea value={actual} onChange={(e) => setActual(e.target.value)} /></label>
          <label>
            Severity
            <select value={severity} onChange={(e) => setSeverity(e.target.value)}>
              <option>low</option>
              <option>medium</option>
              <option>high</option>
              <option>critical</option>
            </select>
          </label>
          <p className="muted">Review screenshots before upload.</p>
          {state.screenshots.map((shot, index) => (
            <div key={shot.name}>
              <img src={shot.dataUrl} alt={`Evidence ${index + 1}`} />
              <button className="ghost" onClick={() => send("remove-screenshot", { index })}>Remove</button>
            </div>
          ))}
          <button className="primary" disabled={busy} onClick={submit}>{busy ? "Submitting…" : "Submit report"}</button>
        </div>
      ) : null}

      {reportUrl ? (
        <div className="section">
          <p>Report submitted.</p>
          <button onClick={() => chrome.tabs.create({ url: reportUrl })}>Open dashboard report</button>
          <button className="ghost" onClick={() => navigator.clipboard.writeText(reportUrl)}>Copy link</button>
        </div>
      ) : null}

      {error ? <p className="error" style={{ padding: "0 12px" }}>{error}</p> : null}
      <div className="section">
        <button onClick={() => supabase.auth.signOut()}>Log out</button>
      </div>
    </main>
  );
}
