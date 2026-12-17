# NVIDIA series candidate — 17 December 2026

Proposed, not applied. Live is `orchestra-b584d85feb41-20261217T0853` according to `docs/RELEASES.md`; it was not read from the host. The candidate is the uncommitted `content/nvidia-series` worktree on `48970b8`, after the hero art changes. Sixteen shared files changed, so every article's template fingerprint moves from `a09b5315` to `c71e023e`.

[Render comparison](render-amendment.json): a loopback production build of the candidate (`next build`, `ARTICLE_PREVIEW=false`) was read beside live with the unchanged `growth.indexer` fetch and `public_fingerprint`. Every one of the 21 dated public articles has source equal to its baseline entry or receipt, the same semantic fingerprint, the same meta tags, links, hreflang, visible page text and JSON-LD, and the same share-image bytes. No render normalisation is needed.

Maintenance entry `nvidia-series-20261217-template` moves the 20 baseline entries to the new template, following the lead's 17 December ruling for template-only changes. The vector article's receipt is rebound under `template_review`. Baseline `69d6be5f…` becomes `09da3c09…`; with that constant the validator's SHA-256 becomes `69a57d1a…`, which infra must pin before activation and install with `make release-helper`.

The amendment holds only while no file under `src/`, `next.config.ts` or the package files changes. Replace `candidate_source_revision` with the release commit when it is made.

The four NVIDIA articles are new, so the baseline cannot carry them. Each needs a ready `hd-indexer` receipt on the final text. The gaming guide has no date and stays out of the build.
