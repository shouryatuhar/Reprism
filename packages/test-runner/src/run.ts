import { chromium, type Browser } from "playwright";
import {
  DEFAULT_DEMO_ORIGIN,
  sanitizeConsoleMessage,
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
  const authorized = assertAuthorizedDemoOrigin(origin);

  let browser: Browser | undefined;
  try {
    browser = await chromium.launch({ headless: true, timeout: 10_000 });
    const context = await browser.newContext({ serviceWorkers: "block" });
    await context.route("**/*", (route) => {
      if (new URL(route.request().url()).origin !== authorized.origin) return route.abort();
      return route.continue();
    });
    const page = await context.newPage();
    page.setDefaultTimeout(5_000);
    page.setDefaultNavigationTimeout(5_000);
    const consoleErrors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.length < 20 && consoleErrors.push(sanitizeConsoleMessage(msg.text()));
    });

    await page.goto(authorized.origin, { waitUntil: "domcontentloaded" });
    await page.getByTestId("add-aurora-lamp").click();
    await page.getByTestId("nav-cart").click();
    await page.getByTestId("go-checkout").click();
    await page.getByTestId("checkout-name").fill("Demo Buyer");
    const [checkoutResponse] = await Promise.all([
      page.waitForResponse(
        (res) => res.url() === `${authorized.origin}/api/checkout` && res.request().method() === "POST",
        { timeout: 8_000 },
      ),
      page.getByTestId("pay-now").click(),
    ]);
    const apiStatus = checkoutResponse.status();
    const status = page.getByTestId("checkout-status");
    await status.filter({ hasText: /Order placed|Checkout failed/ }).waitFor({ state: "visible" });
    const statusText = (await status.textContent()) || "";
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

    const passed = checks.every((check) => check.passed);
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
      summary: error instanceof Error ? error.message.slice(0, 2000) : "Verification failed",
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
