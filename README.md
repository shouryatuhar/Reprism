# Reprism

**Stop sending “it doesn't work.”** Turn browser bugs into actionable reports.

Reprism is a personal software engineering project with two ways to explore it: a no-setup public playground, and a working local Chrome extension + Next.js + Supabase application. No paid services are required. Nothing is deployed by these instructions.

![Reprism public playground](docs/portfolio/public-desktop.png)

## Try the playground

```bash
node scripts/build-portfolio.mjs
python3 -m http.server 4200 --directory dist/portfolio
```

Open **http://127.0.0.1:4200**. No package install, env file, login, or Supabase needed for this static build. Start a sample recording, add the lamp, submit the broken checkout, build the report, inspect evidence, share the synthetic sample, apply the demo fix, and compare verification results. **Recording, sharing, and verification here are simulations.** The screenshot comes from the real local fixture. Reset makes the walkthrough repeatable.

[Free publication instructions](docs/PORTFOLIO.md) · [Testing and visual checks](docs/portfolio/VALIDATION.md) · [60–90 second video plan](docs/PORTFOLIO.md#demo-video-plan-6090-seconds)

The public playground is deployed through the [GitHub Pages workflow](.github/workflows/portfolio-pages.yml) at [shouryatuhar.github.io/Reprism](https://shouryatuhar.github.io/Reprism/) when Pages is enabled. The [Chrome Web Store draft](docs/CHROME_WEB_STORE.md) documents the separate extension package and its remaining hosted-backend blocker.

## What the local app actually does

- Explicit selected-tab recording: interaction timeline, console warnings/errors, failed request metadata, browser environment and screenshots you review.
- Authenticated projects and reports, report editing, search and filtering, private screenshots, Markdown/JSON export and GitHub issue drafts.
- Anonymous sharing with expiring, revocable tokens; screenshot access checks on each shared request.
- A Playwright checkout scenario that detects the intentional 500, then the fixed 200, and stores both runs.
- Draft recovery and idempotent report submission. Local tests exercise the actual Chrome extension.

## Architecture and stack

```mermaid
flowchart LR
    Visitor[Public visitor] --> Static[Static HTML / CSS / JS playground]
    Chrome[Chrome MV3 extension] --> API[Next.js / React / TypeScript API]
    Dashboard[Local React dashboard] --> API
    API --> Auth[Supabase Auth]
    API --> DB[Postgres + RLS]
    API --> Storage[Private Storage]
    API --> Runner[Local Playwright runner]
    Runner --> Shop[Controlled demo checkout]
```

The public demo has no backend dependency. The full-stack app uses pnpm workspaces, Turborepo, WXT, Zod, Supabase and Playwright. [ARCHITECTURE.md](ARCHITECTURE.md) explains capture, transaction and authorization boundaries. The earlier [production beta plan](PRODUCTION_BETA_PLAN.md) is archived documentation, not the project roadmap.

![Actual local report viewer](docs/portfolio/local-report-desktop.png)

## Local setup

Use Node.js 22 or newer, pnpm 10, Chrome 118 or newer, Docker, and Supabase CLI v3. The public site and its sample report also run without Supabase.

From the repository root:

```bash
pnpm install --frozen-lockfile
supabase start
supabase status
cp apps/web/.env.example apps/web/.env.local
cp apps/extension/.env.example apps/extension/.env
```

Fill both env files using the API URL and public key printed by Supabase. Copy the service role key into the web env file only. Use `http://127.0.0.1:3000` for both app URL settings and visit that same address throughout the email confirmation or password reset flow.

| Variable | Where | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Web | Supabase project API URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Web | Supabase publishable or legacy anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | Web server | Supabase secret or legacy service role key for shared reports and account deletion |
| `NEXT_PUBLIC_APP_URL` | Web | Canonical web origin used to create share links |
| `NEXT_PUBLIC_GOOGLE_AUTH_ENABLED` | Web | Set to `true` after the Google provider is configured |
| `GITHUB_REPO_URL` | Web | Optional default GitHub repository URL for issue drafts |
| `DEMO_TARGET_ORIGIN` | Web server | Loopback demo origin, defaults to `http://127.0.0.1:4173` |
| `REPRISM_VERIFY_DEMO` | Web server | Optional. Set to `0` to disable browser verification on a Node host |
| `VITE_SUPABASE_URL` | Extension | Same Supabase API URL as the web app |
| `VITE_SUPABASE_ANON_KEY` | Extension | Same public key as the web app |
| `VITE_APP_URL` | Extension | Web app origin for projects and report submission |
| `VITE_DEMO_TARGET_ORIGIN` | Extension | Set to the same origin as `DEMO_TARGET_ORIGIN` if using a different demo port |

Keep secret keys in server environment variables. Keep local env files out of source control.

Run the demo and web servers in separate terminals:

```bash
pnpm dev:demo
```

```bash
pnpm dev:web
```

- [Reprism web app](http://127.0.0.1:3000)
- [Static sample report](http://127.0.0.1:3000/demo)
- [Demo shop](http://127.0.0.1:4173)
- [Supabase Studio](http://127.0.0.1:54323)
- [Mailpit for confirmation and reset emails](http://127.0.0.1:54324)

`supabase start` applies migrations on a fresh local stack. On an existing stack, run `supabase db push` with CLI v3 to apply pending migrations locally without resetting data. The migrations create the private `attachments` bucket, restrict objects to the user’s path, create profiles when users sign up, and enforce project ownership through Row Level Security. Typed web access lives in `apps/web/lib/supabase/database.ts`.

## Record and submit

```bash
pnpm --filter @reprism/extension build
```

1. Create an account in the web app, confirm the Mailpit email, and create a project.
2. Open `chrome://extensions`, enable **Developer mode**, select **Load unpacked**, and choose `apps/extension/.output/chrome-mv3`. Rebuild and reload the extension after changing its env file.
3. Sign in with the same email and password in the extension. If you signed up with Google, set a password in Reprism **Settings** first.
4. Open the demo shop. Start recording on that tab, add the Aurora desk lamp, open the cart, proceed to checkout, and click **Pay now**. Checkout returns HTTP 500.
5. In the extension, click **Mark bug**. Use **Screenshot** to attach a picture if useful, then stop. Review and remove evidence as needed. Pick the project, fill in expected and actual behavior, and submit. Open the submitted report.
6. Use the report page to edit, share, export, or verify. Reports start private. A share link can expire and can be revoked. Copy the share link when creating it because only its hash is stored. GitHub export opens a draft for you to review and submit.

Recordings and drafts stay in the Chrome profile until you submit or discard them. Retry a failed submission from the existing draft so it reuses the submission ID. The report endpoint accepts up to 4 MB of JSON, including encoded screenshots. Each screenshot can be up to 1.5 MB.

### Extension permissions

| Permission | Purpose |
| --- | --- |
| `storage` | Persists the extension session and draft text. Evidence is stored locally in IndexedDB. |
| `tabs` and `activeTab` | Identify the selected tab and track navigation within that recording. |
| `debugger` | Collects console warnings and errors, failed request metadata, and user requested screenshots. Chrome displays a banner while attached. |
| `scripting` and host access | Runs interaction capture on HTTP and HTTPS pages, masks standard form controls for screenshots, and permits calls to the configured Reprism and Supabase origins. |

Capture stores selectors and actions without reading form field values, headers, cookies, or request bodies. It redacts recognized secrets from console and URL evidence. Screenshots can still include sensitive text rendered by the page, so review them before uploading. If DevTools prevents debugger attachment, close it and use **Reconnect**. Chrome can restrict capture on certain pages and frames.

## Verify the demo checkout

Install Playwright Chromium on the machine running Node and the demo shop:

```bash
pnpm --filter @reprism/test-runner exec playwright install chromium
```

Select **Verify** on a report recorded at the local demo shop. The runner performs the checkout in Chromium, checks the HTTP response and visible result, captures console errors, and saves the outcome to report history. With the intentional bug, expect a failed run with HTTP 500. To verify a fix, stop the demo server and restart it in fixed mode:

```bash
DEMO_CHECKOUT_FIXED=1 pnpm dev:demo
```

Rerun verification from the same report. A successful checkout returns HTTP 200 and displays **Order placed**. The CLI can run the same scenario and print JSON without saving to a report:

```bash
pnpm verify:demo
```

Automatic verification supports only this built-in scenario against a server-configured loopback origin. Reports for other sites can record an unsupported result. The real runner requires Node, Chromium, and the demo shop on the same machine. No hosted runner is configured.

## Developer commands

```bash
pnpm typecheck
pnpm lint
pnpm build
pnpm test
```

### Standalone portfolio check

With the static server on port 4200 and Playwright Chromium installed:

```bash
pnpm --filter @reprism/test-runner test:portfolio
```

This checks the full simulated walkthrough at desktop/mobile sizes and blocks backend/external requests. Captures are saved to `docs/portfolio`.

### Chrome end-to-end test

With local Supabase, Mailpit, and the Reprism web app running, install Playwright Chromium and build the configured extension as above. Leave the demo port free so the test can start and restart the shop in both checkout modes.

```bash
pnpm --filter @reprism/test-runner test:e2e
```

The test creates a local account, confirms it through Mailpit, records a bug in the real Chrome extension, submits and retries the report, checks anonymous sharing and revocation, and verifies the broken and fixed checkout. Chromium uses a disposable profile. The local test account and report remain in Supabase for inspection.

For alternate loopback ports, set `REPRISM_E2E_APP_URL` and `REPRISM_E2E_DEMO_ORIGIN` when starting the test. Match those origins in the web and extension env files before starting the app and building the extension. Add the alternate app callback URL to local Supabase Auth.

The pnpm workspace contains the Next.js app, WXT extension, local demo shop, shared schemas and export helpers, Playwright runner, and Supabase migrations. See [ARCHITECTURE.md](ARCHITECTURE.md) for data flow.

## Current limitations

The public walkthrough cannot record a visitor's browser, upload evidence or execute Playwright. Its links open one synthetic sample. Real capture requires the unpacked Chrome extension and local Supabase; verification supports the built-in checkout only, not arbitrary websites. Secret matching and input masking are best effort; review screenshots for visible sensitive data. No hosted backend, store release, payment system, or production hardening is claimed.

The new light-first UI uses a small lavender, mint and peach palette with an optional dark theme. The playground is standard HTML/CSS/JS with no external font or library requests. See [desktop/mobile captures](docs/portfolio) and [earlier implementation screenshots](design-review/after).
