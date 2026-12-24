# Reprism architecture

TypeScript monorepo. pnpm workspaces and Turborepo. No microservices.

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
4. Capture lives in IndexedDB until submit. Preferences and session live in `chrome.storage`.
5. Extension posts a Zod-validated payload to `POST /api/reports` with the user JWT.
6. Web stores the report in Postgres, screenshots in private Storage.
7. Dashboard reads via RLS. Share links store a SHA-256 hash of an unguessable token. `/r/[shareToken]` resolves on the server.

## Auth and access

Supabase Auth (email/password, session cookies on web, stored session on extension). RLS on every table. Service-role key stays server-only. Internal IDs are not authorization. Share tokens are hashed.

## Storage

Private bucket `attachments`. Signed URLs for viewing. Size limits on upload.

## Verification

`packages/test-runner` opens only `DEMO_TARGET_ORIGIN` (default `http://127.0.0.1:4173`). It runs configured actions, checks URL or visible state, API response, and whether the console error remains. Results persist on `verification_runs`.

## Local without hosted credentials

If Supabase env vars are missing, the app still builds. Local development uses `supabase start` (Docker). Setup is documented in README. Secrets are never committed.

## Future agent interface

`packages/shared` exports `CodingAgentReport` and `CodingAgentConsumer`. No implementation ships in this release.
