import { describe, expect, it } from "vitest";
import { sanitizeReportInput } from "./reports";

describe("sanitizeReportInput", () => {
  it("strips typed values and sanitizes URLs", () => {
    const parsed = sanitizeReportInput({
      idempotencyKey: "abcd1234",
      projectId: "11111111-1111-4111-8111-111111111111",
      title: "Checkout",
      pageUrl: "http://127.0.0.1:4173/checkout?token=secret",
      steps: [
        {
          position: 0,
          action: "input",
          selector: "[data-testid=checkout-card]",
          timestamp: "2026-12-24T12:00:00.000Z",
          metadata: { value: "4111111111111111", testid: "checkout-card" },
        },
      ],
      consoleEvents: [
        {
          level: "error",
          message: "Bearer abc.def failed",
          timestamp: "2026-12-24T12:00:00.000Z",
        },
      ],
      networkEvents: [
        {
          method: "POST",
          url: "http://127.0.0.1:4173/api/checkout?api_key=zzz",
          status: 500,
          timestamp: "2026-12-24T12:00:00.000Z",
          failed: true,
        },
      ],
    });
    expect(parsed.pageUrl).not.toContain("secret");
    expect(parsed.steps[0].metadata).toEqual({ testid: "checkout-card" });
    expect(parsed.consoleEvents[0].message).toContain("[redacted]");
    expect(parsed.networkEvents[0].url).not.toContain("zzz");
  });
});
