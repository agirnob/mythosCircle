# Public acquisition experience

## Shipped behavior

- `/` is a public, prerendered marketing page. `/demo` explores only an editorial fixture. `/data-practices` discloses current implementation and missing legal documents. The authenticated library moves to `/worlds`; all named private routes and ownership checks remain in place.
- The atlas design reuses the application’s serif, navy surfaces, `EntityCard` and `StatusBadge`. The hero shows a real profile component; the page contains an interactive relationship explorer, searchable directory, journal/timeline, optional seven-step tour and six explicitly prewritten lore explanations with fixture references. `?focus=<record name>` and `?view=timeline` provide contextual demo entry points.
- The curated Ember Vale contains 24 characters, six factions, twelve places, directed relationships, a historical flood and three session recaps. It is bundled public source, never a database campaign. No demo write API, model request, user-defined prompt, private entity ID or remote model endpoint is exposed. Public question costs are zero inference calls. Arbitrary lore Q&A is not advertised as implemented.
- Signup remains the existing email/password flow and immediately signs in. New world creation opens its overview immediately. New users can create a world, browse an example or look for setup help. Manual character creation, reviewed proposals and relationship creation reuse existing app flows.
- Setup assistance is **off by default**. Enable only when somebody can actually respond. The application is explicitly for free setup assistance, without fake capacity counts. Discord, founder biography, pricing promises, testimonials and videos are omitted unless verified/configured. This follows the owner’s direction to focus on the tool.
- Feedback is optional and opened by the visitor; the full demo offers account creation after interaction. No interrupting registration gate or survey.

## Configuration

| Setting | Location | Default / purpose |
| --- | --- | --- |
| `MYTHOSCIRCLE_SETUP_AVAILABLE=true` | API runtime environment | `false`; enables setup applications and availability copy. Both Docker compose definitions pass it through. |
| `VITE_PUBLIC_URL` | Web build argument or shell environment for `npm run build` | Empty; configure an HTTP(S) origin, without path or trailing slash, to generate canonical URLs, social-image URLs and `sitemap.xml`. No domain appears in components. |
| `MYTHOSCIRCLE_PUBLIC_URL` | GitHub repository **variable** / local Docker compose environment | Passed to the web build as `VITE_PUBLIC_URL`. Set to the deployment’s public origin before the next release. |
| `MYTHOSCIRCLE_DEV_API` | Vite dev/preview environment | `http://127.0.0.1:8000`; optional separate API for isolated QA. |
| `MYTHOSCIRCLE_ADMIN_ACCOUNT_IDS` | Existing API environment | Existing administrator allowlist controls reports and all intake access. |

Copy and evidence are in `frontend/src/data/marketing.ts`. Edit the headline in `LandingView.vue`; CTA and description variants are centralized. Add only approved, attributed testimonials. Video remains absent until all three same-origin paths (MP4, poster, VTT captions) exist. Video uses controls, no autoplay, and `preload=none`.

`npm run build` builds client assets, builds a temporary Vue SSR bundle, and renders the three public routes to HTML. It adds public CSS for first paint, route descriptions, Open Graph/Twitter metadata, a software structured-data record without invented ratings/offers, robots configuration and the optional domain-specific sitemap. Node 22 is required. `.prerender/` is disposable ignored output. Private routes receive `noindex` in the client and nginx `X-Robots-Tag` plus `no-store`. Campaign APIs remain authenticated regardless of indexing instructions.

## Analytics and reports

No analytics request is sent before opt-in. Do Not Track is honored. Withdrawal clears local attribution, visitor token and first-result markers; existing records expire. Only a random browser token, fixed event name, UTC timestamp, an authenticated-state boolean and bounded non-personal source tags are retained. No account IDs, campaign IDs, paths, email, lore, prompts or generated content. Initial attribution stays in memory until consent and survives SPA navigation. Analytics requests omit authentication cookies.

Instrumented events: landing view, hero click, demo opening (including embedded exploration), tour start/completion, entity view, graph opening, preset question submission/completion, signup start/completion, world creation attempt/success, first observed successful entity creation/acceptance, first relationship, onboarding completion, campaign opening, returning browser, setup request and feedback. There are no import or live-Q&A success events because those flows do not exist.

`onboarding_completed` means the browser has successfully created a relationship; first-result markers are once per consenting browser, not verified per account. A queued character job is not counted until an observed transition to success. Previously completed jobs loaded on a later visit are not counted as new creations. The backend’s `registered` flag is client-reported analytics context, never an authorization input.

Administrators open **Admin → Acquisition & feedback → Load / refresh report**. The report shows event totals and distinct consented browsers, observed D1/D7/D30 return cohorts, weekly active authenticated browsers, median time to a meaningful event, and the latest 100 private applications/messages. API endpoints:

- `GET /api/admin/acquisition`: aggregate report plus bounded source attribution groups.
- `GET /api/admin/acquisition/requests`: latest 100 messages; not a public inbox or email notification system.

A meaningful result is an entity/profile interaction, completed preset explanation, world creation, first entity, or first relationship; automatically displaying the graph is excluded. Compare unique-browser counts for landing → demo, landing → signup, demo → signup, signup → world, world → first entity → relationship. These are directional observations, not causal experiment results. Visitors who bypass a stage, decline consent, switch devices, clear storage or use shared browsers change the denominators. Retention starts on the first observed authenticated day rather than a guaranteed account-creation date. Cohort analysis is bounded to the oldest 100,000 retained events; do not rely on it at large scale without revisiting aggregation. Infrastructure logs and backup retention are separate operator responsibilities.

## Intake and resource protection

The API accepts only fixed analytics fields and bounded, explicit-consent forms. Extra fields are rejected. JSON bodies are capped at 8 KiB in ASGI and nginx. Cross-site Fetch Metadata requests are rejected. Setup is independently checked server-side; the UI cannot enable it. A honeypot quietly discards bots. All text is rendered with Vue escaping, never HTML injection.

Existing single-process limiter: 120 event requests per peer/hour, five form requests per peer/hour; a shared 20,000 accepted-request/day ceiling bounds writes. Limits are atomic under a lock, use bounded key storage, and reset on restart. Keep the existing single-worker topology. Behind Docker/NPM, peers may be aggregated by the proxy; review trusted proxy/IP handling and edge limits as traffic grows rather than trusting arbitrary forwarded headers. Anonymous events can be fabricated; they never authorize access.

Two additive SQLAlchemy tables hold analytics and requests, without touching world revisions. Store-owned cleanup runs on startup, hourly and during intake/report reads. Events expire after 90 days, applications/feedback after 30 days (allow up to an hour for idle cleanup). Backups may retain older snapshots; align backup expiry and access restrictions before making broader retention commitments. Existing database backup/restore covers the added tables.

## Deliberately deferred

Live lore Q&A and generated citations; arbitrary anonymous inference; full campaign import; autonomous consequence simulation; player sharing; account deletion workflow; formal Privacy Policy, Terms and content-rights policy; confirmed long-term pricing; community links; genuine proof and recorded video. The landing page explains current limits. No new provider, payment service, simulation engine or campaign-sharing endpoint was added.

## Validation record

- Node v22.23.5: 46 frontend test files / 512 tests pass; typecheck and production build pass. ESLint has no errors; twelve existing warnings remain in unrelated components/tests.
- Python 3.12: 1,821 backend tests pass. After bounding source-report groups and distinguishing meaningful interaction from an automatic graph impression, the five new public API tests were rerun successfully. Ruff passes. The suite emits its existing Starlette/httpx deprecation warning.
- Desktop 1440×900 and mobile 390×844 inspected in Chromium; mobile demo document width stays within its viewport. CTA visibility, directory/profile navigation and tour have automated coverage. Registration and world creation verified in the authenticated app. Setup application submitted successfully against an isolated scratch API through the production preview; no external email or campaign material was sent.
- A local unthrottled production-preview navigation recorded FCP 72 ms, LCP 76 ms, CLS 0 through browser Performance APIs. These are localhost observations, **not** a Lighthouse score, mobile-network benchmark, production Core Web Vitals result or accessibility certification. Repeat with Lighthouse and field traffic after release.
- No-JavaScript public content and metadata are generated as real HTML, with stylesheet links for first paint. Private routes remain authenticated and are excluded from public indexing. No public inference exists to exhaust, and no campaign route was made anonymous.
