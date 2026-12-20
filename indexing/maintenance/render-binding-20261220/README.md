# Render binding — 20 December 2026

hd-architect decided that article reviews bind to what each article renders, not to every file in `src/`. Receipts and baseline entries now match `content_sha256` and a per-article `render_sha256`; `template_sha256` stays in the manifest for the importer but binds nothing. This record carries every current review across that change.

Live is `orchestra-3a23a12eee42-20261220T0825`, read from the host. The candidate is `3753ec5`: Yann's trial line A and the new validator, with the share image prerendered beside each article.

## Evidence

[Render comparison](render-comparison.json), three ways for all 25 dated articles:

- **Live against the candidate.** `growth.indexer` read live and a loopback `next start` of the candidate's production build. Twenty-four articles match in every field: visible text, links, anchors, alternates, every meta tag, JSON-LD, the public fingerprint, share-image bytes, robots access for Googlebot, Bingbot and OAI-SearchBot, sitemap presence and `X-Robots-Tag`.
- **Live source against the candidate.** Main `9317591` (live `3a23a12` plus a release note), built with the same validator and share-image route, gives the same `render_sha256` for those 24.
- **Two clean builds of the candidate** give identical `render_sha256` for all 25.

The validator's page extraction was checked against `growth.indexer`'s `PageParser` on all 29 built article pages: article text, title, H1, canonical, language, article links and images, meta and JSON-LD agree on every page.

## The one changed render

**give-motivated-founders-a-fair-chance.** "Seven-day trial. No payment details, no commitment." now sits under the first-read field. Nothing else on the page, card or discovery facts changed. Yann picked line A on 20 December and approved the first-read ending on 17 December. The HD lead ruled that it takes the amendment on those approvals, as on 17 December, without a paid indexing review.

No other dated article ends on the first read: the growth series part and its hub show the line too, but neither is dated or in the catalogue's reviewed set.

## Amendment

Every baseline entry and receipt gains `render_sha256`; each receipt also records `render_review` with its previous SHA-256. Baseline entry `render-binding-20261220` records the authority. Baseline `c66bb7b0…` becomes `3115c64339bb6a4eb6c326a39f3522f79d44877f17847bf284ea8f81e9188783`. The validator constant moves with it. The independent review comes before infra pins the new validator digest, and that pin comes before the next release.
