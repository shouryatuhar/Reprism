import { runVerification } from "./run";
import type { VerificationScenario } from "@reprism/shared";

const origin = process.env.DEMO_TARGET_ORIGIN || "http://127.0.0.1:4173";
const scenario = process.env.REPRISM_SCENARIO
  ? (JSON.parse(process.env.REPRISM_SCENARIO) as VerificationScenario)
  : ({ kind: "demo-checkout", expectedCheckoutStatus: 200 } satisfies VerificationScenario);

const result = await runVerification({ origin, scenario });
process.stdout.write(JSON.stringify(result));
