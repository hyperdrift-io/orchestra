# Security dependency maintenance — 5 December 2026

The same 20 already-public articles remain classified as existing_public. No readiness receipt was added and no new content was approved.

Installed source: `8e3a745468cb7c0cb9d2a2c44dbc5667d8e81033`. Security candidate: `081e70b53c9302686cbd752f99aeea4ba24de091`. The only source fingerprint changes are package.json and package-lock.json. All article text, catalogue metadata, referenced assets and other rendering inputs are byte-identical. [Source comparison](source-preservation.json).

A local production-mode Next build with ARTICLE_PREVIEW=true was served on loopback. All 20 responses returned HTTP 200 and their semantic fingerprints exactly match the public responses, using the unchanged HD growth.indexer public_fingerprint implementation. No fields were normalised or excluded beyond that existing method. Titles, canonicals, article text, links, images, metadata and structured data are bound by the comparison. [Rendered comparison](render-preservation.json). The preview artifact still fails production verification and will not be released.

The baseline retains its original observations, evidence and source revisions. A dated maintenance entry records this dependency-only change and the prior template fingerprint. The ready registry remains empty. Original baseline SHA-256: `efdcccbd266bab16ce68b18b7ac2f8f88a5fde70421473ba6e9dbb1b3ee205fc`. Amended baseline SHA-256: `c3b40832d80b84bcd0906c5e97f0c258979bb6f1f4439ff6a74992c01ee16861`. The validator's trusted baseline constant and infra's independently pinned validator digest must both be updated before a fresh normal production build can activate.

The parent security task is `traction/5be6a7e9e9da41808b9cd0707ff81dee`; Yann authorised the production security patches. Release verification must read the new live source, all 20 semantic fingerprints and public retrieval after activation. This preserves earlier publication; it does not establish editorial quality, search-engine indexing or customer outcomes.
