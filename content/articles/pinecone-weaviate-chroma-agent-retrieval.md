We asked a store holding three months of DeFi data for the current liquidity, fees and TVL of the Aave v3 USDC pool. The top answer was the snapshot from 1 September. Today’s came second.

That question came from Sentinel, the agent that gathers facts in Hydra, our multi-agent DeFi research prototype. Sentinel hands those facts to an Analyst agent, which decides whether a portfolio needs attention. When the facts are stale, so is the Analyst’s judgement. We fixed Sentinel’s retrieval, then ran Pinecone, Weaviate and Chroma through the same 41 questions to choose where its knowledge should live. Weaviate won, and Sentinel now runs on Weaviate in Hydra’s main branch. On our test, the filters on each query did more than the choice of database.

## What makes an agent’s retrieval different?

A chatbot searches for text that answers one person’s question. An agent asks the same questions every cycle while the answers change underneath it. Yesterday’s pool snapshot reads almost exactly like today’s, so semantic similarity can’t tell them apart. A closed governance vote reads like an open one. A hack described by its technique shares few words with the report that names it. Generic benchmarks rarely test those cases, so we built our test around them.

## How did we test?

We built a store that mimics three months of Sentinel’s work: 365 chunks fetched on 30 November 2026. It holds DefiLlama snapshots of nine pools, taken today and 1, 7, 30 and 90 days ago, documentation for Uniswap v3, Aave v3, Compound v3 and Curve, Snapshot governance proposals, open and closed, and DefiLlama’s feed of security incidents.

We wrote 41 questions and labelled the right answers. Four are the questions Sentinel asked before this work, word for word. The rest ask for today’s pool state, protocol mechanics, open votes, exploits described by technique and exact identifiers such as `isLiquidatable`. We picked the pool and documentation answers by hand. Incident and governance answers follow a rule, such as every open vote for the protocol.

Every store got the same Jina Embeddings v4 vectors, truncated from 2048 to 1024 dimensions. We ran each store in two modes: dense search on vectors alone, and hybrid search, which fuses vector similarity with keyword ranking. We ran both with and without the filters Sentinel now sends: document kind, protocol, status for governance, and a freshness window of one day for pools, 14 days for incidents and 30 for governance. The baseline was Hydra’s original setup: pgvector in Postgres with the full 2048-dimension vectors, exact search and no filters. It scored 0.811; the same pgvector search on the shared 1024-dimension vectors, with an HNSW index, scored 0.785. The main score is mean reciprocal rank (MRR): 1.0 means the right answer always came first, and a right answer always ranked second scores 0.5.

## Pinecone

Pinecone is a fully managed, serverless vector database. You create an index and send vectors, and Pinecone runs everything else, including hosted embedding and sparse models. The free Starter plan runs in AWS us-east-1, and paid plans start at $20 a month ([pricing](https://www.pinecone.io/pricing/)). Its strength is that there is nothing to operate.

For us, the cost was distance and moving parts. Our hybrid used a separate sparse index, fused in our own code, as Pinecone’s [hybrid search guide](https://docs.pinecone.io/guides/search/hybrid-search) describes for standard indexes. Pinecone also documents single-index hybrid and a Documents API; we tested neither. Every query crosses the network, and Pinecone retired its local emulator on 7 October 2026, so there is no local copy to develop against ([testing guide](https://docs.pinecone.io/guides/production/mock-the-api)).

## Weaviate

Weaviate is an open-source vector database with keyword search built in. Its client can launch a local embedded instance from your application, or connect to a server you host or to Weaviate Cloud, with the same query code. Its [hybrid query](https://docs.weaviate.io/weaviate/search/hybrid) fuses BM25F keyword ranking and vector similarity on the server, with the filters in the same query. Weaviate Cloud has a free tier of 100,000 objects and one collection, and Flex starts at $45 a month ([pricing](https://weaviate.io/pricing)).

Against it, [embedded mode](https://docs.weaviate.io/deploy/installation-guides/embedded) is marked experimental, so production needs a server. If you already run Postgres, that is one more service to look after.

## Chroma

Chroma is the quickest start: `pip install chromadb` gives you a persistent vector store inside your process, open source under Apache 2.0. It loaded our corpus in 0.1 seconds, and its dense search with metadata filters matched the others.

Its native hybrid search needs Chroma Cloud. Local Chroma 1.5.9 told us “Search is not implemented for Local Chroma” ([sparse vector search](https://www.trychroma.com/project/sparse-vector-search)), and Chroma is [winding down its Cloud](https://www.trychroma.com/cloud-wind-down): writes stop on 7 December 2026 and reads end on 22 December. Open-source Chroma continues. To test hybrid locally, we computed BM25 ourselves, built per filter and held in memory. That works at 365 chunks. It won’t at millions.

## How did they score?

{{visual:primary}}

Filters did more than any database. With Sentinel’s filters, dense search scored the same on all four stores: MRR 0.947 with the same four misses, up from 0.785 for the same vectors without filters, and no stale snapshot ranked first. On Sentinel’s own four questions, MRR rose from 0.42 to 1.00. Before, the open-votes question found no open vote in its top ten, and the incidents question led with a hack from early September.

Freshness turned out to be a window, not a score. With a two-day window for pools, yesterday’s snapshot still beat today’s on some questions. A one-day window fixed it.

Keyword search finished the job. The four misses had ranked second or third: the `isLiquidatable` function and three exploits described by technique, such as a lending market drained by inflating the price of an illiquid collateral. BM25 gives weight to rare words, so the identifier and the shared vocabulary lifted the right answer to the top. Pinecone and our BM25 on Chroma reached 1.00. Weaviate reached 0.988: 40 of 41 answers first, the other second, behind a neighbouring chunk of the same Compound documentation page.

Hybrid without filters was worse than where we started. Keyword matches on “USDC” or “Aave” pulled in the wrong pool and old votes, and pgvector’s unfiltered hybrid fell to 0.58 against the 0.81 baseline. Postgres full-text ranking (`ts_rank_cd`) also ignores how rare a word is, which is part of why pgvector’s filtered hybrid scored 0.915.

## Why Weaviate when two stores scored higher?

Weaviate runs keyword ranking, vector search and filters in one native query on the server. Pinecone needed two indexes and fusion in our code. Chroma’s perfect score belongs to our BM25, not Chroma’s, and its native hybrid runs only on a Cloud service that is closing. Weaviate also runs the same code embedded on a laptop and on a server in production, which lets a small team develop offline and deploy without a rewrite.

On accuracy, one answer at rank two out of 41 is effectively a tie. Latency doesn’t decide it either. Weaviate’s median hybrid query took 0.5 ms and Pinecone’s 367 ms, but we queried Pinecone’s us-east-1 region from London, and Sentinel asks a handful of questions per cycle. For a team in us-east-1 that wants nothing to operate, Pinecone is a strong choice.

The evidence has limits. Embedded Weaviate is experimental, so a long-running Hydra deployment points `WEAVIATE_URL` at a server. We didn’t test a BM25 extension for Postgres, which might close pgvector’s gap. And 365 chunks and 41 questions separate retrieval strategies clearly but say little about millions of vectors. We labelled the answers ourselves, and nobody else has checked them.

## What does Sentinel do now?

Weaviate is the default store in Hydra’s main branch. pgvector, Pinecone and Chroma stay available behind one setting, `HYDRA_VECTOR_STORE`, so we can rerun the comparison as the stores change.

Sentinel used to ask one similarity question per position, plus the same two general ones, and pass the top three passages to the Analyst with their average similarity as confidence. It now plans questions for each position: its pool, its protocol’s mechanics, open governance votes and recent incidents. Each question carries its own filter. Because the filter already guarantees the protocol, kind and window, confidence comes from age alone: 1.0 for a fact observed now, falling to 0.5 at the edge of its window. Every answer carries its evidence, with kind, protocol, age in hours and source URL. When nothing matches, Sentinel says why.

We ran it on 1 December against a store filled that morning, with a test portfolio of a Uniswap v3 pool, an Aave v3 lending pool and a Lido stETH position. Both pool questions returned that day’s snapshot at confidence 0.99. The open governance vote came back at 0.96, 54 hours old. Hydra doesn’t ingest Lido, so Sentinel returned no data and told the Analyst to treat that area as unknown. The whole step took 1.6 seconds, including embedding the questions. The day before, Hydra’s Analyst had rated its own confidence 0.4 because its research was thin. Now it can see how fresh each input is.

## How should you choose for your own agent?

Write down 30 to 40 questions your agent actually asks and mark the right answers. Run them on the store you already have, filters first: kind, source, status and a freshness window that matches how often each fact changes. Then add keyword search and see which misses it fixes. Compare databases only after that, and choose on operating reasons: where the store runs, what it costs to run and whether you can develop against it locally. Hydra’s code is private for now. The method needs nothing from it.
