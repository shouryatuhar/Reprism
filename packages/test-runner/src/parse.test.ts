import { describe, expect, it } from "vitest";
import { parseVerificationResult } from "./parse";
import { assertAuthorizedDemoOrigin } from "./origin";

describe("parseVerificationResult", () => {
  it("parses a structured failed checkout result", () => {
    const result = parseVerificationResult({
      status: "failed",
      summary: "Expected checkout 200, actual 500.",
      checks: [
        { name: "checkout-api-status", passed: false, expected: "200", actual: "500" },
      ],
      evidence: { consoleErrors: ["Checkout failed 500"], apiStatus: 500 },
      limitations: [],
    });
    expect(result.status).toBe("failed");
    expect(result.evidence.apiStatus).toBe(500);
  });
});

describe("assertAuthorizedDemoOrigin", () => {
  it("allows localhost demo", () => {
    expect(assertAuthorizedDemoOrigin("http://127.0.0.1:4173").hostname).toBe("127.0.0.1");
  });

  it("rejects remote hosts", () => {
    expect(() => assertAuthorizedDemoOrigin("https://example.com")).toThrow(/authorized local demo/);
  });
});
