We asked a store holding three months of DeFi data for the current liquidity, fees and TVL of the Aave v3 USDC pool. The top answer was the snapshot from 1 September. Today’s came second.

That question came from Sentinel, the agent that gathers facts in Hydra, our multi-agent DeFi research prototype. Sentinel hands those facts to an Analyst agent, which decides whether a portfolio needs attention. When the facts are stale, so is the Analyst’s judgement. We fixed Sentinel’s retrieval, then ran Pinecone, Weaviate and Chroma through the same 41 questions to choose where its knowledge should live. We chose Weaviate for its native hybrid query and local deployment. Sentinel now uses it in Hydra’s main branch. On our test, the filters on each query did more than the choice of database.

## What makes an agent’s retrieval different?

A chatbot searches for text that answers one person’s question. An agent asks the same questions every cycle while the answers change underneath it. Yesterday’s pool snapshot reads almost exactly like today’s, so semantic similarity can’t tell them apart. A closed governance vote reads like an open one. A hack described by its technique shares few words with the report that names it. Those three failures shaped the questions in our test.

## How did we test?

We built a store that mimics three months of Sentinel’s work: 365 chunks fetched on 30 November 2026. It holds DefiLlama snapshots of nine pools, taken today and 1, 7, 30 and 90 days ago, documentation for Uniswap v3, Aave v3, Compound v3 and Curve, Snapshot governance proposals, open and closed, and DefiLlama’s feed of security incidents.

We wrote 41 questions and labelled the right answers. Four are the questions Sentinel asked before this work, word for word. The rest ask for today’s pool state, protocol mechanics, open votes, exploits described by technique and exact identifiers such as `isLiquidatable`. We picked the pool and documentation answers by hand. For the governance questions, each open vote for the protocol counted as a relevant answer. We scored the rank of the first relevant result. That tells us how quickly one open vote appeared. It does not measure how many of the open votes we retrieved.

We measured mean reciprocal rank (MRR). An answer in first place earns 1, second place earns ½ and third earns ⅓. The score averages those values across the questions.

Hydra’s original pgvector setup scored 0.811 with 2048-dimensional Jina v4 embeddings and exact search. For the comparison we shortened the same vectors to 1024 dimensions. Unfiltered pgvector with an HNSW index then scored 0.785. We used that as the reference for the four stores. We ran dense and hybrid search with filters on each store, and hybrid search without filters on all four. The filters covered kind, protocol, governance status and age. Pool snapshots had a one-day window and governance items a 30-day window. Sentinel’s recent-incident question used 14 days. The six questions about exploit techniques used 120.

Every store used cosine distance and its default index settings, and pgvector ran with iterative index scans. Only Weaviate fused keyword and vector results itself, on the server, with relative score fusion at alpha 0.5. For the other three the fusion was our code: [reciprocal rank fusion](https://cormack.uwaterloo.ca/cormacksigir09-rrf.pdf) over the top 50 of each ranking, with the k = 60 that Cormack, Clarke and Büttcher set when they introduced it at SIGIR 2009. pgvector merged HNSW with Postgres full-text ranking in one SQL statement. Pinecone merged a dense index with a sparse one built by its `pinecone-sparse-english-v0` model. Chroma merged its dense results with BM25 we computed in memory. We ran Chroma 1.5.9, embedded Weaviate 1.40.2, PostgreSQL 18.7 with pgvector 0.8.7 and Pinecone’s Starter plan. Each latency figure is the median of 123 timed queries, every question three times, from one run on one machine. The questions, labels, harness, each question’s top results and a script that refetches the corpus from its sources are in [our benchmark repository at signed commit 412c966](https://github.com/hyperdrift-io/vector-db-benchmark/tree/412c966). The sources move on, so a rebuild on 16 December matched 317 of the 365 chunks. Nine of the misses can never match: the 30 November pool snapshots, which used fields only DefiLlama’s live feed carries. They answer the 12 questions about current pool state, two of them Sentinel’s, so a rerun can’t reproduce those scores exactly.

## pgvector

If your agent already keeps its data in Postgres, [pgvector](https://github.com/pgvector/pgvector) is the first option we’d try. The vectors and the fields you filter on can share a table. On our 365 chunks, getting the date and protocol right took filtered vector search as far as any of the three specialist stores. For hybrid search we combined it with Postgres full-text ranking. That choice mattered for the few answers still out of place.

## Pinecone

Pinecone is a fully managed, serverless vector database. You create an index and send vectors, and Pinecone runs everything else, including hosted embedding and sparse models. We used its free Starter plan in AWS us-east-1. For a production workload, check the plan minimum and the cost of reads in your region. [Pinecone pricing](https://www.pinecone.io/pricing/).

For us, the cost was distance and moving parts. Our hybrid used a dense index and a separate sparse index, merged in our own code with reciprocal rank fusion. Pinecone’s [hybrid search guide](https://docs.pinecone.io/guides/search/hybrid-search) now files that two-index setup under legacy indexes. For new text workloads the guide now recommends its Documents API, which keeps full-text fields and vectors in one index. We didn’t test it. Every query crosses the network, and Pinecone retired its local emulator on 7 October 2026, so there is no local copy to develop against ([testing guide](https://docs.pinecone.io/guides/production/mock-the-api)).

## Weaviate

Weaviate is an open-source vector database with keyword search built in. Its client can launch a local embedded instance from your application, or connect to a server you host or to Weaviate Cloud, with the same query code. Its [hybrid query](https://docs.weaviate.io/weaviate/search/hybrid) fuses BM25F keyword ranking and vector similarity on the server, with the filters in the same query. We ran the benchmark locally. If you want a managed deployment, size the collection and check the [Weaviate Cloud plans](https://weaviate.io/pricing).

Against it, [embedded mode](https://docs.weaviate.io/deploy/installation-guides/embedded) is marked experimental, so production needs a server. If you already run Postgres, that is one more service to look after.

## Chroma

Chroma is the quickest start: `pip install chromadb` gives you a persistent vector store inside your process, open source under Apache 2.0. It loaded our corpus in 0.1 seconds, and its dense search with metadata filters matched the others.

Its native hybrid search needs Chroma Cloud. Local Chroma 1.5.9 told us “Search is not implemented for Local Chroma” ([sparse vector search](https://www.trychroma.com/project/sparse-vector-search)), and Chroma [scheduled its Cloud to close](https://www.trychroma.com/cloud-wind-down) in December 2026, with writes ending on 7 December. Open-source Chroma continues. To test hybrid locally, we computed BM25 ourselves, built per filter and held in memory. We measured that approach on 365 chunks. A larger corpus would need its own memory and latency test.

## How did they score?

{{visual:primary}}

With Sentinel’s filters, dense search scored the same on all four stores: MRR 0.947, with the same top three results for every question. The setup made a tie likely. Each store held the same vectors, pgvector at half precision, and the filters left few candidates: 17 chunks for the median question, ten or fewer for 18 of the 41. On this corpus, dense search couldn’t separate the stores.

Without filters, pgvector scored 0.785 on the same vectors. On Sentinel’s own four questions, adding filters to 1024-dimensional pgvector took MRR from 0.375 to 1.00. No stale snapshot ranked first in the filtered runs. In this corpus the one-day window left only today’s. Before, the open-votes question found no open vote in its top ten, and the incidents question led with a hack from early September.

The window had to be tight. With a two-day window for pools, yesterday’s snapshot still beat today’s on some questions. A one-day window fixed it.

Databases do differ when a restrictive filter meets millions of vectors. Filtering after an approximate search can return too few results, and filtering during it can cut the graph the index walks. Weaviate made [ACORN](https://arxiv.org/html/2403.04871v1) (Patel and colleagues, SIGMOD 2024) its [default filter strategy](https://docs.weaviate.io/weaviate/concepts/filtering), pgvector 0.8.0 added [iterative index scans](https://www.postgresql.org/about/news/pgvector-080-released-2952/), and Qdrant adds [graph edges for some indexed filter values](https://qdrant.tech/articles/filtered-vector-search-acorn/) and chooses a search strategy per query. If your agent filters millions of records down to a handful, that is the test to run.

Adding keyword search improved the filtered results on three stores. Four questions had a labelled answer in second or third place: the `isLiquidatable` function and three questions describing exploits by technique. For one technique question with a single labelled incident, that incident moved from second on filtered dense search to first on Weaviate’s filtered hybrid search. BM25 gives weight to rare words, which may be why the identifier and the shared vocabulary lifted the right answer to the top. With our fusion, Pinecone and Chroma reached 1.00. Weaviate’s native query reached 0.988: 40 of 41 answers first, the other second, behind a neighbouring chunk of the same Compound documentation page.

On pgvector, hybrid search without filters scored below dense search without filters. Keyword matches on “USDC” or “Aave” pulled in the wrong pool and old votes, and pgvector scored 0.581 with unfiltered hybrid search and 0.785 with unfiltered dense search on the same vectors. With filters, adding Postgres full-text ranking (`ts_rank_cd`) lowered pgvector’s score from 0.947 to 0.915. We didn’t isolate the cause.

## Why Weaviate when two stores scored higher?

Weaviate runs keyword ranking, vector search and filters in one native query on the server. The two perfect scores measure our fusion code as much as the stores. Pinecone’s came from two indexes merged in our code. Chroma’s came from BM25 we wrote, because its native hybrid runs only on a Cloud service Chroma scheduled to close on 22 December 2026. Weaviate also runs the same code embedded on a laptop and on a server in production, which lets a small team develop offline and deploy without a rewrite.

On accuracy, one answer at rank two out of 41 is effectively a tie. Latency doesn’t decide it either, and our figures can’t rank the stores on it. The three local stores answered in about a millisecond. Pinecone’s medians measure the network from London to us-east-1: 110 ms for dense search, and 367 ms for hybrid, which made three calls per question for the sparse embedding and the two index searches. Sentinel asks a handful of questions per cycle. For a team in us-east-1 that wants nothing to operate, Pinecone is a strong choice.

The evidence has limits. Embedded Weaviate is experimental, so a long-running Hydra deployment points `WEAVIATE_URL` at a server. We didn’t test a BM25 extension for Postgres, which might close pgvector’s gap. And 365 chunks and 41 questions separate retrieval strategies clearly but say little about millions of vectors. We labelled the answers ourselves. Nobody else has checked them yet, and the labels are in the repository for anyone who wants to.

## What does Sentinel do now?

Weaviate is the default store in Hydra’s main branch. pgvector, Pinecone and Chroma stay available behind one setting, `HYDRA_VECTOR_STORE`, so we can rerun the comparison as the stores change. Hydra’s repository is private, so this section reports our own records.

Sentinel used to ask one similarity question per position, plus the same two general ones, and pass the top three passages to the Analyst with their average similarity as confidence. It now plans questions for each position: its pool, its protocol’s mechanics, open governance votes and recent incidents. Each question carries its own filter. Because the filter already guarantees the protocol, kind and window, the score Sentinel calls confidence now measures freshness alone: 1.0 for a fact observed now, falling to 0.5 at the edge of its window. Every answer carries its evidence, with kind, protocol, age in hours and source URL. When nothing matches, Sentinel says why.

We ran it on 1 December against a store filled that morning, with a test portfolio of a Uniswap v3 pool, an Aave v3 lending pool and a Lido stETH position. Both pool questions returned that day’s snapshot with a freshness score of 0.99. The open governance vote came back at 0.96, 54 hours old. Hydra doesn’t ingest Lido, so Sentinel returned no data and told the Analyst to treat that area as unknown. The whole step took 1.6 seconds, including embedding the questions. The day before, Hydra’s Analyst had rated its own confidence 0.4 because its research was thin. Now it can see how fresh each input is.

## How should you choose for your own agent?

Write down 30 to 40 questions your agent actually asks and mark the right answers. For an exact pool lookup, also try fetching the latest eligible row by pool ID. That gives semantic retrieval a simple control to beat. Run the questions on the store you already have, filters first: kind, source, status and a freshness window that matches how often each fact changes. Then add keyword search and see which misses it fixes. Compare databases only after that, and choose on operating reasons: where the store runs, what it costs to run and whether you can develop against it locally. If your data already lives in [OpenSearch](https://docs.opensearch.org/latest/vector-search/ai-search/hybrid-search/index/) or [MongoDB](https://www.mongodb.com/docs/vector-search/hybrid-search/hybrid-search-overview/), test their hybrid search before adding a store. If you need a dedicated one, [Qdrant](https://qdrant.tech/documentation/search/hybrid-queries/) and [Milvus](https://milvus.io/docs/multi-vector-search.md) also fuse keyword and vector results in one query. We didn’t test these four. [Our benchmark repository](https://github.com/hyperdrift-io/vector-db-benchmark) runs the four we did, if you’d rather start from our harness.
