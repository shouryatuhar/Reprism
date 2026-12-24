# Reprism PRD

**Tagline:** Every bug has a story. Reproduce it.
**Supporting line:** Capture what happened. Understand why. Prove the fix.

## Problem

Bug reports often lack the evidence needed to reproduce a failure: steps, console errors, failed requests, screenshots, and environment. Reprism records a session on a chosen tab, turns it into a structured report, and lets a developer share, export, and verify it.

## Users

Developers and QA who file bugs, and teammates who need to reproduce them. Reports are private by default.

## Vertical slice

1. Chrome extension captures a bug on the selected tab during an explicit recording session.
2. User submits a structured report.
3. Report appears in the authenticated web dashboard and can be viewed.
4. Report can be shared with an unguessable token and opened without login.

## Later in this release

Edit reports, Markdown and GitHub-issue export, share revocation, demo target, Playwright verification, polish, tests, and setup docs.

## Product surfaces

- Public: `/`, `/login`, `/signup`, `/demo`, `/privacy`, `/terms`, `/r/[shareToken]`
- App: `/app`, projects, report viewer/editor, verification, settings, onboarding
- Extension: auth, project selection, recording controls, evidence review, submit

## Capture rules

Capture only during an explicit session on the selected tab: clicks, navigation, form submits, element identifiers, timestamps. Never typed field values or passwords. Console errors/warnings. Failed network requests with method, status, sanitized URL, duration when available. Browser, OS, viewport, sanitized URL. Screenshots reviewed before upload.

## Privacy

Never store passwords, cookies, auth headers, bearer tokens, API keys, typed values, session tokens, or request/response bodies by default. Sanitize URLs. Redact secrets in console messages. Private storage, signed URLs, RLS. Share tokens hashed. Data deletion.

## Verification

Do not claim arbitrary recordings replay perfectly. The supported scenario is the local demo target. Structured pass/fail with real evidence. Arbitrary reports may define a simple manual scenario. No always-pass tests. No AI-hallucinated assertions. No arbitrary user JavaScript. No unrestricted server requests to internal networks.

## Out of scope

Paid AI APIs, fake AI, invented testimonials or stats, microservices, paid infrastructure, Chrome Web Store publish, production deploy.

## Future

Report JSON is structured so a later coding-agent integration can consume it. A future interface is defined only. No pretended integrations.
