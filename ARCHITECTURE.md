# Reprism architecture

TypeScript monorepo. pnpm workspaces and Turborepo. No microservices.

## Public portfolio mode

`apps/web/public/portfolio` is a standalone HTML/CSS/JS walkthrough. `scripts/build-portfolio.mjs` copies only this directory into `dist/portfolio`. It makes no API calls. The Next.js home and sample routes embed the same page in a titled, full-window iframe, keeping the local authenticated application independent. The public sample share uses a URL fragment and no private token. The paid beta plan is archived.

## Packages

| Path | Role |
| --- | --- |
| `apps/web` | Next.js App Router UI, route handlers, Supabase Auth |
| `apps/extension` | Manifest V3, React popup, service worker, content script |
| `apps/demo-target` | Local buggy shop used for capture and Playwright |
| `packages/shared` | Types, Zod schemas, constants, sanitization, Markdown/JSON export |
| `packages/test-runner` | Playwright verification against the authorized demo origin |
| `supabase` | Migrations, RLS, storage policies, seed |

## Data flow

1. User signs in on the web app or extension (same Supabase account).
2. Extension starts an explicit recording session on the selected tab.
3. Content script records interactions. Service worker records console and failed network via `chrome.debugger`.
4. The service worker serializes capture writes and stores evidence in IndexedDB. Draft fields and the extension session live in `chrome.storage`.
5. Extension posts a Zod-validated payload to `POST /api/reports` with the user JWT.
6. The API stages screenshots in private Storage. The database inserts the report, evidence, and attachment references in one transaction, using the capture ID to make retries safe.
7. Dashboard reads via RLS. Share links store a SHA-256 hash of an unguessable token. `/r/[shareToken]` resolves on the server.

## Auth and access

Supabase Auth (email/password, session cookies on web, stored session on extension). RLS on every table. Service-role key stays server-only. Internal IDs are not authorization. Share tokens are hashed.

## Storage

Private bucket `attachments`. The dashboard uses signed URLs. Each screenshot request for a shared report validates the share token and expiry again before reading the object.

## Verification

`packages/test-runner` opens only `DEMO_TARGET_ORIGIN` (default `http://127.0.0.1:4173`). It runs the built-in checkout steps and checks the page, checkout response, visible result, and console errors. The Node route persists each result on `verification_runs`. See the README for supported hosts and how to run the demo.

## Local without hosted credentials

If Supabase env vars are missing, the app still builds. Local development uses `supabase start` (Docker). Setup is documented in README. Secrets are never committed.

## Future agent interface

`packages/shared` exports `CodingAgentReport` and `CodingAgentConsumer`. No implementation ships in this release.
