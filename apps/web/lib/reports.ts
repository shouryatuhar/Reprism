import {
  createReportSchema,
  sanitizeConsoleMessage,
  sanitizeUrl,
  type CreateReportInput,
} from "@reprism/shared";
import type { SupabaseClient } from "@supabase/supabase-js";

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
      ...step,
      url: step.url ? sanitizeUrl(step.url) : step.url,
      metadata: step.metadata
        ? Object.fromEntries(
            Object.entries(step.metadata).filter(([key]) => {
              const lower = key.toLowerCase();
              return !(
                lower.includes("value") ||
                lower.includes("password") ||
                lower.includes("token") ||
                lower.includes("cookie")
              );
            }),
          )
        : step.metadata,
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

export async function insertReport(
  supabase: SupabaseClient,
  userId: string,
  input: CreateReportInput,
) {
  const { data: existing } = await supabase
    .from("reports")
    .select("id")
    .eq("author_id", userId)
    .eq("idempotency_key", input.idempotencyKey)
    .maybeSingle();
  if (existing?.id) return { id: existing.id as string, duplicate: true };

  const { data: project } = await supabase
    .from("projects")
    .select("id")
    .eq("id", input.projectId)
    .maybeSingle();
  if (!project) {
    const error = new Error("Project not found");
    (error as Error & { status: number }).status = 404;
    throw error;
  }

  const { data: report, error } = await supabase
    .from("reports")
    .insert({
      project_id: input.projectId,
      author_id: userId,
      idempotency_key: input.idempotencyKey,
      title: input.title,
      description: input.description,
      expected: input.expected,
      actual: input.actual,
      severity: input.severity,
      page_url: input.pageUrl,
      browser_metadata: input.browserMetadata,
      scenario: input.scenario ?? { kind: "manual" },
    })
    .select("id")
    .single();
  if (error || !report) throw error || new Error("Failed to create report");

  if (input.steps.length) {
    const { error: stepError } = await supabase.from("reproduction_steps").insert(
      input.steps.map((step) => ({
        report_id: report.id,
        position: step.position,
        action: step.action,
        selector: step.selector,
        label: step.label,
        url: step.url,
        timestamp: step.timestamp,
        metadata: step.metadata,
      })),
    );
    if (stepError) throw stepError;
  }

  if (input.consoleEvents.length) {
    const { error: consoleError } = await supabase.from("console_events").insert(
      input.consoleEvents.map((event) => ({
        report_id: report.id,
        level: event.level === "warn" ? "warning" : event.level,
        message: event.message,
        timestamp: event.timestamp,
        source: event.source,
      })),
    );
    if (consoleError) throw consoleError;
  }

  if (input.networkEvents.length) {
    const { error: networkError } = await supabase.from("network_events").insert(
      input.networkEvents.map((event) => ({
        report_id: report.id,
        method: event.method,
        url: event.url,
        status: event.status,
        duration_ms: event.durationMs ?? null,
        timestamp: event.timestamp,
        failed: event.failed,
      })),
    );
    if (networkError) throw networkError;
  }

  for (const [index, shot] of input.screenshots.entries()) {
    const { mime, buffer } = dataUrlToBuffer(shot.dataUrl);
    if (buffer.byteLength > 1_500_000) {
      throw new Error("Screenshot exceeds size limit");
    }
    const path = `${userId}/${report.id}/${index}-${shot.name || "screenshot.png"}`;
    const { error: uploadError } = await supabase.storage
      .from("attachments")
      .upload(path, buffer, { contentType: mime, upsert: true });
    if (uploadError) throw uploadError;
    const { error: attachError } = await supabase.from("attachments").insert({
      report_id: report.id,
      storage_path: path,
      mime_type: mime,
      kind: "screenshot",
    });
    if (attachError) throw attachError;
  }

  return { id: report.id as string, duplicate: false };
}

export async function loadReportBundle(supabase: SupabaseClient, reportId: string) {
  const { data: report, error } = await supabase.from("reports").select("*").eq("id", reportId).maybeSingle();
  if (error || !report) return null;
  const [{ data: steps }, { data: consoleEvents }, { data: networkEvents }, { data: attachments }, { data: shares }, { data: runs }, { data: project }] =
    await Promise.all([
      supabase.from("reproduction_steps").select("*").eq("report_id", reportId).order("position"),
      supabase.from("console_events").select("*").eq("report_id", reportId).order("timestamp"),
      supabase.from("network_events").select("*").eq("report_id", reportId).order("timestamp"),
      supabase.from("attachments").select("*").eq("report_id", reportId),
      supabase.from("share_links").select("id, created_at, revoked_at").eq("report_id", reportId).order("created_at", { ascending: false }),
      supabase.from("verification_runs").select("*").eq("report_id", reportId).order("created_at", { ascending: false }),
      supabase.from("projects").select("id, name").eq("id", report.project_id).maybeSingle(),
    ]);

  const signed = [];
  for (const attachment of attachments || []) {
    const { data } = await supabase.storage.from("attachments").createSignedUrl(attachment.storage_path, 60 * 30);
    signed.push({ ...attachment, url: data?.signedUrl ?? null });
  }

  return {
    report,
    project,
    steps: steps || [],
    consoleEvents: consoleEvents || [],
    networkEvents: networkEvents || [],
    attachments: signed,
    shares: shares || [],
    runs: runs || [],
  };
}
