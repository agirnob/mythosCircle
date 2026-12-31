# Public acquisition experience

## Shipped behavior

- The short, prerendered landing page shows a screenshot of the real overview, three campaign workflows, and three FAQ questions. Detailed disclosures are on Data Practices.
- `/demo` opens the standard campaign overview as a temporary guest. The Ember Vale contains 24 characters, six factions, twelve places, connected records and play-session journals. Normal campaign views expose the directory, entity details, graph and Tonight. The optional six-step tour lives in the app shell.
- The Add Character editor submits the visitor’s custom sheet through the normal creation path. Ask the World returns a labeled, prewritten proposal for the chosen record type. Visitors can review, accept, or reject it in their copy. Guided Build and live inference are unavailable in guest sessions.
- Demo accounts have no password login and own one campaign each. Access expires after two hours. Existing signed-in accounts must sign out before opening a guest session. Signup is available from inside the demo and starts a separate account.
- Setup assistance is off by default. Feedback opens from the footer. The page omits founder biography, Discord, pricing promises, testimonials and video.

## Configuration

| Setting | Location | Default / purpose |
| --- | --- | --- |
| `MYTHOSCIRCLE_SETUP_AVAILABLE=true` | API runtime environment | `false`; enables setup applications and availability copy. Both Docker compose definitions pass it through. |
| `VITE_PUBLIC_URL` | Web build argument or shell environment for `npm run build` | Empty; configure an HTTP(S) origin, without path or trailing slash, to generate canonical URLs, social-image URLs and `sitemap.xml`. No domain appears in components. |
| `MYTHOSCIRCLE_PUBLIC_URL` | GitHub repository **variable** / local Docker compose environment | Passed to the web build as `VITE_PUBLIC_URL`. Set to the deployment’s public origin before the next release. |
| `MYTHOSCIRCLE_DEV_API` | Vite dev/preview environment | `http://127.0.0.1:8000`; optional separate API for isolated QA. |
| `MYTHOSCIRCLE_ADMIN_ACCOUNT_IDS` | Existing API environment | Existing administrator allowlist controls reports and all intake access. |

FAQ copy is in `frontend/src/data/marketing.ts`. The landing screenshot comes from the actual demo overview.

`npm run build` builds client assets, builds a temporary Vue SSR bundle, and renders the three public routes to HTML. It adds public CSS for first paint, route descriptions, Open Graph/Twitter metadata, a software structured-data record without invented ratings/offers, robots configuration and the optional domain-specific sitemap. Node 22 is required. `.prerender/` is disposable ignored output. Private routes receive `noindex` in the client and nginx `X-Robots-Tag` plus `no-store`. Campaign APIs remain authenticated regardless of indexing instructions.

## Analytics and reports

No analytics request is sent before opt-in. Do Not Track is honored. Withdrawal clears local attribution, visitor token and first-result markers; existing records expire. Only a random browser token, fixed event name, UTC timestamp, an authenticated-state boolean and bounded non-personal source tags are retained. No account IDs, campaign IDs, paths, email, lore, prompts or generated content. Initial attribution stays in memory until consent and survives SPA navigation. Analytics requests omit authentication cookies.

Instrumented events: landing view, hero click, demo opening, tour start/completion, entity view, graph opening, signup start/completion, world creation attempt/success, first observed successful entity creation/acceptance, first relationship, onboarding completion, campaign opening, returning browser, setup request and feedback. There are no import or live-Q&A success events because those flows do not exist.

`onboarding_completed` means the browser has successfully created a relationship; first-result markers are once per consenting browser, not verified per account. A queued character job is not counted until an observed transition to success. Previously completed jobs loaded on a later visit are not counted as new creations. The backend’s `registered` flag is client-reported analytics context, never an authorization input.

Administrators open **Admin → Acquisition & feedback → Load / refresh report**. The report shows event totals and distinct consented browsers, observed D1/D7/D30 return cohorts, weekly active authenticated browsers, median time to a meaningful event, and the latest 100 private applications/messages. API endpoints:

- `GET /api/admin/acquisition`: aggregate report plus bounded source attribution groups.
- `GET /api/admin/acquisition/requests`: latest 100 messages; not a public inbox or email notification system.

A meaningful result is an entity/profile interaction, world creation, first entity, or first relationship; automatically displaying the graph is excluded. Compare unique-browser counts for landing → demo, landing → signup, demo → signup, signup → world, world → first entity → relationship. These are directional observations, not causal experiment results. Visitors who bypass a stage, decline consent, switch devices, clear storage or use shared browsers change the denominators. Retention starts on the first observed authenticated day rather than a guaranteed account-creation date. Cohort analysis is bounded to the oldest 100,000 retained events; do not rely on it at large scale without revisiting aggregation. Infrastructure logs and backup retention are separate operator responsibilities.

## Intake and resource protection

The API accepts only fixed analytics fields and bounded, explicit-consent forms. Extra fields are rejected. JSON bodies are capped at 8 KiB in ASGI and nginx. Cross-site Fetch Metadata requests are rejected. Setup is independently checked server-side; the UI cannot enable it. A honeypot quietly discards bots. All text is rendered with Vue escaping, never HTML injection.

Existing single-process limiter: 120 event requests per peer/hour, five form requests per peer/hour; a shared 20,000 accepted-request/day ceiling bounds writes. Limits are atomic under a lock, use bounded key storage, and reset on restart. Keep the existing single-worker topology. Behind Docker/NPM, peers may be aggregated by the proxy; review trusted proxy/IP handling and edge limits as traffic grows rather than trusting arbitrary forwarded headers. Anonymous events can be fabricated; they never authorize access.

Two SQLAlchemy tables hold analytics and requests. The separate demo workspace table binds expiring guest accounts to their campaign. Store-owned cleanup runs on startup, hourly and during intake/report reads. Events expire after 90 days, applications/feedback after 30 days (allow up to an hour for idle cleanup). Backups may retain older snapshots; align backup expiry and access restrictions before making broader retention commitments. Existing database backup/restore covers the added tables.

## Demo limits

The public launch endpoint creates the account, session, graph and journals in one store transaction. It reopens an existing guest session without allocating a second world. Creation is limited to 80 attempts per hour across the service and 100 workspaces. Each guest may submit up to 12 jobs and one character per submission. The demo uses the normal job queue, so the work may wait behind other jobs. Model and media budgets are zero, and the worker takes a deterministic branch for demo proposals. Guest campaigns and logins are deleted on startup or the next hourly cleanup after expiration.

## Deliberately deferred

Live lore Q&A and generated citations; arbitrary anonymous inference; full campaign import; autonomous consequence simulation; player sharing; account deletion workflow; formal Privacy Policy, Terms and content-rights policy; confirmed long-term pricing; community links; genuine proof and recorded video. The landing page explains current limits. No new provider, payment service, simulation engine or campaign-sharing endpoint was added.
