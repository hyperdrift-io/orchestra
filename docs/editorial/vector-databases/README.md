# Which vector database should you use?

Author: Yann VR. Audience: builders choosing a vector database for an agent. Question: which of Pinecone, Weaviate and Chroma should an agent's retrieval run on, and what matters more than that choice?

[Article](../../../content/articles/pinecone-weaviate-chroma-agent-retrieval.md), originally scheduled for Thursday 3 December 2026 at 09:00 London (`publishedAt: 2026-12-03T09:00:00Z`) on the HD site. Slug `pinecone-weaviate-chroma-agent-retrieval`, order 25.

## Brief

Yann asked for an engaging article comparing Pinecone, Weaviate and Chroma in a real context: present, analyse, compare and test each against our Hydra improvement, and pick a winner. The work behind it had to land in code: Hydra's retrieval revamped to current practice, and the winner integrated so the article serves a real purpose. It belongs on the HD site's articles, not the legacy blog.

## Evidence

All scores come from Hydra's benchmark on `hyperdrift-io/hydra` master:

- Code and results: commit `527fb7e`, `hydra/bench.py`, `docs/bench/results.json`, `docs/bench/queries.json`, `docs/bench/corpus.jsonl`. 365 chunks fetched on 30 November 2026, 41 labelled questions, Jina Embeddings v4 truncated to 1024 dimensions, three repeats per query for latency.
- Sentinel run on Weaviate: `docs/runs/2026-12-01.md` (commit `ac222d6`, hash reference corrected in `124ae80`).
- Pinecone ran on the free Starter plan in AWS us-east-1, queried from London. Weaviate ran embedded (1.40.2), Chroma 1.5.9 locally, pgvector in local Postgres.

Vendor claims link to primary sources in the article: Pinecone pricing, hybrid search guide and the retired local emulator; Weaviate hybrid search, embedded mode and pricing; Chroma sparse vector search and the Cloud wind-down notice. Checked 30 November and 1 December 2026.

The answers were labelled by us and nobody else has checked them. The article says so.

## Decisions

- Weaviate wins on operating reasons, not score: one native hybrid query with filters, the same code embedded and on a server. Pinecone and our BM25 on Chroma scored 1.000 against Weaviate's 0.988; the article treats one answer at rank two as a tie and explains why.
- Revised after Yann’s Fleet feedback on 6 December. The title asks which vector database to use. The four measured stores retain their benchmark. The wider comparison covers Qdrant, Milvus, OpenSearch and MongoDB from their vendor documentation. Selection depends on the workload and the system the reader already operates.
- The visual uses dots on a 0.5–1.0 axis, not bars, so a truncated axis doesn't exaggerate the gaps. Weaviate is marked in gold as the chosen store; the dashed line is Hydra's original setup.
- Original publication plan. Chroma Cloud's closing dates (writes stop 7 December, reads end 22 December 2026) are stated as dated facts. Rechecked 1 December with Pinecone's plans and the emulator's end of life; publishing on 3 December keeps “writes stop” in the future.
- Publication: Thursday 3 December, the site's article day, before Chroma's 7 December date. Yann's profile post goes out the same morning and the company Page post on 4 December, both waiting for his Approve on Fleet.

- Correction, 12 December 2026, from the 4 December indexing review: Hydra's original setup (pgvector, 2048 dimensions, exact search, no filters) scored 0.811, and the same pgvector search on the shared 1024-dimension vectors scored 0.785. The filter effect is the like-for-like 0.785 → 0.947; the article and the visual now say so and name the baseline. Embedded Weaviate is described as a local instance the client launches, not a process it runs inside.

- Revision, 16 December 2026, from the exposure review (`.growth/editorial/2026-12-16-exposure-tests/article-review.md` in the HD workspace), for Yann's review before release. Every citation now has a source note, so it opens in place or with a reviewed summary. The method states the fusion (Weaviate relative score at alpha 0.5; our RRF, k = 60, depth 50, for the other three), versions and latency runs from `hyperdrift-io/vector-db-benchmark` at `412c966`. The body says why the dense ranking tied (median 17 candidates after filtering, identical top three on all 41 questions) and where engines differ, citing ACORN, Weaviate's filtering, pgvector 0.8.0 and Qdrant's filterable HNSW. The chart labels whose fusion produced each hybrid score and no longer shows latency. The untested-database section is one sentence. Pinecone's hybrid guide changed since 1 December: the article now names its client-side RRF pattern and the Documents API.
- Second revision, 16 December 2026, from the acceptance review (`.growth/editorial/2026-12-16-exposure-tests/acceptance-review.md`). The repository holds a manifest and fetch script, not the corpus, and the article says a rebuild matched 317 of 365 chunks. The tie reads as likely, not certain: pgvector stored `halfvec`, and ten questions kept 60 or 166 candidates. The untested stores now follow from what the reader already runs (OpenSearch and MongoDB hybrid search checked 16 December; Qdrant and Milvus fuse in one query). Pinecone's guide files the two-index setup under legacy indexes. Chroma's closure is dated by month, since 22 December would go stale. Benchmark commit `322b0ae`, which the review read, was amended with README changes only and published as the signed `412c966`; data and harness are identical.
- Repository public, 17 December 2026: [`hyperdrift-io/vector-db-benchmark`](https://github.com/hyperdrift-io/vector-db-benchmark) opens without signing in, its head is the signed `412c966`, and the article's links to it ship with this revision.

## Hero

Brief: filters do the work, and the stores behind them behave alike. A gold sieve holding many cards, identical plain boxes behind, one mint-edged card through. Avoid screens, robots, clocks, people and any number. Conceptual editorial art, not evidence.

Recraft `recraftv4_1_pro` through `scripts/generate-recraft-asset.mjs`, 16:9 (2688 × 1536), HD palette in the prompt, no style reference. Three images at 210 units: 630 units, balance 7,601 before, 6,971 after. [Prompt](hero-prompt.txt).

| Candidate | Decision |
| --- | --- |
| Sieve, first | Kept: the sieve, the boxes and the one mint card read at a glance at 360 px and in the 1200 × 630 share crop. Five boxes, not four; nobody counts them. |
| Sieve, second | Runner-up: four boxes and a falling card tell the story, but the mint edge is faint at thumbnail size. |
| Card drawer | Dropped: handsome, but reads as a filing tray; the filter idea is lost. |

Export: resized to 1600 × 914 and centre-cropped to [1600 × 900](../../../public/articles/vector-databases/filters-sieve-v1.jpg), JPEG quality 82, 191,885 bytes. Originals and dropped candidates stay outside Git.

## Verification

- `npm test` 102 of 102, `npm run build` and type checking passed.
- Preview at desktop and 375 × 812: mode switching, values, axis labels and the "Hydra before" label without collision, the stacked mobile layout, the hero beside the title and on mobile, and the rendered 1200 × 630 share card. No console errors.
- `check_copy.py` passed on the article.

Limits: `npm run lint` isn't a check here (no ESLint config, it prompts for setup). No real phone, and no independent editorial read.

## Open

The article is live only after a release build on or after 3 December 09:00 London: the article pages are generated at build time. The legacy copies on the old blog (labs article on `fix/apps-hydra-article-flip`, branch `content/vector-db-article`, CONTENT_RELEASE row 57) and Hydra's superseded branch `retrieval/2026-11` should be retired.
