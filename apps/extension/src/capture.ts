import type { ConsoleEvent, NetworkEvent, ReproductionStep } from "@reprism/shared";

export type CaptureState = {
  recording: boolean;
  paused: boolean;
  tabId: number | null;
  startedAt: string | null;
  steps: ReproductionStep[];
  consoleEvents: ConsoleEvent[];
  networkEvents: NetworkEvent[];
  screenshots: { name: string; mimeType: "image/png"; dataUrl: string }[];
  pageUrl: string;
  marked: boolean;
  pendingRequests: Record<string, { method: string; url: string; startedAt: number }>;
};

export const emptyCapture = (): CaptureState => ({
  recording: false,
  paused: false,
  tabId: null,
  startedAt: null,
  steps: [],
  consoleEvents: [],
  networkEvents: [],
  screenshots: [],
  pageUrl: "",
  marked: false,
  pendingRequests: {},
});

export function serializeCapture(state: CaptureState) {
  return {
    steps: state.steps,
    consoleEvents: state.consoleEvents,
    networkEvents: state.networkEvents,
    screenshots: state.screenshots.map(({ name, mimeType, dataUrl }) => ({ name, mimeType, dataUrl })),
    pageUrl: state.pageUrl,
  };
}
