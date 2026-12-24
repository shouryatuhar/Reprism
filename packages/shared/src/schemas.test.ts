import { describe, expect, it } from "vitest";
import { createReportSchema } from "./schemas";
import { reportToMarkdown } from "./export";

describe("createReportSchema", () => {
  it("accepts a structured report payload", () => {
    const parsed = createReportSchema.parse({
      idempotencyKey: "idemp-1234",
      projectId: "11111111-1111-4111-8111-111111111111",
      title: "Checkout returns 500",
      expected: "Order succeeds",
      actual: "API 500",
      severity: "high",
      steps: [
        {
          position: 0,
          action: "click",
          selector: "[data-testid=checkout]",
          timestamp: "2026-12-24T12:00:00.000Z",
        },
      ],
    });
    expect(parsed.title).toBe("Checkout returns 500");
  });

  it("rejects missing project id", () => {
    const result = createReportSchema.safeParse({
      idempotencyKey: "idemp-1234",
      title: "Broken",
    });
    expect(result.success).toBe(false);
  });
});

describe("reportToMarkdown", () => {
  it("includes title, expected, actual, steps, console, and network", () => {
    const md = reportToMarkdown({
      title: "Checkout returns 500",
      description: "Pay button fails",
      expected: "200",
      actual: "500",
      severity: "high",
      status: "open",
      pageUrl: "http://127.0.0.1:4173/checkout",
      createdAt: "2026-12-24T12:00:00.000Z",
      browserMetadata: { browser: "Chrome", os: "macOS", viewport: { width: 1280, height: 800 } },
      steps: [
        {
          position: 0,
          action: "click",
          label: "Pay",
          timestamp: "2026-12-24T12:00:01.000Z",
        },
      ],
      consoleEvents: [
        { level: "error", message: "Checkout failed", timestamp: "2026-12-24T12:00:02.000Z" },
      ],
      networkEvents: [
        {
          method: "POST",
          url: "http://127.0.0.1:4173/api/checkout",
          status: 500,
          timestamp: "2026-12-24T12:00:02.000Z",
          failed: true,
        },
      ],
    });
    expect(md).toContain("# Checkout returns 500");
    expect(md).toContain("## Expected");
    expect(md).toContain("Checkout failed");
    expect(md).toContain("POST");
  });
});
