import {
  createReportSchema,
  sanitizeConsoleMessage,
  sanitizeUrl,
  redactSecrets,
  MAX_SCREENSHOT_BYTES,
  type CreateReportInput,
} from "@reprism/shared";
import type { ReprismClient } from "./supabase/database";

function dataUrlToBuffer(dataUrl: string) {
  const match = dataUrl.match(/^data:(image\/(?:png|jpeg|webp));base64,(.+)$/);
  if (!match) throw new Error("Invalid screenshot payload");
  return { mime: match[1], buffer: Buffer.from(match[2], "base64") };
}

export function sanitizeReportInput(raw: unknown): CreateReportInput {
  const parsed = createReportSchema.parse(raw);
  return {
    ...parsed,
    pageUrl: sanitizeUrl(parsed.pageUrl),
    browserMetadata: {
      ...parsed.browserMetadata,
      url: sanitizeUrl(parsed.browserMetadata.url),
    },
    steps: parsed.steps.map((step) => ({
      ...sanitizeStep(step),
    })),
    consoleEvents: parsed.consoleEvents.map((event) => ({
      ...event,
      message: sanitizeConsoleMessage(event.message),
      source: event.source ? sanitizeUrl(event.source) : event.source,
    })),
    networkEvents: parsed.networkEvents.map((event) => ({
      ...event,
      url: sanitizeUrl(event.url),
    })),
  };
}

export function sanitizeStep<T extends CreateReportInput["steps"][number]>(step: T) {
  return {
    ...step,
    label: redactSecrets(step.label),
    selector: redactSecrets(step.selector),
    url: step.url ? sanitizeUrl(step.url) : step.url,
    metadata: typeof step.metadata?.testid === "string"
      ? { testid: redactSecrets(step.metadata.testid).slice(0, 512) }
      : undefined,
  };
}

export async function insertReport(
  supabase: ReprismClient,
  userId: string,
  input: CreateReportInput,
) {
  const existing = await supabase.from("reports").select("id")
    .eq("author_id", userId).eq("idempotency_key", input.idempotencyKey).maybeSingle();
  if (existing.error) throw new Error("Could not check for an existing report.");
  if (existing.data) return { id: existing.data.id, duplicate: true };

  const project = await supabase.from("projects").select("id").eq("id", input.projectId).maybeSingle();
  if (project.error) throw new Error("Could not load the project.");
  if (!project.data) throw Object.assign(new Error("Project not found."), { status: 404 });

  const reportId = crypto.randomUUID();
  const shots = input.screenshots.map((shot, index) => {
    const { buffer, mime } = dataUrlToBuffer(shot.dataUrl);
    if (mime !== shot.mimeType || !buffer.length || buffer.byteLength > MAX_SCREENSHOT_BYTES) {
      throw new Error("Invalid screenshot or screenshot exceeds 1.5 MB.");
    }
    const extension = mime.split("/")[1];
    return { buffer, mime_type: mime, storage_path: `${userId}/${reportId}/${index}.${extension}` };
  });

  const bucket = supabase.storage.from("attachments");
  const staged: string[] = [];
  async function discardStagedFiles() {
    if (staged.length) {
      const { error } = await bucket.remove(staged);
      if (error) console.error("Could not remove staged screenshots", error.message);
    }
  }

  for (const shot of shots) {
    staged.push(shot.storage_path);
    const { error } = await bucket.upload(shot.storage_path, shot.buffer, { contentType: shot.mime_type });
    if (error) {
      await discardStagedFiles();
      throw new Error("Could not upload screenshots. Retry the report.");
    }
  }

  const { data, error } = await supabase.rpc("submit_report", {
    report_id: reportId,
    payload: {
      project_id: input.projectId,
      idempotency_key: input.idempotencyKey,
      title: input.title,
      description: input.description,
      expected: input.expected,
      actual: input.actual,
      severity: input.severity,
      page_url: input.pageUrl,
      browser_metadata: input.browserMetadata,
      scenario: input.scenario ?? { kind: "manual" },
      steps: input.steps.map(({ metadata: _metadata, ...step }) => step),
      console_events: input.consoleEvents,
      network_events: input.networkEvents.map(({ durationMs, ...event }) => ({
        ...event, duration_ms: durationMs ?? null,
      })),
      attachments: shots.map(({ storage_path, mime_type }) => ({ storage_path, mime_type })),
    },
  });
  if (error || !data) {
    // A transport error may arrive after commit. Keep files when the outcome is unknown.
    if (error?.code && !error.code.startsWith("08")) await discardStagedFiles();
    throw new Error("Could not save the report. Retry to check whether it was saved.");
  }
  if (data !== reportId) await discardStagedFiles();
  return { id: data, duplicate: data !== reportId };
}

export async function loadReportBundle(supabase: ReprismClient, reportId: string) {
  const { data: report, error } = await supabase.from("reports").select("*").eq("id", reportId).maybeSingle();
  if (error) throw new Error("Could not load the report.");
  if (!report) return null;
  const [steps, consoleEvents, networkEvents, attachments, runs, project] = await Promise.all([
    supabase.from("reproduction_steps").select("*").eq("report_id", reportId).order("position"),
    supabase.from("console_events").select("*").eq("report_id", reportId).order("timestamp"),
    supabase.from("network_events").select("*").eq("report_id", reportId).order("timestamp"),
    supabase.from("attachments").select("*").eq("report_id", reportId),
    supabase.from("verification_runs").select("*").eq("report_id", reportId).order("created_at", { ascending: false }),
    supabase.from("projects").select("id, name").eq("id", report.project_id).maybeSingle(),
  ]);
  if ([steps, consoleEvents, networkEvents, attachments, runs, project].some((result) => result.error)) {
    throw new Error("Could not load the report evidence.");
  }

  const signed = [];
  for (const attachment of attachments.data || []) {
    const { data } = await supabase.storage.from("attachments").createSignedUrl(attachment.storage_path, 60 * 30);
    signed.push({ ...attachment, url: data?.signedUrl ?? null });
  }

  return {
    report,
    project: project.data,
    steps: steps.data || [],
    consoleEvents: consoleEvents.data || [],
    networkEvents: networkEvents.data || [],
    attachments: signed,
    runs: runs.data || [],
  };
}
