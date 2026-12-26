import { z } from "zod";
import {
  CONSOLE_LEVELS,
  MAX_CONSOLE_EVENTS,
  MAX_NETWORK_EVENTS,
  MAX_SCREENSHOTS,
  MAX_STEPS,
  MAX_TEXT_LENGTH,
  MAX_TITLE_LENGTH,
  REPORT_STATUSES,
  SEVERITIES,
  VERIFICATION_STATUSES,
} from "./constants";

export const reportStatusSchema = z.enum(REPORT_STATUSES);
export const severitySchema = z.enum(SEVERITIES);
export const verificationStatusSchema = z.enum(VERIFICATION_STATUSES);

export const browserMetadataSchema = z.object({
  userAgent: z.string().max(512).default(""),
  browser: z.string().max(80).default(""),
  browserVersion: z.string().max(40).default(""),
  os: z.string().max(80).default(""),
  viewport: z
    .object({
      width: z.number().int().nonnegative(),
      height: z.number().int().nonnegative(),
    })
    .default({ width: 0, height: 0 }),
  url: z.string().max(2048).default(""),
  capturedAt: z.string().max(40).optional(),
});

export const reproductionStepSchema = z.object({
  position: z.number().int().nonnegative(),
  action: z.enum(["click", "navigation", "submit", "input", "mark", "screenshot", "custom"]),
  selector: z.string().max(512).optional().nullable(),
  label: z.string().max(240).optional().nullable(),
  url: z.string().max(2048).optional().nullable(),
  timestamp: z.string().datetime({ offset: true }),
  metadata: z.record(z.unknown()).optional().nullable(),
});

export const consoleEventSchema = z.object({
  level: z.enum(CONSOLE_LEVELS),
  message: z.string().max(4000),
  timestamp: z.string().datetime({ offset: true }),
  source: z.string().max(512).optional().nullable(),
});

export const networkEventSchema = z.object({
  method: z.string().max(16),
  url: z.string().max(2048),
  status: z.number().int().nullable(),
  durationMs: z.number().nonnegative().nullable().optional(),
  timestamp: z.string().datetime({ offset: true }),
  failed: z.boolean().default(true),
});

export const screenshotInputSchema = z.object({
  name: z.string().max(120).default("screenshot.png"),
  mimeType: z.enum(["image/png", "image/jpeg", "image/webp"]).default("image/png"),
  dataUrl: z.string().max(3_000_000),
});

export const createReportSchema = z.object({
  idempotencyKey: z.string().min(8).max(80),
  projectId: z.string().uuid(),
  title: z.string().trim().min(1).max(MAX_TITLE_LENGTH),
  description: z.string().max(MAX_TEXT_LENGTH).default(""),
  expected: z.string().max(MAX_TEXT_LENGTH).default(""),
  actual: z.string().max(MAX_TEXT_LENGTH).default(""),
  severity: severitySchema.default("medium"),
  pageUrl: z.string().max(2048).default(""),
  browserMetadata: browserMetadataSchema.default({}),
  steps: z.array(reproductionStepSchema).max(MAX_STEPS).default([]),
  consoleEvents: z.array(consoleEventSchema).max(MAX_CONSOLE_EVENTS).default([]),
  networkEvents: z.array(networkEventSchema).max(MAX_NETWORK_EVENTS).default([]),
  screenshots: z.array(screenshotInputSchema).max(MAX_SCREENSHOTS).default([]),
  scenario: z
    .object({
      kind: z.enum(["demo-checkout", "manual"]),
      origin: z.string().max(200).optional(),
      notes: z.string().max(2000).optional(),
      expectedCheckoutStatus: z.number().int().optional(),
    })
    .optional()
    .nullable(),
});

export const updateReportSchema = z.object({
  title: z.string().trim().min(1).max(MAX_TITLE_LENGTH).optional(),
  description: z.string().max(MAX_TEXT_LENGTH).optional(),
  expected: z.string().max(MAX_TEXT_LENGTH).optional(),
  actual: z.string().max(MAX_TEXT_LENGTH).optional(),
  severity: severitySchema.optional(),
  status: reportStatusSchema.optional(),
  steps: z.array(reproductionStepSchema).max(MAX_STEPS).optional(),
});

export const createProjectSchema = z.object({
  name: z.string().trim().min(1).max(80),
  url: z.string().trim().max(2048).url().refine((value) => /^https?:\/\//i.test(value)).optional().nullable(),
  description: z.string().max(2000).optional().nullable(),
});

export const updateProjectSchema = createProjectSchema.partial();

export const authSchema = z.object({
  email: z.string().email().max(160),
  password: z.string().min(8).max(128),
});

export const signupSchema = authSchema.extend({
  displayName: z.string().min(1).max(80).optional(),
});

export const verificationScenarioSchema = z.object({
  kind: z.enum(["demo-checkout", "manual"]),
  origin: z.string().max(200).optional(),
  notes: z.string().max(2000).optional(),
  expectedCheckoutStatus: z.number().int().optional(),
  actions: z
    .array(
      z.object({
        type: z.enum(["goto", "click", "expectVisible", "expectUrl"]),
        selector: z.string().max(240).optional(),
        url: z.string().max(2048).optional(),
      }),
    )
    .max(20)
    .optional(),
});

export const verificationResultSchema = z.object({
  status: verificationStatusSchema,
  summary: z.string().max(2000),
  checks: z.array(
    z.object({
      name: z.string(),
      passed: z.boolean(),
      expected: z.string().optional(),
      actual: z.string().optional(),
      detail: z.string().optional(),
    }),
  ),
  evidence: z.object({
    url: z.string().optional(),
    consoleErrors: z.array(z.string()).default([]),
    apiStatus: z.number().int().nullable().optional(),
    screenshotPath: z.string().optional().nullable(),
  }),
  limitations: z.array(z.string()).default([]),
});

export type CreateReportInput = z.infer<typeof createReportSchema>;
export type UpdateReportInput = z.infer<typeof updateReportSchema>;
export type BrowserMetadata = z.infer<typeof browserMetadataSchema>;
export type ReproductionStep = z.infer<typeof reproductionStepSchema>;
export type ConsoleEvent = z.infer<typeof consoleEventSchema>;
export type NetworkEvent = z.infer<typeof networkEventSchema>;
export type VerificationResult = z.infer<typeof verificationResultSchema>;
export type VerificationScenario = z.infer<typeof verificationScenarioSchema>;
export type ReportStatus = z.infer<typeof reportStatusSchema>;
export type Severity = z.infer<typeof severitySchema>;
