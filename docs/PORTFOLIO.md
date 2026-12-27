# Reprism as a portfolio project

Reprism has two entry points: a zero-backend public playground and a real local application. No subscription, paid account, hosted database, browser worker, or Chrome Web Store listing is needed for the playground.

## What is real and what is simulated

| Capability | Public playground | Local full-stack app |
| --- | --- | --- |
| Recording | Simulated clicks within the sample shop | Selected-tab capture through Chrome debugger and content script |
| Screenshot | Real local fixture screenshot, copied as a static asset | User-requested capture, reviewed before uploading |
| Reports | Deterministic sample in page memory | Authenticated, persisted Postgres report with private Storage |
| Sharing | URL fragment opens the public synthetic report | Hashed token, expiry, revocation and image access checks |
| Verification | Deterministic 500 → 200 result animation | Playwright runs the built-in checkout and stores results |
| Reset | Start over clears sample state | Explicit draft/report deletion |

The public demo makes no API calls and has no analytics. Only the theme preference is stored locally. No captured customer data or secrets ship with the demo. The screenshot is the local fixture checkout with empty fields. Links to GitHub leave the site. Public sample fragments contain no private tokens.

## Build and preview for free

```bash
pnpm build:portfolio
python3 -m http.server 4200 --directory dist/portfolio
```

Open http://127.0.0.1:4200. The build uses Node's standard library, copies only the allowlisted portfolio directory, and needs no Supabase or env files. For public builds, do not publish the Next.js app or the repository root. Upload only dist/portfolio. All asset links are relative, so repository subpaths work.

The Next.js home and /demo embed that same self-contained page in a full-window, titled iframe; /demo opens the sample report. The authenticated app stays at /app. A local-only link returns from the playground to the local workspace. On static hosts, the full-stack link opens installation instructions instead.

## Publication: GitHub Pages

Nothing has been deployed. When you choose to publish:

1. Commit the completed source to the public GitHub repository. The Pages workflow must be on its default branch for the manual Actions button to appear.
2. In repository Settings → Pages, choose GitHub Actions as the source.
3. Copy [pages-workflow.yml.example](pages-workflow.yml.example) to `.github/workflows/portfolio-pages.yml`. This is a manual-trigger template, not active configuration. It checks out the repo, installs Node 22, runs `node scripts/build-portfolio.mjs`, and uploads `dist/portfolio` with `actions/upload-pages-artifact`. Grant only `contents: read`, `pages: write`, and `id-token: write`; deploy with `actions/deploy-pages` using the `github-pages` environment. Pin reviewed action revisions when creating the workflow.
4. Commit and push the workflow to the default branch, then open Actions → Publish portfolio playground → Run workflow after approving publication. The expected project URL is https://shouryatuhar.github.io/Reprism/ (only valid after deployment).
5. Visit the nested URL, complete the demo, open its share link in a private window, and check mobile layout and image loading.

GitHub Pages is free for public repositories on GitHub Free: https://docs.github.com/en/pages/getting-started-with-github-pages/about-github-pages

## Publication: Cloudflare Pages

Alternative: create a free Pages project and use Direct Upload for the contents of `dist/portfolio`. Keep the supplied pages.dev subdomain; no paid domain or account upgrade is required. No Functions, bindings, secrets or backend are needed. Check current free limits before choosing it: https://developers.cloudflare.com/pages/platform/limits/ . Create or configure the account only after approval.

## Demo video plan (60–90 seconds)

- 0–10s: Explain the problem: “it doesn't work” lacks reproduction context.
- 10–25s: Public playground capture → failure → report. Say explicitly that this is a simulation.
- 25–50s: Record the actual local Chrome extension workflow and show private screenshot, console and request evidence.
- 50–65s: Create a real share link, open it anonymously, revoke it and show access denied.
- 65–80s: Run the local Playwright checkout before and after `DEMO_CHECKOUT_FIXED=1`; show both stored results.
- 80–90s: Show architecture and repository. Do not show env files, tokens or passwords. Record without music.

## Verification record

Before this pass: existing suite passed (13 tests); earlier full Chrome workflow also passed. After this pass: see docs/portfolio/VALIDATION.md for actual results and captures. The paid production beta document is archived, not implemented.
