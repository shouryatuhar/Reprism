# Reprism

Every bug has a story. Reproduce it.

Capture what happened. Understand why. Prove the fix.

Reprism records a bug on a selected browser tab during an explicit session, stores a structured report, and lets you view, share, export, and verify it.

## Features

- Chrome extension capture: clicks, navigation, form submits, console errors/warnings, failed requests, screenshots, browser metadata
- Structured reports with expected/actual behavior, severity, and status
- Authenticated dashboard, projects, report viewer and editor
- Unguessable share links with revocation
- Markdown, JSON, and GitHub issue draft URL export
- Local demo target with a deliberate checkout failure
- Playwright verification for the supported demo scenario

## Architecture

TypeScript monorepo (pnpm + Turborepo).

- `apps/web` — Next.js App Router, route handlers, Supabase Auth
- `apps/extension` — Manifest V3 via WXT
- `apps/demo-target` — local buggy shop
- `packages/shared` — Zod schemas, sanitization, export helpers
- `packages/test-runner` — Playwright verification
- `supabase` — migrations, RLS, storage policies

See `ARCHITECTURE.md`.

## Stack

Next.js, React, Tailwind, Supabase Auth/Postgres/Storage, WXT, Playwright, Vitest.

## Structure

```
apps/web
apps/extension
apps/demo-target
packages/shared
packages/test-runner
supabase/migrations
```

## Prerequisites

- Node.js 22+
- pnpm 10+
- Docker (for local Supabase)
- Chrome or Chromium
- Supabase CLI

On some Linux VMs, Docker bridge forwarding is blocked by `iptables-legacy` (`FORWARD` policy `DROP`). If `supabase start` fails with a database timeout, run `sudo iptables-legacy -P FORWARD ACCEPT` and retry.

## Install

```bash
pnpm install
```

## Environment variables

Copy `.env.example` values into `apps/web/.env.local` and `apps/extension/.env`.

| Name | Where | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | web | Supabase API URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | web | Public anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | web server only | Share-page lookup and account deletion |
| `NEXT_PUBLIC_APP_URL` | web | Public app origin |
| `DEMO_TARGET_ORIGIN` | web | Authorized verification origin |
| `VITE_SUPABASE_URL` | extension | Supabase API URL |
| `VITE_SUPABASE_ANON_KEY` | extension | Public anon key |
| `VITE_APP_URL` | extension | Dashboard/API origin |

Never commit real secrets. Never put the service-role key in the extension.

If these variables are missing, the marketing site still builds. Auth, dashboard, uploads, and sharing stay blocked until Supabase is configured.

## Supabase setup

```bash
supabase start
supabase status
```

Copy the API URL, anon key, and service role key into the env files above. Local defaults:

- API: `http://127.0.0.1:54321`
- Studio: `http://127.0.0.1:54323`
- Mailpit: `http://127.0.0.1:54324`

Migrations live in `supabase/migrations`. `supabase start` applies them. The `attachments` bucket is private. Storage policies allow a user to read and write only objects under `{user_id}/`. Profile pictures use `{user_id}/avatar` in that bucket. No schema change is required.

## Auth, email, and Google

Auth routes: `/login`, `/signup`, `/forgot-password`, `/reset-password`, `/verify-email`, `/auth/callback`. `/reset` redirects to `/forgot-password`.

Local email confirmation and password reset messages go to Mailpit at `http://127.0.0.1:54324`. After `supabase start`, open that inbox to confirm a new account or finish a reset.

Callback URLs to allow in Supabase Auth:

- Local: `http://127.0.0.1:3000/auth/callback` and `http://localhost:3000/auth/callback`
- Production: `https://<your-domain>/auth/callback`

Google OAuth is implemented with `signInWithOAuth`, but it is not enabled until you add credentials:

1. Create a Google OAuth client.
2. Set the authorized redirect URI to `http://127.0.0.1:54321/auth/v1/callback` locally, or `https://<project-ref>.supabase.co/auth/v1/callback` in production.
3. Set `SUPABASE_AUTH_EXTERNAL_GOOGLE_CLIENT_ID` and `SUPABASE_AUTH_EXTERNAL_GOOGLE_SECRET`.
4. Set `[auth.external.google] enabled = true` in `supabase/config.toml`, then restart Supabase.

Until those credentials exist, the Google button shows that Google sign-in is not configured. Do not treat Google login as working before that setup.

Production email delivery also needs a real SMTP provider in the hosted Supabase project. Local delivery uses Mailpit only.

## Run

```bash
pnpm install
supabase start
pnpm --filter @reprism/demo-target dev
pnpm --filter @reprism/web dev
```

- Web: http://127.0.0.1:3000
- Demo target: http://127.0.0.1:4173

Root `pnpm dev` starts workspace dev tasks, including the demo target and web app. Start Supabase separately.

## Extension

```bash
pnpm --filter @reprism/extension build
```

1. Open `chrome://extensions`
2. Enable Developer mode
3. Load unpacked: `apps/extension/.output/chrome-mv3`

Sign in with the same account as the dashboard. Create a project first. Open the demo target, start recording, reproduce checkout, mark the bug, review screenshots, submit.

The debugger permission is used only during a recording session to read console errors and failed requests. Chrome shows a debug banner while it is attached. Typed values and passwords are not recorded.

## Verification

Start the demo target, then from a signed-in report click Verify. The runner opens only `http://127.0.0.1:4173`.

Expected checkout status is 200. The unfixed demo returns 500, so a run fails with that evidence.

To fix the demo bug and rerun successfully:

```bash
DEMO_CHECKOUT_FIXED=1 pnpm --filter @reprism/demo-target dev
```

Then run verification again. Arbitrary recordings are not replayed. Manual scenarios are stored as unsupported.

```bash
pnpm verify:demo
```

## Tests

```bash
pnpm test
pnpm typecheck
pnpm lint
pnpm build
```

Install Playwright Chromium once if needed:

```bash
pnpm --filter @reprism/test-runner exec playwright install chromium
```

## Root commands

- `pnpm install`
- `pnpm dev`
- `pnpm build`
- `pnpm lint`
- `pnpm typecheck`
- `pnpm test`

## Deployment

Do not treat this README as a publish step.

- Vercel: set the web env vars, root `apps/web`, and keep `SUPABASE_SERVICE_ROLE_KEY` server-only.
- Supabase: apply `supabase/migrations`, confirm the private `attachments` bucket and RLS policies, set Auth site URL to the deployed origin.
- Chrome Web Store: `pnpm --filter @reprism/extension build`, zip `apps/extension/.output/chrome-mv3`, upload manually. This repository does not publish the extension.

## Known limitations

- Automated verification supports the local demo checkout scenario only.
- Console and network capture require the debugger permission and can conflict with open DevTools.
- Service worker suspension can pause a session; resume from the popup.
- Share pages need the service-role key on the server.
- Local Supabase requires Docker.
