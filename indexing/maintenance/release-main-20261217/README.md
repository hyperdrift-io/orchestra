# Release of main 292f46f — 17 December 2026

Live is `orchestra-22a05c2036f6-20261216T0112`, read from the host. The candidate is main `292f46f`. Fifty-eight shared rendering files changed, so every article's template fingerprint moved.

[Render comparison](render-preservation.json): live against a loopback production build of the candidate (`next build`, no preview flag), using the unchanged `growth.indexer` fetch and `public_fingerprint`. Nine articles have unchanged source, identical semantic fingerprints and identical share-image bytes. The baseline keeps them; nothing else was grandfathered.

Twelve articles changed, in source or in render, and went to a full `hd growth indexing-review`:

- Source changed: the vector database, DSPy, OpenTelemetry, app operations and security maintenance articles.
- Render changed with the same text: the six UI and accessibility series articles gained the series hub as their middle breadcrumb, and the agent orchestration article, unsigned since 27 November, now names Hyperdrift rather than Yann VR as its structured author.

One review is ready and recorded: `future-ui-keep-your-place` (Archon `cb9ac46e`). Eight came back blocked on findings that need the writer and Yann:

| Article | Blocked checks | Archon run |
|---|---|---|
| app-operations-after-launch | sources | `5aba55c4` |
| dspy-reasoning-continuity | sources | `d378f758` |
| hands-free-app-control | semantic, sources | `eaa6410d` |
| is-ui-holding-us-back | visual, sources | `d63d551b` |
| opentelemetry-genai-conversation-id | semantic, sources, discovery | `157f1f35` |
| voice-through-mcp | visual, sources, discovery | `307f737e` |
| webmcp-actions-on-the-page | semantic, sources | `18ea1f5b` |
| web-accessibility-can-people-finish | sources | `a5a4f5f1` |

Three reviews couldn't finish: the vector database, agent orchestration and security maintenance articles each exceeded the workflow's cost cap, $1 on discovery and then $2 on sources. Their 14 and 16 December receipts no longer bound the candidate, and the vector receipt still cited Chroma's 22 December read cutoff, which the article now dates by month, so this commit removes both from `receipts.json`. Git history and the live release keep them.

This preserves earlier publication. It establishes neither editorial quality nor indexing.
