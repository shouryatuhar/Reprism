# Implementation plan

Ship the vertical slice first, then verification and polish.

## 1. Foundations

- pnpm workspace, Turborepo, TypeScript
- `packages/shared`: schemas, sanitization, export helpers
- Supabase migrations, RLS, storage, seed
- `.env.example` files, no secrets

## 2. Vertical slice

- Web auth, projects, dashboard, report view, share page
- Extension: session recording, evidence review, submit
- Report appears in dashboard; share token opens without login

## 3. Remaining product

- Edit, Markdown, JSON, GitHub issue URL, revocation
- Demo target with stable `data-testid`s
- Playwright verification and history
- Onboarding, settings, privacy, marketing, design system, icons

## 4. Verify

- Vitest for schemas, sanitization, access, share, verification parsing
- Typecheck and build web + extension
- Run the product locally; fix failures

## 5. Docs and PR

- README with setup, run, extension load, verification, deploy notes
- Pull request with implementation report
