import type { ConsoleEvent, NetworkEvent, ReproductionStep } from "@reprism/shared";

export type CaptureState = {
  recording: boolean;
  ownerId?: string;
  idempotencyKey?: string;
  browserMetadata?: import("@reprism/shared").BrowserMetadata;
  notice?: string;
  paused: boolean;
  tabId: number | null;
  startedAt: string | null;
  steps: ReproductionStep[];
  consoleEvents: ConsoleEvent[];
  networkEvents: NetworkEvent[];
  screenshots: { name: string; mimeType: "image/png"; dataUrl: string }[];
  pageUrl: string;
  marked: boolean;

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
