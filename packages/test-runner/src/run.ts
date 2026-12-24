import { chromium, type Browser } from "playwright";
import {
  DEFAULT_DEMO_ORIGIN,
  type VerificationResult,
  type VerificationScenario,
} from "@reprism/shared";
import { assertAuthorizedDemoOrigin } from "./origin";

export type RunOptions = {
  origin?: string;
  scenario?: VerificationScenario | null;
  screenshotPath?: string;
};

const LIMITATIONS = [
  "Arbitrary recordings are not replayed.",
  "Only the authorized local demo origin can be opened automatically.",
  "Manual scenarios record notes and do not invent assertions.",
];

export async function runVerification(options: RunOptions = {}): Promise<VerificationResult> {
  const scenario = options.scenario ?? { kind: "demo-checkout" as const };
  if (scenario.kind === "manual") {
    return {
      status: "unsupported",
      summary: "Manual scenarios are not executed automatically.",
      checks: [
        {
          name: "manual-scenario",
          passed: false,
          detail: scenario.notes || "No automated assertions were provided.",
        },
      ],
      evidence: { consoleErrors: [] },
      limitations: LIMITATIONS,
    };
  }

  const origin = options.origin || scenario.origin || DEFAULT_DEMO_ORIGIN;
  assertAuthorizedDemoOrigin(origin);

  let browser: Browser | undefined;
  try {
    browser = await chromium.launch({ headless: true });
    const page = await browser.newPage();
    const consoleErrors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });

    await page.goto(origin, { waitUntil: "networkidle" });
    await page.getByTestId("add-aurora-lamp").click();
    await page.getByTestId("nav-cart").click();
    await page.getByTestId("go-checkout").click();
    await page.getByTestId("checkout-name").fill("Demo Buyer");
    await page.getByTestId("pay-now").click();

    const checkoutResponse = await page.waitForResponse(
      (res) => res.url().includes("/api/checkout") && res.request().method() === "POST",
      { timeout: 8000 },
    );
    const apiStatus = checkoutResponse.status();
    await page.waitForTimeout(300);
    const statusText = (await page.getByTestId("checkout-status").textContent()) || "";
    const currentUrl = page.url();

    if (options.screenshotPath) {
      await page.screenshot({ path: options.screenshotPath, fullPage: true });
    }

    const expectedStatus = scenario.expectedCheckoutStatus ?? 200;
    const checks = [
      {
        name: "checkout-visible",
        passed: currentUrl.includes("/checkout"),
        expected: "/checkout",
        actual: currentUrl,
      },
      {
        name: "checkout-api-status",
        passed: apiStatus === expectedStatus,
        expected: String(expectedStatus),
        actual: String(apiStatus),
      },
      {
        name: "console-error-cleared",
        passed: expectedStatus === 200 ? consoleErrors.length === 0 : consoleErrors.length > 0,
        expected: expectedStatus === 200 ? "no console error" : "console error present while bug exists",
        actual: consoleErrors.join(" | ") || "none",
      },
      {
        name: "visible-state",
        passed:
          expectedStatus === 200
            ? /order placed/i.test(statusText)
            : /failed/i.test(statusText),
        expected: expectedStatus === 200 ? "Order placed" : "Checkout failed",
        actual: statusText,
      },
    ];

    const passed = apiStatus === expectedStatus && checks[0].passed && checks[3].passed;
    return {
      status: passed ? "passed" : "failed",
      summary: passed
        ? `Checkout returned ${apiStatus} as expected.`
        : `Expected checkout ${expectedStatus}, actual ${apiStatus}.`,
      checks,
      evidence: {
        url: currentUrl,
        consoleErrors,
        apiStatus,
        screenshotPath: options.screenshotPath ?? null,
      },
      limitations: LIMITATIONS,
    };
  } catch (error) {
    return {
      status: "failed",
      summary: error instanceof Error ? error.message : "Verification failed",
      checks: [
        {
          name: "runner",
          passed: false,
          detail: error instanceof Error ? error.message : "unknown error",
        },
      ],
      evidence: { consoleErrors: [] },
      limitations: LIMITATIONS,
    };
  } finally {
    await browser?.close();
  }
}
