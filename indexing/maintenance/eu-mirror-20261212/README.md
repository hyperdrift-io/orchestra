# hyperdrift.eu accepted as a site host — 12 December 2026

The same 20 already-public articles remain classified as existing_public. No readiness receipt was added and no new content was approved.

Installed source: `9fb54d32e87870b6fb69d54b9ab45f3cb7f6032b`. Candidate: `42be1b8f6fbb06ea92c9ba03fee8363f59fabb53` (main `f47f6d6`). hyperdrift.eu now serves the site for the links in first outreach emails, with every canonical on hyperdrift.io. The browser started PostHog only on hyperdrift.io, and the enquiry and article-event routes refused the .eu origin; both hosts now come from `src/lib/site-hosts.ts`. No visible change. Five source files moved the shared fingerprint. All article text, catalogue metadata and referenced assets are byte-identical. [Source comparison](source-preservation.json).

A local production-mode Next build with ARTICLE_PREVIEW=true was served on loopback and compared with the public pages using the unchanged HD growth.indexer public_fingerprint implementation. All 20 responses returned HTTP 200 and all 20 semantic fingerprints match the public responses exactly, with no normalisation. [Rendered comparison](render-preservation.json). The preview artifact still fails production verification and will not be released.

The baseline keeps its original observations, evidence and source revisions. A dated maintenance entry records this change and the prior template fingerprint. The ready registry remains empty. Previous baseline SHA-256: `6457b2c5f1f16f8fc2924f5ce7d9b93def77102617b1665258e44b68cc0b502e`. Amended baseline SHA-256: `41e497917e1a08a0ad43b3bfbd0760525ef6d3568f07bca8d6a15783bb26e303`. The validator's trusted baseline constant and infra's pinned validator digest change together before activation.

This preserves earlier publication; it does not establish editorial quality, search-engine indexing or customer outcomes.
