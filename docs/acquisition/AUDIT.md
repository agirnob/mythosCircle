# Acquisition audit — 2026-12-12

Baseline: develop d62be12. Scope: router, public/auth views, world/profile/graph/journal components, API routers, SQLAlchemy models/store, queue pipeline, provider routing, nginx, Docker/Portainer and release workflow.

## Verified capabilities

- Email/password signup immediately establishes an HttpOnly, SameSite session. Secure cookie is deployment-configurable. Owner checks protect campaign, entity, edge, journal, export, job and media access. No player invitation/share UI.
- Private worlds with theme, description and custom lore; guided generation; structured characters, factions and places; editable profiles; directed relationships and Vue Flow graph; world directory filtering.
- Manual character creation posts schema-validated sheets with no model calls. Existing entities and relationships can be edited manually. Do not claim all initial faction/place creation is AI-free.
- Ask the World is **proposal generation**, not a question-answer retrieval service. Candidates can be reviewed/edited/accepted/rejected; acceptance changes canon. Guided world generation commits its results directly. No guarantee of hallucination-free generation.
- Tonight supports named play sessions, referenced journal events, cross-session timeline, current state and change history. State changes are GM-driven; autonomous political simulation is absent.
- World/entity export: JSON, Markdown and HTML; character-specific VTT formats also exist. Campaign deletion exists with explicit confirmation. Account self-deletion UI is absent.
- Configurable server-side local/OpenAI-compatible, Gemini and OpenRouter routing. Credentials are operator-managed. Processing depends on provider configuration. No verified blanket model-training policy.
- Docker deployment and backup/restore support self-operated instances. No LICENSE, privacy policy or terms were found. Do not describe source availability as an open-source license grant.

## Conversion and onboarding problems

1. Root is an authenticated campaign library: visitors see login before any product value.
2. No public demo, marketing SEO, acquisition instrumentation or setup/feedback intake.
3. Campaign creation presents a form before showing a useful example. Existing campaign owners cannot evaluate migration effort.
4. Ask naming implies lore Q&A but the view actually generates candidates. Marketing must not amplify that mismatch.
5. No general Markdown/CSV/Obsidian/Notion campaign importer was found. Markdown export is not import. Character sheets have a structured creation path.
6. Trust documentation and operator contact are missing. No substantiated pricing promises, testimonials, community links or demo recordings.

## Priorities and design decisions

P0: public indexable page, accurate benefit copy, isolated static demo, preserved private routes, consent-gated first-party event collection, clear setup choices and trust disclosures.

P1: 24 characters / 6 factions / 12 places, connected story, tour, searchable profiles, relationship exploration, timeline, explicitly prewritten lore examples, protected setup/feedback intake, admin funnel report, SEO and automated coverage.

P2: recorded video and genuine social proof are conditional components, hidden until assets/evidence exist. Live public inference, full campaign migration, answer retrieval/citations, account deletion workflow and legal policies are deferred. No public campaign endpoint will be introduced.

## Assumptions and publication limits

The demo is a curated read-only product preview using existing badge/card primitives, not an anonymous instance of the authenticated app. Its prewritten lore answers are an explanatory preview, not evidence of a live Q&A feature. Only static fixture data ships publicly. The owner requested no founder biography and has no accessible Discord link; both are omitted. Current pricing, setup availability, legal terms and external links require operator confirmation/configuration. No inference runs in the demo. Consent-based analytics is directional and excludes non-consenting users, so reports must not be interpreted as total traffic.
