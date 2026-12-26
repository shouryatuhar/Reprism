import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { setTimeout as delay } from "node:timers/promises";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const app = new URL(process.env.REPRISM_E2E_APP_URL || "http://127.0.0.1:3000");
const demo = new URL(process.env.REPRISM_E2E_DEMO_ORIGIN || "http://127.0.0.1:4173");
const mail = "http://127.0.0.1:54324";
for (const target of [app, demo]) assert.equal(target.hostname, "127.0.0.1", "E2E runs against local services only");

const root = fileURLToPath(new URL("../../../", import.meta.url));
const extension = path.join(root, "apps/extension/.output/chrome-mv3");
const profile = await mkdtemp(path.join(tmpdir(), "reprism-chrome-"));
const id = crypto.randomUUID().slice(0, 8);
const email = `reprism-e2e-${id}@example.com`;
const password = `Reprism-e2e-${crypto.randomUUID()}!`;
const sampleInput = `uncaptured-input-${id}`;
const title = `Checkout failure ${id}`;
let shopProcess;
let browser;
let guest;

async function until(source, description, timeout = 25_000) {
  const deadline = Date.now() + timeout;
  while (Date.now() < deadline) {
    const value = await source();
    if (value) return value;
    await delay(200);
  }
  throw new Error(`Timed out waiting for ${description}`);
}

async function startShop(fixed) {
  const child = spawn(process.execPath, [path.join(root, "apps/demo-target/server.mjs")], {
    stdio: ["ignore", "pipe", "pipe"],
    env: { ...process.env, PORT: demo.port, HOST: demo.hostname, DEMO_CHECKOUT_FIXED: fixed ? "1" : "0" },
  });
  shopProcess = child;
  let stdout = "";
  let stderr = "";
  child.stdout.on("data", (chunk) => { stdout += chunk; });
  child.stderr.on("data", (chunk) => { stderr += chunk; });
  await until(() => {
    if (child.exitCode !== null) throw new Error(`Demo shop could not start on ${demo.origin}: ${stderr.trim()}`);
    return stdout.includes("Reprism demo target");
  }, "demo shop");
}

async function stopShop() {
  if (!shopProcess || shopProcess.exitCode !== null || shopProcess.signalCode !== null) return;
  const closed = once(shopProcess, "close");
  shopProcess.kill("SIGTERM");
  await closed;
}

async function confirmEmail(page) {
  const message = await until(async () => {
    const messages = await fetch(`${mail}/api/v1/messages`).then((response) => response.json());
    return messages.messages?.find((item) => item.To?.some((recipient) => recipient.Address === email));
  }, "confirmation email in Mailpit");
  const data = await fetch(`${mail}/api/v1/message/${message.ID}`).then((response) => response.json());
  const href = await page.evaluate((html) => {
    const document = new DOMParser().parseFromString(html, "text/html");
    return document.querySelector("a")?.getAttribute("href");
  }, data.HTML);
  assert.ok(href, "Confirmation email contains a link");
  const target = new URL(href);
  assert.ok(["127.0.0.1", "localhost"].includes(target.hostname) && target.protocol === "http:");
  await page.goto(target.href);
}

async function runVerify(page, reportId, status, apiStatus) {
  const pending = page.waitForResponse((response) => (
    new URL(response.url()).pathname === `/api/reports/${reportId}/verify`
      && response.request().method() === "POST"
  ), { timeout: 45_000 });
  await page.getByRole("button", { name: "Run checkout verification" }).click();
  const response = await pending;
  const result = await response.json();
  assert.ok(response.ok(), result.error);
  assert.equal(result.status, status, result.summary);
  assert.equal(result.evidence.apiStatus, apiStatus, JSON.stringify(result));
  await page.getByRole("heading", { name: status, exact: true }).waitFor();
}

try {
  const health = await fetch(new URL("/api/health", app)).then((response) => response.json());
  assert.equal(health.supabaseConfigured, true, "Start Reprism with local Supabase configured");
  await startShop(false);
  browser = await chromium.launchPersistentContext(profile, {
    channel: "chromium",
    headless: true,
    args: [`--disable-extensions-except=${extension}`, `--load-extension=${extension}`],
  });
  browser.setDefaultTimeout(40_000);

  const web = browser.pages()[0] ?? await browser.newPage();
  await web.goto(new URL("/signup", app).href);
  await web.locator('input[name="name"]').fill("Reprism local E2E");
  await web.locator('input[name="email"]').fill(email);
  await web.locator('input[name="password"]').fill(password);
  await web.locator('input[name="confirm"]').fill(password);
  await web.locator('input[name="consent"]').check();
  await web.getByRole("button", { name: "Create account" }).click();
  await web.waitForURL("**/verify-email?**");
  await confirmEmail(web);
  await web.waitForURL("**/app/onboarding");
  await web.getByRole("link", { name: "Create a project" }).click();
  await web.getByLabel("Name").fill(`Checkout E2E ${id}`);
  await web.getByLabel("Website").fill(demo.origin);
  await web.getByRole("button", { name: "Create project" }).click();
  await web.waitForURL(/\/app\/projects\/[\da-f-]{36}$/);
  console.log("Passed: signup, local email confirmation, and project creation");

  const worker = browser.serviceWorkers()[0] ?? await browser.waitForEvent("serviceworker");
  const extensionId = new URL(worker.url()).host;
  const popup = await browser.newPage();
  const popupUrl = `chrome-extension://${extensionId}/popup.html`;
  await popup.goto(popupUrl);
  await popup.getByLabel("Email").fill(email);
  await popup.getByLabel("Password").fill(password);
  await popup.getByRole("button", { name: "Sign in" }).click();
  await popup.getByRole("button", { name: "Start recording" }).waitFor();

  const shop = await browser.newPage();
  await shop.goto(demo.origin);
  await shop.getByTestId("add-aurora-lamp").waitFor();
  await shop.bringToFront();
  // The popup is driven through its real extension page while the shop stays the active tab.
  await popup.getByRole("button", { name: "Start recording" }).evaluate((button) => button.click());
  await popup.getByText("RECORDING", { exact: true }).waitFor();
  await popup.getByRole("button", { name: "Pause", exact: true }).click();
  await popup.getByText("PAUSED", { exact: true }).waitFor();
  await popup.getByRole("button", { name: "Resume", exact: true }).click();
  await popup.getByText("RECORDING", { exact: true }).waitFor();

  await shop.getByTestId("add-aurora-lamp").click();
  await shop.getByTestId("nav-cart").click();
  await shop.getByTestId("go-checkout").click();
  await shop.getByTestId("checkout-name").fill(sampleInput);
  await shop.getByTestId("pay-now").click();
  await shop.getByText("Checkout failed (500)", { exact: true }).waitFor();

  await popup.getByText(/1 requests/).waitFor();
  await popup.getByRole("button", { name: "Mark bug" }).click();
  await popup.getByRole("button", { name: "Screenshot", exact: true }).click();
  await popup.getByText(/1 screenshots/).waitFor();
  await popup.getByRole("button", { name: "Stop", exact: true }).click();
  await popup.getByLabel("Title").fill(title);
  await popup.getByLabel("Expected").fill("The order is placed and checkout returns 200.");
  await popup.getByLabel("Actual").fill("Checkout returns 500.");
  await popup.reload();
  await until(async () => (await popup.getByLabel("Title").inputValue()) === title, "saved draft after reopening the popup");
  const submission = popup.waitForRequest((request) => (
    new URL(request.url()).pathname === "/api/reports" && request.method() === "POST"
  ));
  await popup.getByRole("button", { name: "Submit report" }).click();
  const reportPayload = (await submission).postDataJSON();
  const reportLink = popup.getByRole("link", { name: "Open dashboard report" });
  await reportLink.waitFor();
  const reportUrl = await reportLink.getAttribute("href");
  const reportId = new URL(reportUrl).pathname.split("/").at(-1);
  await web.goto(reportUrl);
  await web.getByRole("heading", { name: title }).waitFor();
  const retry = await web.request.post(new URL("/api/reports", app).href, { data: reportPayload });
  assert.equal(retry.status(), 200);
  assert.deepEqual(await retry.json(), { id: reportId, duplicate: true });
  const reportResponse = await web.request.get(new URL(`/api/reports/${reportId}`, app).href);
  assert.ok(reportResponse.ok());
  const bundle = await reportResponse.json();
  assert.equal(bundle.steps.some((step) => step.action === "submit"), true);
  assert.equal(bundle.steps.some((step) => step.action === "mark"), true);
  assert.equal(bundle.consoleEvents.some((event) => event.message.includes("Checkout failed 500")), true);
  assert.equal(bundle.networkEvents.some((event) => event.method === "POST" && event.status === 500), true);
  assert.equal(bundle.report.browser_metadata.viewport.width > 0, true);
  assert.equal(bundle.attachments.length, 1);
  assert.equal(JSON.stringify(bundle).includes(sampleInput), false);
  const ownerImage = await web.request.get(bundle.attachments[0].url);
  assert.ok(ownerImage.ok());
  assert.match(ownerImage.headers()["content-type"], /^image\/png/);
  console.log("Passed: Chrome extension auth, pause/resume, capture, draft recovery, submission retry, dashboard evidence, and private screenshot");

  guest = await chromium.launch();
  const shared = await guest.newPage();
  const privateReport = await shared.request.get(new URL(`/api/reports/${reportId}`, app).href);
  assert.equal(privateReport.status(), 401);
  await web.getByLabel("Link expiration").selectOption("7");
  await web.getByRole("button", { name: "Create share link" }).click();
  const shareField = web.getByRole("textbox", { name: "Share link", exact: true });
  await shareField.waitFor();
  const shareUrl = await shareField.inputValue();
  await shared.goto(shareUrl);
  await shared.getByRole("heading", { name: title }).waitFor();
  const image = await shared.getByAltText("Recorded browser screenshot").getAttribute("src");
  const sharedImageUrl = new URL(image, shareUrl).href;
  assert.equal((await shared.request.get(sharedImageUrl)).status(), 200);
  web.once("dialog", (dialog) => dialog.accept());
  await web.getByRole("button", { name: "Revoke all links" }).click();
  await web.getByText("All share links revoked.").waitFor();
  assert.equal((await shared.request.get(shareUrl)).status(), 404);
  assert.equal((await shared.request.get(sharedImageUrl)).status(), 404);
  console.log("Passed: private by default, anonymous sharing, shared screenshot, and revocation");

  await web.getByRole("link", { name: "Verify", exact: true }).click();
  await runVerify(web, reportId, "failed", 500);
  console.log("Passed: verification detects the intentional checkout failure (HTTP 500)");
  await stopShop();
  await startShop(true);
  await runVerify(web, reportId, "passed", 200);
  const updated = await web.request.get(new URL(`/api/reports/${reportId}`, app).href).then((response) => response.json());
  assert.equal(updated.report.status, "verified");
  assert.deepEqual(updated.runs.map((run) => run.status), ["passed", "failed"]);
  console.log("Passed: verification detects the fix (HTTP 200) and preserves both runs in report history");
  console.log(`Report: ${reportUrl}`);
} finally {
  await guest?.close();
  await browser?.close();
  await stopShop();
  await rm(profile, { recursive: true, force: true });
}
