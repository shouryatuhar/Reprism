> Archived planning document. The current project direction is a zero-cost portfolio demo plus the existing local full-stack app. Do not implement or deploy this plan. See docs/PORTFOLIO.md.

# Reprism production beta plan

Status: planning only. No production accounts, infrastructure, migrations or releases have been created by this plan. Local success does not establish cloud readiness.

## Scope and architecture

Start with an invited beta, one web deployment, one Supabase Cloud project and one isolated verification service. Browser extension → HTTPS API on Vercel → Supabase Auth / Postgres / private Storage. Web clients use session cookies; extension uses user bearer tokens. Public sample is synthetic and read-only. Vercel sends authenticated verification jobs to a private worker; the worker runs only a controlled checkout fixture inside its own container and returns bounded results. No user URLs are executed. Keep local development unchanged.

## Local versus production

- Local Docker Supabase, Mailpit, loopback origins and localhost redirects must become hosted Supabase, real SMTP and HTTPS origins. Hosted auth providers and email templates require separate configuration.
- Vercel needs monorepo build settings and production environment variables. The current verify route explicitly returns 503 on Vercel; the runner expects Chromium and a loopback shop on the same machine. A hosted web function cannot reach the developer's localhost.
- Extension builds currently embed public localhost settings and request broad host access and debugger permission. Rebuild for production origins and review permissions and disclosures.
- Existing private bucket, RLS and SQL migrations need validation on a clean hosted project. Local tests do not prove tenant isolation in cloud.
- Existing sample /demo is static, not a shared live report; onboarding points to unpacked extension installation. No production monitoring, usage dashboard or retention scheduler is configured.
- Review runtime request limits: the API accepts 4 MB JSON; confirm Vercel request limits and actual extension payloads. Lower client limits or use authenticated direct uploads if needed.

## Accounts and secrets

Create a Vercel team and project, Supabase organization and project, domain/DNS, SMTP provider and Chrome Web Store developer account. Create a Google Cloud project with billing and Cloud Run access for the worker, Artifact Registry and a restricted service account. Optionally configure Google OAuth credentials and an error tracking project. Enable MFA, restrict team access, set budgets and designate an incident owner. Store secrets in platform secret stores, never in Git or extension bundles.

### Web environment

| Variable | Production value |
| --- | --- |
| NEXT_PUBLIC_SUPABASE_URL | HTTPS project API URL |
| NEXT_PUBLIC_SUPABASE_ANON_KEY | Public publishable/anon key |
| SUPABASE_SERVICE_ROLE_KEY | Server only secret/service role key; privileged share and account operations |
| NEXT_PUBLIC_APP_URL | Canonical HTTPS web origin |
| NEXT_PUBLIC_GOOGLE_AUTH_ENABLED | false unless Google provider is configured |
| GITHUB_REPO_URL | Optional default issue destination |
| REPRISM_VERIFY_DEMO | 0 until secure worker integration ships |
| DEMO_TARGET_ORIGIN | Local only; never accept a client supplied URL in production |

Proposed worker settings (not implemented): server-only worker endpoint, audience and service identity; worker credential/identity configuration in secret manager. Do not expose worker credentials through NEXT_PUBLIC variables. Separate preview and production environments and keys.

### Extension build

VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY use the same public project settings; VITE_APP_URL is the canonical HTTPS web origin. Never include service role keys. VITE_DEMO_TARGET_ORIGIN is only for local demo recognition; remove or replace loopback assumptions for beta and explicitly identify the controlled verification scenario. All VITE values are public in the bundle.

## Deployment checklist

1. Create the hosted project and a separate staging environment. Review both SQL migrations in order. Link the CLI to the intended staging project, run a migration dry run, then apply after approval. Check migration history, private attachments bucket, file size and MIME restrictions, grants, RLS on every table and storage policies. Test with two users and anonymous access, including direct RPC calls. Back up before production migrations and rehearse restore.
2. Configure Auth Site URL to the canonical HTTPS origin and exact /auth/callback redirect allowlist. Configure custom SMTP, sender domain SPF/DKIM/DMARC, confirmation and recovery templates and rate limits. Test signup, confirmation, reset and expired links. Enable Google only after configuring provider credentials and its Supabase callback.
3. Import GitHub repo into Vercel, Next.js root apps/web, allow workspace source outside root, use pnpm and the lockfile. Set production variables and domain. Build preview with staging credentials; verify redirects and API access. Configure spend alerts. Deploy production only after review.
4. Implement worker integration before enabling verification. Use a private Cloud Run service with authenticated service identity, a pinned Playwright image, non-root execution, resource limits, request deadlines, concurrency cap and no persistent browser profile. Run fixture and browser together in the container on loopback. Use a controlled fixture version switch for failed/passed checks, never arbitrary URLs. Queue or return a bounded synchronous result; persist run state and handle timeouts/retries idempotently. Authenticate and authorize report ownership in web before dispatch; sign job identity and reject replay. Keep worker unreachable anonymously. Do not deploy the existing local runner unchanged.
5. Package the production extension, inspect manifest and zip contents, test against staging. Submit privately to named testers after policy review. Publish only after security and smoke gates pass.

## Security gates

- Replace loopback hostname check with an exact server-controlled fixture origin and fixed paths. Reject URL credentials, redirects and all other network destinations. Block external subresources, WebSockets and service workers; enforce network egress isolation including metadata/private networks. The current hostname allowlist permits arbitrary localhost ports; browser request routing alone is not an isolation boundary.
- Enforce per-user rate limits, quotas, job timeouts and concurrency. Ensure browser processes are cleaned up on cancellation. Never pass user scripts, selectors or URLs to the worker. Limit result size and sanitize errors. Protect worker identity and rotate credentials.
- Audit RLS and RPC privileges with hostile cross-user requests. Current authenticated table grants and finish_verification RPC allow direct client writes to verification state: move authoritative result/status updates to a trusted server role and prevent client forgery before beta. Validate all RPC inputs and enforce ownership independently.
- Review wildcard API CORS and cookie CSRF controls; restrict origins where applicable, require bearer auth for extension requests and protect cookie mutations. Add request size/rate limits at ingress. Do not expose raw exceptions or tokens in responses or logs.
- Secret regexes cannot reliably redact arbitrary secrets or screenshot pixels. Default to explicit capture, mask inputs, strip request bodies/headers, review screenshots before upload and warn about visible page data. Restrict access and test sanitization on both ingestion and edit paths.
- Share tokens are bearer links. Use HTTPS, no-store and no-referrer, redact tokens from logs, support expiry/revocation and verify access again for every image. Avoid third-party scripts on shared pages.
- Define retention with users before launch: propose 30 days for beta evidence, notify users, allow deletion and export. Implement scheduled deletion of rows and storage objects, orphan cleanup and retries. Verify account/project/report deletion, storage removal and backup retention; existing manual deletion alone is not a retention policy.

## Monitoring and beta operations

Enable Vercel function logs and Supabase Auth/database logs with restricted access. Add error monitoring with request IDs and scrubbed payloads; disable session replay and sensitive request collection. Track aggregate events for signup, project creation, successful submission, share creation and verification outcome without report content, URLs or tokens. Set alerts for errors, worker failures and storage spend. Document incident response, key rotation and rollback to previous web/extension versions.

## Sample and onboarding

The existing /demo describes a seeded example; publish a synthetic read-only sample with no private evidence or live share token. Keep the real sharing path separately tested. Existing /app/onboarding guides project creation and unpacked installation; update production instructions to the private store listing and explain extension password sign-in, recording consent, screenshot review and submission. Show clear next steps after signup.

## Chrome Web Store

Register and pay the developer fee. Build with production public settings using pnpm --filter @reprism/extension build, zip the contents of apps/extension/.output/chrome-mv3 with manifest.json at the root. Remove development origins and debug artifacts. Narrow host permissions to optional per-site grants where feasible; justify debugger, tabs, scripting and storage individually. Debugger permission is sensitive and can trigger review; test any permission changes against capture. Supply icons, screenshots, support contact, privacy policy URL, data use disclosures and reviewer instructions. Choose Private distribution and specify tester Google accounts. Review applies even to private items. Keep a versioned zip and rollback package.

## Production smoke gate

Use dedicated staging accounts and synthetic data. Check signup and email confirmation, login/reset, project creation, store installation, recording/pause/resume, failed checkout, screenshot review, submission retry, dashboard evidence, export, anonymous share, revocation and deletion. Verify cross-user denial and expired links. Exercise failed and passing controlled worker runs and confirm only trusted results mark reports verified. Test worker outage, timeouts, rate limits and blocked destinations. Check public sample and onboarding on desktop/mobile. Confirm logs contain no secrets. Run local typecheck, lint, build and E2E before release; repeat cloud smoke after approved deployment. Stop rollout on failed security checks.

## Costs and risks

Indicative USD per month for low traffic: Vercel Pro $20 base, Supabase Pro $25 base, Cloud Run usage roughly $0–20 for light on-demand runs plus image storage and egress, SMTP and monitoring $0–20 each depending on volume. Budget roughly $45–105/month before overages, domain and taxes. A separate staging project can add Supabase compute costs. Domain typically billed annually; Chrome registration is a one-time fee shown at signup. Set spend alerts; screenshots, egress and browser runtime drive variable costs. Verify prices before purchase: https://vercel.com/pricing ; https://supabase.com/pricing ; https://cloud.google.com/run/pricing .

## Manual actions

1. Choose domain, beta testers, retention period and budget; create accounts and enable MFA.
2. Create staging and production Supabase projects, configure SMTP and redirects, and review migration dry runs. Supply credentials through secret managers.
3. Create Vercel project and worker cloud project, configure billing, IAM, secrets and budgets. Approve deployment after security gates and worker integration are complete.
4. Register Chrome developer account, prepare listing and privacy policy, upload reviewed zip, select private testers and submit for review.
5. Run staging and production smoke checks with synthetic accounts; approve beta invitations only after passing.

## Deferred

Billing, teams, arbitrary site replay, AI diagnosis, enterprise SSO, advanced analytics and multi-region infrastructure. Keep local workflow and existing API behavior available while adding production integration behind explicit configuration.

## References

- https://developer.chrome.com/docs/webstore/register
- https://developer.chrome.com/docs/webstore/cws-dashboard-distribution
- https://supabase.com/docs/guides/deployment/database-migrations
- https://supabase.com/docs/guides/auth/redirect-urls
- https://cloud.google.com/run/docs/authenticating/service-to-service
