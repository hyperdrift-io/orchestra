# Error capture and the visit id — 10 December 2026

The same 20 already-public articles remain classified as existing_public. No readiness receipt was added and no new content was approved.

Installed source: `b667a28601e87517daf01d9808a8bb26095e5fdd`. Candidate: `c63597095c226a8a2e42d2e70f2e453a4de406cb` (main `a663c3e`). The browser's PostHog client now captures uncaught errors, cleaned like every other property, and every page starts the tab's visit id, so an enquiry joins the visit that led to it. No visible change. Two analytics source files and their tests changed, so the shared fingerprint moved. All article text, catalogue metadata and referenced assets are byte-identical. [Source comparison](source-preservation.json).

A local production-mode Next build with ARTICLE_PREVIEW=true was served on loopback and compared with the public pages using the unchanged HD growth.indexer public_fingerprint implementation. All 20 responses returned HTTP 200 and all 20 semantic fingerprints match the public responses exactly, with no normalisation. [Rendered comparison](render-preservation.json). The preview artifact still fails production verification and will not be released.

The baseline keeps its original observations, evidence and source revisions. A dated maintenance entry records this change and the prior template fingerprint. The ready registry remains empty. Previous baseline SHA-256: `1c410e45f153de004d00bba2083fd6b6fdd1b09e590507b09c60be861e223743`. Amended baseline SHA-256: `766f59e8fd18f537f0b8e157a1433a651819b2bd244a8124ef2321b42304bccc`. The validator's trusted baseline constant and infra's pinned validator digest change together before activation.

Yann approved the PostHog plan on 10 December 2026 ("yes for all recommendations"); this release carries only error capture and the visit id (root `docs/tooling/2026-12-10-posthog-gm-design.md`). This preserves earlier publication; it does not establish editorial quality, search-engine indexing or customer outcomes.
