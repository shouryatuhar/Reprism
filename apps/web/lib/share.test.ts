import { describe, expect, it } from "vitest";
import { generateShareToken, hashToken } from "@reprism/shared";

describe("share tokens", () => {
  it("hashes unguessable tokens and does not equal the raw token", async () => {
    const token = generateShareToken();
    expect(token).toHaveLength(64);
    const hash = await hashToken(token);
    expect(hash).toHaveLength(64);
    expect(hash).not.toBe(token);
    expect(await hashToken(token)).toBe(hash);
  });
});
