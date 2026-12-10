Most teams that run AI agents hand them a file to read before every task: a CLAUDE.md, an AGENTS.md, a page of rules. Our agents start with five. On 10 December we took each one away in turn and reran our evals. One of the five moved a score.

Hyperdrift is a small company whose apps are built and run by AI agents, and Traction is the growth team we offer a founder for their app. In [part four](/articles/traces-before-summaries) we went through the 2026 research on improving an agent’s harness: its prompt, its tools, what it is shown and how its work is checked. This part reports the three tests we ran that day, what each can and can’t tell us, and how to run the first one on your own files.

Only one file clearly moved a score, and it is the one that defines the agent’s job. Three changed nothing our evals can measure, and those evals don’t cover what one of the three is for. The fifth sat at the edge of the noise. A search over the structure of one agent produced a version that got 28 of 30 key facts right on questions it had never seen, against 14 for the current one. It isn’t deployed. The third test set traces, the full records of an agent’s runs, against summaries of them. It has no verdict yet.

## Why measure a file at all?

Extra instructions used to be partly ignored. In its abstract, the 2025 [IFScale benchmark](https://arxiv.org/html/2507.11538v1) reports that the best of 20 models followed 68% of 500 instructions. A re-run by [Arize](https://arize.com/blog/llm-instruction-following-benchmark-2026/), a vendor, reports 2026 models reaching 100% at 500. If that holds, extra text is less likely to be ignored. It gets followed and paid for.

ETH Zurich [measured that](https://arxiv.org/html/2602.11988v3) for the context files many repositories give coding agents. On the study’s own 138 tasks from 12 repositories, files written by developers raised success by 2.4%, which was not statistically significant, and raised cost by up to 19%. Files written by a model lowered success by 2% and raised cost by 23%. Agents did follow the files: a tool named there got used. Overviews of the codebase didn’t shorten the search. OpenAI’s [account of its own harness](https://openai.com/index/harness-engineering/), a vendor report with no measurement, says one large instruction file failed and a map of about 100 lines pointing to structured documents worked.

Before our run, the research note recorded what we expected from that study: “a small change in success and up to 20% in cost, so the likely gain is speed and spend”.

## What were our five files worth?

The five are our philosophy, which says who we serve and what good work looks like; our working agreement; AGENTS.md, a map of the workspace; the writing skill with its voice guide; and the spec of our lead. A spec is the document that defines an agent’s job. The lead is the agent that takes a request and hands each part to the right specialist. Each file is between 4 and 10 kilobytes.

The control run loads all five in full before the task. Every other run drops one from that start and leaves it on disk, where the agent can still open it. So the test compares always loaded with read on demand. We scored two suites. Routing asks whether the lead hands 36 practice requests to the right specialist. The second gives our builder, the agent that changes code, four cases judged by another model.

Without its spec, the lead’s routing score fell from 0.87 to 0.18. It passed 6 of 36 requests. That file is the lead’s own job description, so the fall mostly shows that the eval measures the lead. Without the philosophy, the working agreement or AGENTS.md, routing scored between 0.85 and 0.90. The control’s own two passes scored 0.84 and 0.90, so that is no measurable effect. The builder’s scores moved by less than the control’s spread in every run. Without the writing skill and voice guide, routing scored 0.92 and 0.96, a little above the control and at the edge of the noise.

Cost told us less than we expected. Builder runs with all five files loaded read 15,000 to 20,000 more tokens than runs missing any one of them, for no gain in score. Routing showed no pattern. Cost per run moved a few cents either way, and every run with a file missing took more turns.

So the expectation held on success. On cost it held in one suite, where the full set read 12% to 17% more tokens, and didn’t show in the other.

Those numbers come with limits. We planned five passes per run. At list price that would have cost about $450 for routing alone, so most routing runs got one pass and the builder suite got five. The builder suite has four cases, so one case is a quarter of the score and only a large effect shows. One of its cases failed in every run, including a run with nothing loaded. These were practice cases, and the held-out requests weren’t used. And neither suite tests what the philosophy is for, which is judging whether a piece of work serves the mission. The result says routing and the builder’s checks don’t need it loaded up front. It doesn’t say the file is idle.

Nothing was cut. The run ended in proposals: read the working agreement on demand, drop the voice guide from the lead, which hands writing to a specialist, and keep the philosophy and AGENTS.md loaded until a case that tests judgement can settle each. The whole test took 387 runs, $137 at list price.

## Run it on your own file

You need tasks you can score and a way to start the agent with or without a file.

Run the full set at least twice with everything loaded. The gap between those runs is your noise. Then, for each file, run the same tasks with it left out of the start and still on disk. Count a difference only when it is larger than the noise, and record tokens, turns and time beside the score.

Run once without the agent’s main prompt. If the score doesn’t collapse, your eval isn’t measuring the agent. Before you cut a file that moved nothing, ask whether any task covers its job. If none does, write that task first.

Stamp every result with the revision it tested. Until 10 December ours weren’t, and a score you can’t tie to a version can’t guide the next change.

## A harness search, accepted on unseen questions

Traction’s Growth Manager is the part of Traction a founder talks to. It answers from the founder’s records. We ran a small version of the search the research describes: one proposing agent and three rounds of two candidates, with every earlier candidate’s code, scores and traces on disk. The agent could change how the Growth Manager reads records and nothing in its prose instructions.

We wrote 24 new questions: 10 that need several lookups, 8 that depend on an earlier message and 6 that call for judgement. Nine were held out by a rule fixed before any score, and the proposing agent never saw them. First we ran the current version twice on the other 15. The two runs differed by one answer and by 23% in cost, so a candidate had to beat that margin to count.

Each candidate came with a prediction, checked after scoring. Two changes carried the gain: reading long lists as tables of short fields, and an opening that totals the open work. Each fixed different questions. Most predictions held. The clearest misses were on cost, twice because a single question read a very large table.

On the nine held-out questions the finalist got 28 of 30 key facts right. The current version got 14 and 13 in two runs. The finalist made one wrong claim, against one and three. It took 21 turns against 32 to 36, 26% to 37% less time and 13% to 21% less money. The acceptance rule was fixed before scoring: beat the current version by more than the run-to-run difference and by more than one key fact, with no more wrong claims. The run-to-run difference was one fact. The margin was 14 to 15.

Here is what that doesn’t show. The finalist ran once on the held-out questions, and every question came from one app’s records. The search compared it with the version checked in when the search began. Our main branch has gained two changes since, and the candidate as merged with them hasn’t been scored. Two existing tests pin the behaviour it changes and fail on its branch. One answer key is disputed. Every version was marked down on it, so the verdict doesn’t turn on it, and no key was changed. One question is noisy: it drew a wrong “yes” in 4 of 10 runs across candidates. A read with an empty identifier isn’t guarded. Against the version before the index, which answers in 9 turns and gets 3 of the 30 facts, the finalist takes two and a half times as long and costs 45% more.

Nothing is deployed, and a patch goes live only on my decision. The search and its held-out runs cost about $85 at list price.

## Traces against summaries: no verdict yet

In the Meta-Harness paper’s one comparison, an improving agent learned from raw traces and almost nothing from summaries of them. We tested that on our lead. Two fresh agents got the same five failing practice requests and the same task: three edits at most to our specs, no growth in their size, and a prediction for each case. One read our weekly review and the pack behind it, 17 files. The other scanned 45 raw traces and read seven closely. By their own counts they read about 45,000 and 70,000 tokens.

Both fixed four of the five cases, up from one. On a stricter count, where the first hand-off must be right, the trace reader fixed four and the summary reader two. Each missed one of its own predictions, on a different case. The trace reader made one case worse: in two runs of three, the lead stopped handing the work to anyone. The summary reader’s diagnosis was wrong even where its predictions held. It misread a line in the case list and concluded the lead had called no specialist. The traces show the lead had called the wrong one first.

That is a better diagnosis for 25,000 more tokens of reading. It isn’t a verdict. Both agents saw these five cases. Each case ran three times, and one run can turn a case. The 31 practice requests that already pass weren’t rerun, so we don’t know what either patch breaks. A stale folder of cases from 7 December added ten errors to the first run, and the build now refuses to start when it finds one. The deciding run uses ten requests neither agent has seen, and it waits on my labelling them. Neither patch is in use. These evals cost $17.67 at list price, and the proposing agents’ own cost wasn’t recorded.

## What becomes possible?

Our results now say which revision they tested. That gives us the folder part four describes: versions, scores and traces an agent can read. Three questions stay open: which reader wins on unseen requests, how the merged Growth Manager file scores, and what the philosophy is worth on a case that tests judgement.

If you try one of these on your own agents, start with the file test. It needs only tasks you can score. Ours showed us a file that our evals don’t test at all.
