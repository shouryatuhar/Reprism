import type { CreateReportInput } from "./schemas";

/**
 * Structured report payload a later coding-agent integration can consume.
 * No agent runtime is implemented in this release.
 */
export type CodingAgentReport = {
  schemaVersion: 1;
  reportId: string;
  projectId: string;
  title: string;
  expected: string;
  actual: string;
  steps: CreateReportInput["steps"];
  consoleEvents: CreateReportInput["consoleEvents"];
  networkEvents: CreateReportInput["networkEvents"];
  browserMetadata: CreateReportInput["browserMetadata"];
};

export interface CodingAgentConsumer {
  readonly id: string;
  consume(report: CodingAgentReport): Promise<{ accepted: boolean }>;
}
