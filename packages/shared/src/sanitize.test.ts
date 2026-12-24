import { describe, expect, it } from "vitest";
import { redactSecrets, sanitizeConsoleMessage, sanitizeUrl } from "./sanitize";

describe("sanitizeUrl", () => {
  it("redacts sensitive query params and drops hash", () => {
    const result = sanitizeUrl(
      "https://shop.example/checkout?token=abc123&sku=hat#frag",
    );
    expect(result).toContain("sku=hat");
    expect(result).toContain("token=%5Bredacted%5D");
    expect(result).not.toContain("abc123");
    expect(result).not.toContain("frag");
  });
});

describe("redactSecrets", () => {
  it("redacts bearer tokens and jwt-like strings", () => {
    const message = sanitizeConsoleMessage(
      "Authorization Bearer abc.def.ghi failed eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.aaa.bbb",
    );
    expect(message).not.toMatch(/Bearer abc/);
    expect(message).toContain("[redacted]");
  });

  it("leaves ordinary text alone", () => {
    expect(redactSecrets("Checkout failed with 500")).toBe("Checkout failed with 500");
  });
});
