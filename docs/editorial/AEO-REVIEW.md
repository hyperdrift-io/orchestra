# Article answer coverage

Retired 8 October 2026 (founder direction: quality over quantity, no filler): `the-bridge` (redirects to `evidence-that-starts-work`), `expertise-agents-can-use` (redirects to `/articles`), `connect-agents-to-existing-work` (duplicate of `webmcp-actions-on-the-page`, redirects there). The weekly `hd articles review` routine reports the catalogue against the standard.

Reviewed 29 September 2026 following the founder’s direction: every article is optimised to answer its reader’s question. Apply [ARTICLE-STANDARD.md](ARTICLE-STANDARD.md) and the workspace `meta/skills/hd-search-indexing/references/aeo.md` contract. These are editorial intent hypotheses, not measured query-volume claims.

| Canonical article slug | Primary reader question | Answer and evidence to preserve |
|---|---|---|
| `nvidia-blender-windows-vs-linux` | Which system rendered faster? | Ubuntu led by 2.16% across median totals on the same RTX 3090. Driver versions differed. |
| `nvidia-vram-test` | What should I check on a second-hand NVIDIA card? | Record errors and junction temperature through the workload and its pause. The GPU core alone missed the 96°C peak. |
| `nvidia-local-ai-windows-vs-linux` | Windows or Linux for local AI with NVIDIA? | Images stayed within 2% across systems once loaded; the coding assistant’s Windows generation rate fell 10%, 24% and 42% behind Ubuntu as the prompt grew from about 533 to 12,069 tokens, with identical tokens on both. Drivers differed (610.88 against 595.112.07), so gaps belong to each installation, not the OS alone; each coding length’s spread covers three different tasks. A required serving runtime can settle the choice first. |
| `nvidia-rtx-3090-benchmarks` | How do I compare my RTX 3090? | Match the OptiX version and device selection. Check three full runs, the measured ranges and separate memory and model timings. Image and coding medians are on both systems: 7.55 against 7.50 seconds per warm image, and 40.8 against 23.6 tokens per second at the longest prompt. |
| `lakebase-vs-document-databases` | How does Lakebase compare with MongoDB and Cosmos DB, and when should I choose each? | Define managed Postgres versus document modelling; compare relationships and transaction scope. Refund and support case demonstrate differing fits. Primary Databricks, PostgreSQL, MongoDB and Microsoft docs support capabilities; our fit recommendations remain labelled judgement. |
| `langchain-databricks-appkit-sse` | Should I use LangChain or Databricks AppKit to stream agent updates with SSE? | Distinguish runtime updates, the application contract and browser transport; choose by runtime/platform fit. LangChain, AppKit and MDN sources; approval/disconnect example is illustrative, AppKit agents plugin is beta. |
| `delegation-with-boundaries` | How much authority should an AI agent have, and how is it enforced? | Scope the job, restrict tools, separate observation/action and verify completion. Helm source and recorded sandbox demonstration; no universal security guarantee. |
| `evidence-that-starts-work` | What makes an AI daily brief useful for prioritising work? | Agree an ordering rule, retain supporting records and let people correct recommendations. Standup public source and recorded output; estimates are not measured completion times. |
| `production-led-security-maintenance` | Should a security fix for a live app wait for the next feature release? | No: repair from the deployed release, carry the fix back to development as an owned obligation, and refuse any later candidate missing the required fix. Prior art (Lambda, Cloud Run, Ubuntu, Git merge-upward, Flux, GitLab deployment safety, Red Hat backports, Amazon Inspector) cited; the combined contract is our proposed model; HD's own gap stated plainly. |
| `app-operations-after-launch` | Who should run a live app's operations after launch, and what should a founder keep? | Five recurring jobs; hand them to named owners with agents inside agreed limits and receipts; keep the decisions. Our fleet is the first tenant; automatic enrolment and the security carry-back loop are labelled as still being proven. Five reader questions work whoever runs the app. |
| `pinecone-weaviate-chroma-agent-retrieval` | Pinecone, Weaviate or Chroma: which vector database should an AI agent's retrieval use? | Filters for kind, source, status and freshness before choosing a store; then hybrid keyword ranking; then choose on operating reasons. Our 41-question benchmark on Hydra (365 chunks, labelled by us) and primary Pinecone, Weaviate and Chroma docs; Weaviate is our choice for Hydra, not a universal ranking. Unpublished; [record](vector-databases/README.md). |
| `growth-stack-single-point-of-failure` | Why has growth become the part of a startup most likely to fail, and what should a team check before adding another growth tool? | Poor product-market fit is the most common reason startups close, and the work of finding the market runs on tools that each see part of the customer; we read that as making growth the single point of failure. CB Insights, Carta and Benchmarkit on failure and slowing growth; Chiefmartec, MuleSoft and 2025–26 acquisitions on fragmentation; Salesforce, Gartner, Fivetran, dbt and Openprise on time and data; Stripe and Zuora on pricing change. The pivot link is our labelled inference, and vendor surveys are named as such. First step: list every tool that touches the customer record, its owner, its unique data and how to get that data out. Unpublished; [record](growth-fragmentation/README.md). |

`nvidia-windows-vs-linux-gaming` is on hold (Yann, 17 December 2026) until it has Windows and Ubuntu frame times from our own card. Its `publishedAt` is null and it is out of the Local AI series, so neither the hub nor Read next lists it. It ships separately once measured.

## Follow-up coverage

Database comparison: JSON versus relational modelling; multi-record transactions; Cosmos partition scope; when Databricks integration justifies Lakebase; when an existing database is the simpler option.

Streaming comparison: which layer emits events; approval authority; GET EventSource versus streaming POST; stored run state and disconnect recovery; SDK/plugin stability. Neither shared SSE transport nor JSON output makes unlike products interchangeable.

The other articles retain practical sections covering implementation boundaries, evidence limits and a scoped next step. Preserve those when refining their openings. Do not turn the catalogue into repeated boilerplate Q&A or broaden a prototype’s claims to match a query.

## Verification and measurement

All published articles have a topic-naming H1/search title and an opening answer that names its scope before the worked example. Canonical slugs remain stable. The database visual is labelled as an example and appears after the general comparison and transaction explanation. Essential conclusions remain in HTML.

At release, verify the generated page, Article/Breadcrumb JSON-LD, social image, sitemap and `llms.txt`; record actual production verification separately. Publication dates remain original and modification dates reflect these content edits.

Citation checks for this revision: **not measured**. Record engine, exact question, date, cited URL and mode when running them. Sitemap acceptance or crawler access does not establish citation. Review available GSC/Bing evidence and identifiable PostHog assistant referrals separately from qualified enquiries; do not infer a causal uplift from one response.


## Integrated Fleet / intelligence UI — published 24 October 2026

- Question: How can agents operate a self-hosted app fleet while the UI presents intel and completed work? Search intent hypothesis; demand unmeasured.
- Position: “UI is for intel. Agents are for operating.” Preserve the founder’s affirmative proposal and the capability it gives smaller operators.
- Page: `/articles/agent-driven-ui-intelligence-and-action`; the URL is unchanged through the editorial corrections.
- Evidence: recorded local Stack One automatic recovery. The replacement VPS is not commissioned; the wider operating model remains in development.
- Register and review: [Integrated Fleet editorial record](integrated-fleet/README.md). Wording approved by Yann on 24 October 2026 ([release candidate](integrated-fleet/RELEASE-CANDIDATE.md)); `publishedAt: 2026-10-24T02:11:00Z`. Verify the live page, JSON-LD, OG card, sitemap, feed and `llms.txt` after deploy and record them in `integrated-fleet/VERIFICATION.md`.


## DSPy drafts — 23 October 2026

| Canonical article slug | Primary reader question | Answer and evidence to preserve |
|---|---|---|
| `dspy-programmes-you-can-improve` | When should a team use DSPy, and how do signatures, modules, metrics and optimisation fit together? | Start with a repeatable task, examples and a baseline. Explain the evaluation loop and experimental RLM. Primary DSPy documentation; illustrative support workflow; no executed quality/cost benchmark. |
| `dspy-reasoning-continuity` | How can DSPy preserve reasoning between model calls and support a useful model handoff? | Separate canonical message storage, eligible provider replay and portable task context. Issue #10675, GBX's offered tests, pinned source inspection, seven-check local public-API example and provider contracts. Proposed change, no accepted contribution or universal replay claim. |

Both remain unpublished and noindex. Series evidence, voice and refresh requirements: [DSPy editorial record](dspy-series/README.md).

## Clear Mermaid draft — 30 October 2026

- Question: How can existing Mermaid flowcharts be easier to read in a web page?
- Answer: preserve the graph, follow its direction, connect named outcomes directly and offer readable-size navigation plus textual relationships. Use the browser for text and interaction.
- Evidence: seven-case, eight-round local prototype; recorded long-label example. Founder preference and automated checks have explicit limits. Beautiful Mermaid, Mermaid accessibility and W3C colour guidance are credited.
- Scope: checked flowchart subset; no published package/MCP, universal compatibility, accessibility conformance or independent comprehension result. Query demand and assistant citations are unmeasured.
- Copy and slots: [OSS series record](oss-better-standards/README.md); `publishedAt` remains null.

## OpenTelemetry #556 draft — 30 October 2026

- Question: How do I find every span of an AI agent conversation in OpenTelemetry, and should my instrumentation pass `gen_ai.conversation.id` to nested calls?
- Answer: since PR #556 (merged 30 October 2026), instrumentations may pass the conversation ID to nested instrumentations in the same process, prefer the library's own value, share nothing unlisted and record it only on signals that define it. Agent names stay per operation; main-agent naming continues in draft #385.
- Evidence: the public PR, issue #522, the merged README section, the attribute definition and the repository's reference reports read at upstream main 6f98aef (30 libraries; 11 of 43 library-span pairs record the ID).
- Scope: Development-status conventions with no tagged release; the rule is optional; the trace visual is illustrative; reference scenarios show what each exercises, not full library capability. Orchestra runs no OpenTelemetry instrumentation of its own yet. Query demand and assistant citations are unmeasured.
- Copy and slots: [OSS series record](oss-better-standards/README.md); `publishedAt` remains null.

## Traction: motivation — 11 November 2026

`give-motivated-founders-a-fair-chance` answers why Yann built Traction and what contribution remains with the founder. It is a personal position, grounded in his supplied experience and reviewed wording. No search-volume, ranking, independent adoption or growth claim. See [series record](traction-series/README.md). Discovery and commercial outcomes remain unmeasured until the authorised release and subsequent evidence.

## Traction parts four and five — drafts, 10 December 2026

`traces-before-summaries` answers what the 2026 research on self-improving agent harnesses says to adopt and when each tool fits. Answer: give the improving agent raw traces, keep edits small and structural, accept them on unseen cases and keep the grader out of reach; the published code, prompt optimisers, unattended self-modification and model-written context files each fit a stated condition. "What is a meta-harness?" is answered in one sentence under that heading. Evidence: two papers read in full, the others from abstracts or a named table or appendix, one vendor report labelled as such, and Hyperdrift's runs of 7 and 9 December.

`measure-the-file-before-you-cut-it` answers what each always-loaded agent file is worth and how to measure it. Answer: on our routing and one four-case role suite, removing the lead's spec collapsed routing, removing the writing guidance raised it slightly, and the other three showed no measurable effect; neither suite tests what the philosophy file is for. Follow-ups: how to run the measurement, whether a harness search held on unseen questions (28 of 30 key facts against 14 and 13, not deployed) and whether traces beat summaries for us (no verdict). Evidence: Hyperdrift's runs of 10 December, with their stated limits.

Search demand and citations are unmeasured for both. See [series record](traction-series/README.md); `publishedAt` remains null.
