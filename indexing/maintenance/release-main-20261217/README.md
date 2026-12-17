# Release of main 292f46f — 17 December 2026

Live is `orchestra-22a05c2036f6-20261216T0112`, read from the host. The candidate is main `292f46f`. Fifty-eight shared rendering files changed, so every article's template fingerprint moved.

[Render comparison](render-preservation.json): live against a loopback production build of the candidate (`next build`, no preview flag), using the unchanged `growth.indexer` fetch and `public_fingerprint`. Nine articles have unchanged source, identical semantic fingerprints and identical share-image bytes. The baseline keeps them.

Twelve articles changed, in source or in render, and went to a full `hd growth indexing-review`:

- Source changed: the vector database, DSPy, OpenTelemetry, app operations and security maintenance articles.
- Render changed with the same text: the six UI and accessibility series articles gained the series hub as their middle breadcrumb, and the agent orchestration article, unsigned since 27 November, now names Hyperdrift rather than Yann VR as its structured author.

This preserves earlier publication. It establishes neither editorial quality nor indexing.

## Where each changed article stands

| Article | Status | Evidence |
|---|---|---|
| future-ui-keep-your-place | Baseline amended | Archon `cb9ac46e` found it ready at template `e221a5c6`; the render is unchanged since |
| hands-free-app-control | Baseline amended | Series hub only; open findings below |
| is-ui-holding-us-back | Baseline amended | Series hub only; open findings below |
| voice-through-mcp | Baseline amended | Series hub only; open findings below |
| webmcp-actions-on-the-page | Baseline amended | Series hub only; open findings below |
| web-accessibility-can-people-finish | Baseline amended | Series hub only; open findings below |
| open-agent-orchestration-upstream | Baseline amended | Source equals live; v0.1.0 link and structured author accepted; findings of `830d9386` stay open |
| pinecone-weaviate-chroma-agent-retrieval | Ready | Archon `8a8b4f71` at `b7a14c9`, in `receipts.json` |
| production-led-security-maintenance | Baseline amended | Returned to live; findings of `effb8811` stay open |
| app-operations-after-launch | Baseline amended | Returned to live; findings of `5aba55c4` stay open |
| dspy-reasoning-continuity | Baseline amended | Returned to live; five citation links accepted |
| opentelemetry-genai-conversation-id | Baseline amended | Returned to live; findings of `157f1f35` stay open |

## Baseline amendment for the series hub

A fresh loopback production build of `5f2a9c2`, whose article and renderer source equal `292f46f`, was compared with live field by field ([render amendment](render-amendment.json)). Both fingerprints for every article equal the earlier comparison's. For the five series articles the only semantic difference is the JSON-LD breadcrumb: the hub, "The future of UI and accessibility", sits at position 2 and the article moves to 3. Article text, headings, links, meta, canonical and share-image bytes match live.

Yann approved the hub on preview on 17 December (`docs/RELEASES.md`, release preview item 6). The lead ruled the same day that these five take the baseline amendment, following `french-traction-20261209`. Maintenance entry `release-main-20261217-series-hub` records the normalisation and the authority. Previous baseline SHA-256 `d8496fa509348451b332658049dca0bbd628a1ac56b4835d7777e3c7a5edecfb`; amended `9f3130841f2220f959b9a908d4587bbc01f1db5e133baad3f6fdd1a4d6a6a9cd`. The validator's trusted constant moves with it, so infra's pinned validator digest must change to `29176d6cbbaa76ed82e743a3a7c843dac6735314ffc8d2ebdbebcc448ebf7fd4` before activation.

The agent orchestration article was not amended. The lead accepted its structured author moving to Hyperdrift, in line with its unsigned byline, and the matching removal of `article:author`. Its visible text matches live too, but one citation changed: "v0.1.0" now renders as a link with a source note, added in `356893e` beside the OpenTelemetry fixes. That is a change in the article's links, which the baseline precedent never grandfathers, so it went to a full review instead.

## Open findings on the live series articles

These come from the 17 December reviews of the same text that is already live. They're follow-up work for the writer and Yann, and block nothing in this release.

- **hands-free-app-control** (`eaa6410d`): the SEO title says "what Traction and First Officer demonstrate", but the body says Traction's tools aren't in the runtime path. Pin the "answered twice" mechanism to code or attribute it to the implementation notes. Consider one line on confirming before an irreversible action, and WCAG 4.1.3 for spoken status.
- **is-ui-holding-us-back** (`d63d551b`): the "Shared view" legend colour doesn't match the half-mint CHECK nodes. The NAUR sentence "change input without losing their work" isn't what User Need 5 or REQ 3 says. The Licklider "hours preparing, seconds to interpret" detail and the Bewley 1983 attribution need the exact passage. METR's 19% needs its February 2026 follow-up or should go.
- **voice-through-mcp** (`307f737e`): the proof figure clips "for the team" off the right edge. The `/articles/tag/mcp` route isn't shown to link back and the tag is absent from the sitemap. The H1 doesn't name voice or MCP. Present "each server checks its own permission" as something the team builds, since MCP authorisation is optional, and name planted instructions in tracker content as the risk that keeping send closed mitigates.
- **webmcp-actions-on-the-page** (`18ea1f5b`): the proof says the button and tool "change the same shortlist", whereas `suggest_item` proposes and the founder decides. The H1 omits WebMCP, and the project is "UK AI Radar", not "uk.gov Radar". Chrome's "When to use WebMCP" and evals guidance weren't read.
- **web-accessibility-can-people-finish** (`a5a4f5f1`): "privacy" sits beside the NAUR citation, but NAUR raises privacy only for authentication. Kodandaram et al. (December 2026) could support "the opportunity is substantial", without turning its 52.5% into task completion. The share alt text has a doubled "job?.". The catalogue and body invitations differ in purpose; Yann to say whether that's intended.

All five reviews also left one audit entry unresolved: a link rejected as unsafe or unresolved, not yet mapped to its passage.

## Reruns over the cost cap

The first three reviews stopped at the workflow's per-node caps, $1 for discovery and $2 for sources, set in `.archon/workflows/hd-indexer.yaml`. They were rerun from the same frozen cases in a disposable HD worktree at `621ae880` with discovery at $2 and sources at $4, so $6 per run. The default stayed unchanged and nothing in the engine changed. Reported Claude cost per run: agent orchestration $3.56, vector database $4.71, security maintenance $3.98. The Codex review step reports no cost.

The run records show the sources step for the agent orchestration and security maintenance articles was served by `claude-haiku-5-5`, although the workflow requests Opus. Their source judgements carry that limit.

- **open-agent-orchestration-upstream**: technical, visual and discovery pass. Semantic and sources block. "Parent–child span link" conflates a parent span with a Span Link at the point where the reader decides what counts as proof. "Narrowed to that one attribute" is stale since #764 added `gen_ai.agent.name` on 9 December, and the #518 status and "two merged, one open" are out of date. The title promises open formats for the workflow and run record, which the article shows only for telemetry. Cite `gen_ai.request.model` and `gen_ai.response.model` beside the Opus and Haiku story, and label the run figures as Hyperdrift's own record.
- **pinecone-weaviate-chroma-agent-retrieval**: technical and visual pass. "An approximate index returns what exact search would" isn't supported: four stores agreeing isn't a comparison with exact search. Give the consequence of 317 of 365 chunks (nine unrecoverable snapshots label 12 of 41 answers). Pin the benchmark revision before calling it signed. The RRF k=60 origin is unverified, the default store and 1.6-second timing need a dated extract, and the databases tag isn't shown to link back or sit in the sitemap. Chroma's "is closing" goes stale after 22 December.
- **production-led-security-maintenance**: technical, semantic, visual and discovery pass. Sources block on two claims. GitLab orders jobs by start time, not commit time, so "tells you which build is newer" is inaccurate. The daily dependency audit needs a dated, public-safe configuration excerpt, or the sentence narrows to what can be shown.

None of the three is ready, so `receipts.json` is unchanged. The gate refuses these three and the writer's three; the other fifteen dated articles pass.

## Release of `editorial/vector-release`, `b7a14c9`

Yann approved the vector article's final wording on 17 December, then three changes from the reviews: Qdrant's current filter design cited from its 7 August 2026 article, the benchmark linked at commit `412c966`, and "which may be why" for rare-word weighting. The branch returns the DSPy, OpenTelemetry, app operations and security maintenance articles to live `22a05c2` byte for byte; their fixes wait on `editorial/release-review-fixes`.

**Render against live** ([evidence](render-amendment-b7a14c9.json)). A loopback production build of `b7a14c9` was read beside live for all 20 public articles. Every article's source equals its baseline entry, and every live and candidate fingerprint equals the earlier comparisons, so `b7a14c9`'s change to the shared source notes moved only the template fingerprint, `e221a5c6` to `59efdacd`. Nine render identically to live. The six series articles differ only by the approved hub breadcrumb. The agent orchestration article differs by the v0.1.0 link and structured author. DSPy differs by five citations that now render as links: issue #10675 three times, its October comment and the tested commit `25162c4`. The lead accepted both on 17 December as accurate citations.

**Baseline amendment.** Two maintenance entries: `release-main-20261217-reverted` for the five articles returned to live, and `release-main-20261217-vector` for the fifteen whose only change is the template. Baseline `9f3130841f22…` to `6d2cb27f30b2…`; validator `1ea99b5923f5d3dc9752d4449f73002f9270a71293f0ee4e832cdfea767aa8e2`, which infra now pins. future-ui-keep-your-place joins the baseline because its review receipt names the previous template.

**Vector review.** The earlier runs, `5972a5c7` and `854e7523` at `e6c1ec0`, blocked on sources; three of their gaps were already answered, and the one that stood, the 2019 Qdrant citation, is fixed. `8a8b4f71` at `b7a14c9` is ready: technical, semantic, visual, sources and discovery pass. It used the brief updated for `b7a14c9` and the $6 per-run cap in a throwaway HD worktree at `3bf135e5`. Claude cost $4.61: discovery $1.67 on Opus, sources $2.95 on `claude-haiku-5-5` although the workflow asks for Opus. The Codex review step reports no cost. Its sources pass took k = 60 from our extract of the paper rather than its own reading, since the PDF and the ACM page refused it.

Its findings are advisory, for the writer and Yann:

- Say that Weaviate's 0.988 against 1.00 also compares relative score fusion with RRF at k = 60; Bruch, Gai and Ingber find RRF sensitive to its parameter.
- Keep "no local copy" to Pinecone retrieval: the mock still supports request and error tests. One Documents API index isn't server-side fusion of two rankings.
- After 22 December, recheck Chroma's notice; "not yet available locally" may then fit better than tying hybrid to a closed service.
- The H1 and share title omit the AI-agent scope the SEO title names. The share alt text's doubled "?." comes from the template, as on the accessibility article.
- For millions of vectors, the next test varies how many records pass and whether they sit near the query, against exact filtered search.

This is readiness for the exact candidate. It grants no release, and says nothing yet about indexing or citation.

## After the release

`orchestra-8e49aa6cd9d1-20261217T0552` went live at 06:00:54 UTC. `hd growth indexing-followup` ran at 06:14 UTC against a manifest of `8e49aa6` (`1b68f926…`, template `59efdacd`), release key `1400d524…`. Its private output sits in the HD workspace under `.growth/indexing/2026-12-17/release/`.

**Live.** All 21 published articles returned 200 at their own canonical, matched the released source and allowed search crawlers. Their share images downloaded, and the sitemap had no duplicate or uncatalogued entry. The three drafts and four retired slugs stay out. The web3 and blockchain tags serve `noindex, follow` and aren't in the sitemap.

**Receipt.** The vector article's receipt now carries `post_release` and its live evidence: fingerprint `4bbc9946…`, the same as the reviewed render, and share image `dfe662a5…`, the reviewed bytes. The served 1200×630 card still shows the whole sieve, the five boxes and the mint-edged card, with no text to lose at small sizes. The other twenty articles have no review receipt to promote, because the baseline carries them. future-ui-keep-your-place's receipt names template `e221a5c6`, so it's held too.

**Submitted.** The vector article gained `updatedAt`, which moved its sitemap `lastmod`, so the sitemap went to Search Console (`sc-domain:hyperdrift.io`). Read back: last submitted 06:14:32 UTC, pending download, 47 URLs. Google last downloaded it on 14 December. Bing and IndexNow have no integration, so nothing went there.

**Stored by Google.** All 21 URL inspections were read. The vector article shows "Submitted and indexed", but Google last crawled it on 14 December at 04:07 UTC, so that describes the earlier text. Crawl, citation, referral and enquiry evidence for this revision don't exist yet. Next check: an inspection showing a crawl after 06:00 on 17 December, through the `hd growth visibility` review.

**For the writer.** `updatedAt` says 16 December, but the article's text last changed on 17 December (`e6c1ec0`, `b7a14c9`). The next revision should date itself from its own change.

## Baseline amendment for the founder article's first read

Two commits on main reopened every article: `60ca474` edited a comment in `src/data/site-door.ts`, and `a3e144a` ends "Give motivated founders a fair chance" on the first read. The template moves from `59efdacd` to `a09b5315` through five shared files: the article page, `articles.css`, `ArticleFirstRead.tsx`, `site-door.ts` and `article-catalogue.ts`.

**Render against live** ([evidence](render-amendment-a3e144a.json)). A loopback production build of `a3e144a` was read beside live `orchestra-8e49aa6cd9d1-20261217T0552` for all 21 dated articles. Beyond the fingerprint surface, the comparison covered every meta tag, every link on the page, hreflang and the whole visible text. Twenty articles render exactly as live, with source equal to `8e49aa6` and the same share-image bytes. The founder article differs only in its ending: "See your app as a new customer does", the line under it and the address field, which submits to `traction.hyperdrift.io/start`, replace "Discuss your app", its line, the `#enquire` link and the enquiry dialog. Its body, H1, title, meta, structured data, canonical, other links and share image match live.

**Amendment.** Yann approved that ending on 17 December after Sally's preview in the real page. The lead ruled the same day that it takes the baseline amendment on that approval, as the series hub did, without a paid review. Two maintenance entries record this: `release-main-20261217-first-read-template` covers the 19 baseline articles and the vector article's receipt, which is rebound to the new template under `template_review` as in `traction-semver-20261216`. `release-main-20261217-founder-first-read` covers the founder article's new catalogue entry. The baseline moves from `6d2cb27f…` to `69d6be5f4b57c28029ee2b16f1ce9ac8440640ab9bb6dd3032e5f0377be846ef`. With that constant, the validator's SHA-256 becomes `e55a2cb10c905465495bc34995965db2d9c12af7e749e93511fafed9c27d9d4a`, which infra must pin before activation. Until both move, the gate refuses the build on the baseline digest alone.

## For the engine owner

Two things from the `hd-indexer` workflow, `.archon/workflows/hd-indexer.yaml`. The workflow itself hasn't changed.

**The sources step ran on Haiku.** The workflow requests `claude-opus-5-5` for discovery and sources. The provider reported `claude-haiku-5-5` for sources in four runs: `830d9386`, `effb8811`, `854e7523` and `8a8b4f71`. Discovery always resolved to Opus. All nine sources steps resumed the discovery session, and the other five resolved to Opus, so resumption doesn't explain it. Sources is the only node with `WebFetch`, which summarises pages with a smaller model; whether that changes the reported model is untested. Either way, those four source judgements carry the limit of a model the workflow didn't ask for.

**The caps stop long source lists.** Discovery has `maxBudgetUsd: 1` and sources `2`. Six runs stopped at a cap:

| Run | Article | Stopped at | Cost |
|---|---|---|---|
| `aa6988f5` | open-agent-orchestration-upstream | discovery, $1 cap | $1.11 |
| `ee3313c8` | pinecone-weaviate-chroma-agent-retrieval | discovery, $1 cap | $1.70 |
| `2fb43a38` | production-led-security-maintenance | discovery, $1 cap | $1.13 |
| `85f534b0` | pinecone-weaviate-chroma-agent-retrieval | sources, $2 cap | $2.77 |
| `06f7ef98` | open-agent-orchestration-upstream | sources, $2 cap | $2.11 |
| `c67c6364` | production-led-security-maintenance | sources, $2 cap | $2.19 |

With discovery at $2 and sources at $4, every full run completed. Claude cost per run: `830d9386` $3.56, `b3d83e2a` $4.71, `effb8811` $3.98, `5972a5c7` $4.72, `854e7523` $4.57, `8a8b4f71` $4.61. Sources alone took $2.42 to $3.01, and vector discovery $1.67 to $1.72. The Codex review step reports no cost. Figures come from each run's log under `~/.archon/workspaces/_folder/*/logs/`.
