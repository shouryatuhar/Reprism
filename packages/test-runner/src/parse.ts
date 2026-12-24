import { verificationResultSchema, type VerificationResult } from "@reprism/shared";

export function parseVerificationResult(input: unknown): VerificationResult {
  return verificationResultSchema.parse(input);
}
