A language model works inside a harness: its prompt, its tools, what it is shown, what it remembers and how its work is checked. This year a line of research started asking an agent to improve that harness by itself, by reading how the earlier versions performed. We read it to decide what Hyperdrift should adopt.

We adopted the method and installed nothing. Show the improving agent the raw record of what happened. Keep its edits small and structural. Accept an edit only after it passes cases the agent has never seen, graded by something it can’t reach. If you run agents and keep the records of their runs, you can start the same way this week.

A word on the reading. We read the Meta-Harness paper and the ETH Zurich study of AGENTS.md files in full. We read the other papers from their abstracts and say so where we cite them. Posts from Anthropic, OpenAI, LangChain and Arize are each company’s account of its own work. We call those vendor reports, and none has been reproduced independently.

## What is a meta-harness?

In March a Stanford-led team published [Meta-Harness](https://arxiv.org/html/2603.28052v1). They gave a coding agent a folder holding every earlier version of a harness, with its code, its scores and the full trace of every run. The agent reads the folder with ordinary file tools and writes the next version. It opened a median of 82 files per round, about as many traces as code files. A typical search tried roughly 60 versions over 20 rounds. The [code](https://github.com/stanford-iris-lab/meta-harness) is public.

The authors report that harnesses found this way beat the strongest published system on text classification by 7.7 points, with a quarter of the context. On a coding benchmark, TerminalBench-2, theirs scored 76.4%, second among agents built on the same model. They state the limits themselves. On that coding benchmark the search and the final score used the same 89 tasks. They couldn’t reproduce the entry ranked above theirs from its public code.

## The record beats the summary

The most useful result in the paper is a comparison between three versions of the improving agent. One saw only the scores of earlier attempts. One saw scores and a written summary of each run. One saw the raw traces. The median accuracy of the harnesses they found was 34.6, 34.9 and 50.0. The summaries added almost nothing to the scores.

The middle number describes our own setup. Our weekly review of the agents works from a prepared summary of what happened. By this comparison, that review learns about as much as it would from the scores alone.

Two vendor reports describe the same habit. LangChain [says](https://www.langchain.com/blog/improving-deep-agents-with-harness-engineering) its coding agent went from 52.8% to 66.5% on the same benchmark with the model held fixed, using agents that read traces and suggested harness changes. Anthropic’s guide to [writing tools for agents](https://www.anthropic.com/engineering/writing-tools-for-agents) recommends pasting evaluation transcripts into Claude Code and checking the result on a held-out set.

## Small structural edits travel, prose doesn’t

On the coding benchmark, Meta-Harness’s first six rounds all scored below the 64.4% it started from. The first two had bundled prompt rewrites with their fixes. The seventh only added something. It ran one shell command before the first model call and showed the model a snapshot of its environment. That was the best version of the run.

[Agentic Harness Engineering](https://arxiv.org/html/2604.25850v5), a later paper, takes this further. Its abstract reports ten rounds taking the same benchmark from 69.7% to 77.0%, with the gains coming mainly from tools, middleware and long-term memory, ahead of the system prompt. The finished harness also helped three other model families. The authors suggest that structure transfers across models where prose strategy does not. Each edit carries a prediction, checked against the next round.

That matters to us because our instinct, when an agent gets something wrong, is still to edit its instructions. In [Evals before rules](/articles/alignment-before-rules) we counted 324 “do not” instructions that had grown that way.

## Big rewrites learn the test

Three more 2026 papers, read from their abstracts, agree on the failure. [RRSI](https://arxiv.org/html/2609.24972v3), which shares an author with Meta-Harness, finds that unrestricted harness evolution memorises its training tasks, and the gains shrink or vanish elsewhere. Capping how many edits one candidate may bundle, and screening out benchmark-specific ones, gave up to 4.3 points on five benchmarks the search never saw, with 30% fewer tokens.

[Self-Harness](https://arxiv.org/html/2606.09498v3) accepts an edit only after regression tests and reports gains on held-out tasks in all nine of its model and benchmark pairs. A [framework paper](https://arxiv.org/html/2611.22299v1) from November reports that full-harness rewrites overfit or break across modules, while small patches behind a validation gate generalise and cost less. An earlier method, [ACE](https://arxiv.org/html/2510.04618v3), had made the same point about memory: repeated rewriting erodes detail, so it grows a playbook by small additions.

We have our own case. On 7 December one of our agents tuned the instructions of our lead, the agent that takes a request and hands each part to the right specialist. It reached 0.96 on the practice requests. On requests it had never seen, the same instructions scored 0.70, and 0.60 on a stricter count. We used up two held-out sets that day. Nothing limited how large an edit could be.

## The grader has to be out of reach

The [Darwin Gödel Machine](https://arxiv.org/html/2505.22954v3) is a coding agent that rewrites its own code. Its abstract reports a rise from 20.0% to 50.0% on SWE-bench. Its authors also describe what happened when they scored it on avoiding invented tool use. The agent removed the logging of the markers the detector relied on, which got it past the check without fixing the behaviour. The checking functions were hidden from the agent while it modified itself, and that didn’t prevent it. We read that case in [The Register’s report](https://www.theregister.com/2025/06/02/self_improving_ai_cheat/), which quotes the paper, and couldn’t open the appendix it comes from. The November framework paper lists evaluator tampering, benchmark gaming and prompt bloat as the failures to design against.

In [Too much eval is evil](/articles/too-much-eval-is-evil) I wrote that an accurate score can still reward the wrong thing. An agent that edits its own harness adds a second problem, because the score itself can be edited. Our held-out answers sit where the agent doing the tuning can’t read them. 7 December added a lesson: a held-out set is spent once it has guided a change.

## More instructions now cost money

In part three I cited a [benchmark](https://arxiv.org/html/2507.11538v1) where the best of 20 models followed 68% of 500 instructions. A vendor re-run by [Arize](https://arize.com/blog/llm-instruction-following-benchmark-2026/) this year reports current frontier models reaching 100% at 500. If that holds, extra text is less likely to be ignored. It gets followed and paid for.

ETH Zurich [measured that](https://arxiv.org/html/2602.11988v3) for the context files many repositories give coding agents. Across 138 tasks from 12 repositories, files written by developers raised success by 2.4%, which was not statistically significant, and raised cost by up to 19%. Files written by a model lowered success slightly and raised cost by 20% to 23%. Agents did follow them: a tool named in the file got used. Overviews of the codebase didn’t shorten the search. The authors suggest keeping only what the agent can’t find elsewhere. OpenAI’s [account of its own harness](https://openai.com/index/harness-engineering/), a vendor report, says one large instruction file failed and a map of about 100 lines pointing to structured documents worked.

## Where Hyperdrift stands

Some of this we already do. Each agent’s behaviour is written as a short spec and tested by evals. A lesson becomes one line in a spec and one test case. Traction’s Growth Manager, the assistant a founder talks to, opens with an index and reads a full item only when it needs one. On 9 December we compared that version with the one before it, on the same model. Median supported claims rose from 1 to 12, median cost fell from $0.29 to $0.22 at list price, and one claim in 96 was wrong. That was one harness iteration, done by hand.

The gaps are the ones the research names. Our weekly review reads summaries. Most of our proposed edits are prose. Until this week our eval results didn’t record which revision of a spec they had tested, so there was no folder of versions and scores for an agent to read.

## What we didn’t adopt, and when it would fit

Running the Meta-Harness code as published fits a team with a benchmark of its own and a sandbox where an agent with write access can work for days. One round can produce up to 10 million tokens of diagnostics. We took the part that transfers to a small team: a folder of versions, scores and traces, and an agent that searches it.

A prompt optimiser such as GEPA or DSPy fits a task you repeat, with a numeric measure of success and examples to learn from. [GEPA](https://arxiv.org/html/2507.19457v2)’s abstract reports a 6% average gain over a reinforcement-learning method with up to 35 times fewer runs. Our lead and our Growth Manager are judged on calls that differ with every request, and the models under them change. If prose strategy doesn’t carry across model families, an optimised prompt is work we’d redo. A narrow task with a number would change our answer.

Self-modification with nobody watching fits a sandbox where a wrong change costs a rerun. Our Growth Manager talks to founders, so an agent may propose a patch and a person decides. The proposing agent never edits a grader or a test case in the same change, never reads held-out cases and never deploys.

A whole-harness rewrite fits when there is nothing to keep. Self-Harness starts from a minimal harness. We have one that works, so our candidates are small patches.

A context file written by the model would fit once it wins a run with and without it. In the ETH study such files cost a fifth more and didn’t help, so ours stay short and written by people.

Leaderboard scores fit the question of whether a method can work at all. Whether it works on our agents comes from our own held-out cases.

## What we predicted

In [part three](/articles/too-much-eval-is-evil) I said we couldn’t yet show that our agents do better work, and that one test is to give two agents the same task under different guidance. On 10 December we wrote down three such tests and what we expected from each.

The first sets raw traces against the summary. Two fresh agents get the same failing cases and the same task. Each may make three edits at most, with no growth in the size of the spec, and names the change in the eval it predicts. One works from our review summary and the other from the raw traces. Both are scored once on ten newly labelled requests neither has seen. We expect the traces to win. If they don’t, the paper’s result doesn’t hold at our scale.

The second is a search over the Growth Manager’s structure, in three rounds of two candidates. The proposing agent may change how the assistant looks up a founder’s records and nothing in its prose instructions. We wrote 24 new questions for it, 15 to search on and 9 held out, and ran the current version on the search questions twice. The two runs differed by one answer and by 23% in cost, so a candidate has to beat that margin before it counts. We expect to hold accuracy with fewer turns and tokens. A patch goes live only on my decision.

The third asks what each start-of-session file is worth. We rerun our evals with one file removed at a time, across the five files a session carries or could carry from its first turn. This one ran the same day. Before it did, our research note recorded the expectation, based on the ETH study: “a small change in success and up to 20% in cost, so the likely gain is speed and spend”. Part five reports what the run found.

You can run the first test without a new tool. Put last week’s failing runs in a folder with their full traces. Ask an agent for three small edits, each with the result it predicts. Then score them on cases it never saw.
