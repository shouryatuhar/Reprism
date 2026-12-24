import { describe, expect, it } from "vitest";
import { emptyCapture, serializeCapture } from "./capture";

describe("serializeCapture", () => {
  it("exports evidence without session flags", () => {
    const state = emptyCapture();
    state.recording = true;
    state.steps.push({
      position: 0,
      action: "click",
      selector: "[data-testid=pay-now]",
      timestamp: "2026-12-24T12:00:00.000Z",
    });
    const serialized = serializeCapture(state);
    expect(serialized.steps).toHaveLength(1);
    expect(serialized).not.toHaveProperty("recording");
  });
});
