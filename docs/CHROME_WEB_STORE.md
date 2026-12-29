# Chrome Web Store release draft

**Current state:** The ZIP produced by `pnpm build:store-preview` is an unconfigured review artifact. It has no localhost or hosted Supabase credentials and cannot sign in or submit reports. Do not upload or publish it as a working extension. A real Store candidate requires a hosted Supabase project and a hosted Next.js API, neither of which is configured here.

## Build configuration

Local development keeps using `apps/extension/.env`. Store packaging uses the separate WXT `store` mode and `scripts/package-extension.mjs`. The preview supplies an unmistakable `.invalid` origin and placeholder key, then replaces the real popup with a static unconfigured notice and removes its unused SDK bundle. The script checks the ZIP inputs for local project URLs and secret patterns, validates the MV3 manifest and icons, and zips files with `manifest.json` at the ZIP root. ZIPs are written to ignored `release/`.

```bash
pnpm build:store-preview
```

After the hosted services exist, supply these values in the shell and run `pnpm build:store`:

| Variable | Required value |
| --- | --- |
| `VITE_SUPABASE_URL` | HTTPS API origin of your Supabase Cloud project |
| `VITE_SUPABASE_ANON_KEY` | That project's publishable key or legacy anon JWT; never a service role key |
| `VITE_APP_URL` | HTTPS origin of the deployed Next.js app with `/api/projects` and `/api/reports` |

`apps/extension/store.env.example` is a reference, not a credential file loaded by the build. The static GitHub Pages playground cannot be used as `VITE_APP_URL`. The Store build disables the local demo verification origin. Test sign-in, report submission, and report viewing against the hosted app before considering the configured ZIP for submission.

## Manifest permission review

| Permission or scope | Why it remains |
| --- | --- |
| `storage` | Supabase session and report draft metadata in Chrome local storage; captured evidence stays in extension IndexedDB until submission or discard. |
| `scripting` | Injects capture code into a tab that predates installation and temporarily masks standard form controls while taking a user-requested screenshot. |
| `debugger` | Attaches only to the selected recorded tab to collect console warnings/errors, failed request metadata, and an explicit screenshot. Chrome shows a debugger banner. |
| `http://*/*`, `https://*/*` host access | Keeps interaction capture and screenshot masking working as the selected tab navigates across web origins, and permits requests to the configured Auth and app origins. No `file://` or browser internal pages are supported. |

`tabs` was removed because the remaining host access already allows reading the selected tab URL. `activeTab` was removed because it added no capability beyond the required host access. `<all_urls>` was replaced with HTTP/HTTPS patterns, excluding local files and other schemes. The content script can load on HTTP/HTTPS pages so it remains available across navigation; the background worker discards events unless the user has started recording that exact tab. Broad website access and `debugger` still trigger sensitive Chrome warnings and may receive additional Store scrutiny. Changing to temporary `activeTab` only would end the grant on cross-origin navigation and break the current recording flow.

## Listing draft

**Name:** Reprism

**Short description:** Record a browser bug in one tab, review evidence, and send a private report to your Reprism workspace.

**Detailed description:**

> Reprism helps developers explain browser bugs with the steps and evidence that led to them. Start a recording on the tab you choose, reproduce the problem, and stop. Review a timeline of clicks, submits, and navigation alongside console warnings/errors, failed request details, browser information, and screenshots you choose to capture. Remove unwanted evidence before sending the report to your Reprism workspace.
>
> Reports are private by default. In the web app, you can edit a report, export it, or create an expiring share link and revoke it later. The built-in local demo checkout can be verified with Playwright when its local runner is available; Reprism does not run automatic verification on arbitrary sites.
>
> Requires an account on a configured Reprism web application. The public playground is a separate simulation and does not store real reports.

**Category:** Developer Tools. **Language:** English. **Website:** `https://shouryatuhar.github.io/Reprism/` once live. **Privacy policy:** `https://shouryatuhar.github.io/Reprism/privacy.html` once live.

**Listing media needed:** Use the 128 px icon from the package. Create at least one real, current 1280×800 or 640×400 screenshot, preferably a sequence showing Start recording, review/remove evidence, and a submitted private report. Use only a synthetic test account and checkout fixture; hide all tokens, email credentials, and private customer data. The existing popup captures are reference material but are not Store-sized listing screenshots. A 440×280 promotional tile is optional. Follow [Chrome's listing image guidance](https://developer.chrome.com/docs/webstore/images).

## Privacy and reviewer fields

**Single purpose:** Capture a user-selected browser bug and turn reviewed evidence into a report in the user's Reprism workspace.

**Data disclosures to review in the Store dashboard:** Account email and authentication/session information; browsing URLs and interaction selectors during an active recording; console warning/error text, failed request URL/status/timing, browser metadata, user-written report text, and user-requested screenshots. A screenshot or console message may contain personal or sensitive page content. The extension does not intentionally capture typed field values, cookies, headers, or request/response bodies. The draft remains in the Chrome profile until submitted or discarded; submission sends it to the configured Next.js API and Supabase Auth, Postgres, and private Storage. No ads, sale of data, or third-party analytics are implemented. A reviewer must confirm the final dashboard answers match the actual hosted configuration. See the [public privacy page](../apps/web/public/portfolio/privacy.html).

**Remote code:** No remotely hosted extension code. The built JavaScript is packaged in the ZIP; Auth and API calls exchange data with the configured services.

**Reviewer instructions after a real backend exists:** Provide a temporary test account through the private reviewer field, never this repository. Supply the hosted app URL and a safe test site. In Chrome, open that site, click the Reprism action, sign in, press Start, reproduce a sample failure, choose Screenshot, stop, review evidence, select a test project, and submit. Open the resulting report in the web app. Explain that Chrome's debugger banner is expected during recording. If a controlled verification fixture is not hosted, state that verification is unavailable in the hosted beta and do not ask reviewers to test it.

## Manual release blockers

1. Configure Supabase Cloud migrations, private storage policies, Auth redirects, and a hosted HTTPS Next.js application. Keep the service role key server-side.
2. Build with the three hosted public settings above and test a real account, recording, submission, and report view. Inspect the configured ZIP again.
3. Make this privacy policy and the relevant web app policy publicly accessible, and verify the disclosures reflect the deployed services.
4. Prepare Store-sized screenshots and any reviewer test credentials. Register or sign in to a Chrome Web Store developer account and complete its required dashboard fields. Submission is a manual action; no Store account or listing has been created here.

References: [Chrome permission guidance](https://developer.chrome.com/docs/extensions/develop/concepts/declare-permissions), [debugger API](https://developer.chrome.com/docs/extensions/reference/api/debugger), [Store privacy fields](https://developer.chrome.com/docs/webstore/cws-dashboard-privacy).
