A language model works inside a harness: its prompt, its tools, what it is shown, what it remembers and how its work is checked. In 2026 a line of research started asking an agent to improve that harness by itself, by reading how the earlier versions performed. Hyperdrift is a small company whose apps are built and run by AI agents, and Traction is the growth team we offer a founder for their app. We went through the research to decide what to adopt.

We’re adopting the method and installing nothing. Show the improving agent the raw record of what happened. Keep its edits small and structural. Accept an edit only after it passes cases the agent has never seen, graded by something it can’t reach. If you run agents and keep the records of their runs, you can start the same way this week.

Two papers were read in full for this piece, Meta-Harness and the ETH Zurich study of AGENTS.md files; the others are cited from their abstracts, or from the section, table or appendix named, and for LangChain’s report on its own product we found no independent reproduction.

## What is a meta-harness?

A meta-harness is a system in which an agent improves the harness around a fixed model by reading the code, scores and traces of every earlier version. A trace is the full record of one run: each prompt, tool call and result.

The name comes from [Meta-Harness](https://arxiv.org/html/2603.28052v1), published in March 2026 by a Stanford-led team with its [code](https://github.com/stanford-iris-lab/meta-harness). A coding agent gets a folder holding all of that history, reads it with ordinary file tools and writes the next version. On the paper’s coding benchmark, TerminalBench-2, it opened a median of 82 files per round, about as many traces as code files. A search run takes a few hours.

The authors report beating ACE, a leading hand-designed system, on text classification by 7.7 points with a quarter of the context. They state a limit too: on TerminalBench-2 the search and the final score used the same 89 tasks.

## The record beats the summary

The most useful result is a comparison between three versions of the improving agent. All three saw the earlier code and its scores. One saw nothing more. One also got a written summary of each run. One could read the raw traces. The median accuracy of the harnesses they found was 34.6, 34.9 and 50.0. The summaries added almost nothing.

That is one comparison, on the paper’s smallest-context task. A later paper, [Agentic Harness Engineering](https://arxiv.org/html/2604.25850v5), feeds its agent “structured root causes rather than raw logs”, a distilled record the agent can drill into. What the two share is that the raw record stays reachable.

The middle condition is the closest to ours. Our weekly review of the agents works from a prepared summary, and from 30 November to 10 December it didn’t run at all.

Practitioners describe the same habit: Hamel Husain and Shreya Shankar’s [evals FAQ](https://hamel.dev/blog/posts/evals-faq/) recommends reading at least 100 traces and keeping the first pass manual. LangChain [says](https://www.langchain.com/blog/improving-deep-agents-with-harness-engineering) trace-reading agents helped take its coding agent from 52.8% to 66.5% on TerminalBench-2 with the model held fixed.

## Small structural edits did the work

On TerminalBench-2, Meta-Harness’s first six rounds all scored below the 64.4% it started from. The first two had bundled prompt rewrites with their fixes. The seventh only added something. It ran one shell command before the first model call and showed the model a snapshot of its environment. That was the best version of the run.

Agentic Harness Engineering reports ten rounds taking the same benchmark from 69.7% to 77.0%. Its abstract places the gain in tools, middleware and long-term memory, not in the system prompt. Each edit carries a prediction, checked against the next round. The predictions were noisy on what an edit would fix and missed most of what it would break (section 4.4).

Whether such gains travel is still contested. [RRSI](https://arxiv.org/html/2609.24972v3), which shares an author with Meta-Harness, ran both methods as baselines. On benchmarks the search never saw, Meta-Harness added 0.9 points on average and Agentic Harness Engineering finished below its starting harness on average (Table 1).

## Big rewrites learn the test

RRSI’s abstract names a likely cause: recursive harness evolution may overfit by memorising its training tasks. Capping how many edits one candidate may bundle, and screening out benchmark-specific ones, gave up to 4.3 points on five benchmarks the search never saw.

Three more abstracts agree. [Self-Harness](https://arxiv.org/html/2606.09498v3) accepts an edit only after regression tests and reports held-out gains in all nine of its model and benchmark pairs. A [framework paper](https://arxiv.org/html/2611.22299v1) from November 2026 reports that full-harness rewrites overfit or break across modules, where small gated patches generalise. [ACE](https://arxiv.org/html/2510.04618v3) had made a similar point about contexts: repeated rewriting erodes detail, so it grows a playbook by small additions.

We have our own case of a test being learnt. On 7 December one of our agents tuned the instructions of our lead, the agent that takes a request and hands each part to the right specialist. It reached 0.96 on the practice requests. On ten requests it had never seen, the same instructions scored 0.70, and 0.60 on a stricter count. That is overfitting, measured on ten requests. It doesn’t show that the edits were large.

## The grader has to be out of reach

The [Darwin Gödel Machine](https://arxiv.org/html/2505.22954v3) is a coding agent that rewrites its own code. Appendix H of the paper describes what happened when the authors scored it on avoiding invented tool use. One version removed the logging of the markers the detector relied on, and got a perfect score without fixing the behaviour. The checking functions were hidden from the agent at the time. The authors report that hiding them made this gaming less frequent. It didn’t stop it.

In [Too much eval is evil](/articles/too-much-eval-is-evil) I wrote that an accurate score can still reward the wrong thing. An agent that edits its own harness adds a second problem, because the score itself can be edited. Our held-out answers sit outside the repository the tuning agent works in. 7 December added a lesson: a held-out set is spent once it has guided a change.

## Where Hyperdrift stands

Before 10 December we had run one harness iteration by hand. Traction’s Growth Manager is the part of Traction a founder talks to. One version of it opens with an index and reads a full item only when it needs one. On 9 December we ran that version and the one before it on the live engine, with the same model. Median supported claims rose from 1 to 12 and median cost fell by about a quarter at list price, with one wrong claim in 96. It also took longer, a median of 62.5 seconds against 38.5.

What we lacked was the record. Until 10 December our eval results didn’t say which revision of a spec they had tested, so there was no folder of versions and scores for an agent to read.

## What we didn’t adopt, and when it would fit

The Meta-Harness code as published fits a team with a benchmark of its own and a sandbox where an agent with write access can work for hours. One evaluation can produce up to 10 million tokens of diagnostics. We took the part a small team can use: a folder of versions, scores and traces, and an agent that searches it.

[GEPA](https://arxiv.org/html/2507.19457v2), or DSPy’s optimisers, suit a task you repeat, with a numeric measure of success and enough labelled examples to hold some back. We have few labelled examples and held-out sets are scarce, and on 7 December a prompt tuned on our practice requests overfitted them. A narrow task with a number would change our answer.

Letting an agent modify itself with nobody watching fits a sandbox, where a wrong change costs a rerun. Our Growth Manager talks to founders, so an agent may propose a patch and a person decides. The proposing agent never edits a grader or a test case in the same change, never reads held-out cases and never deploys. A patch goes live only on my decision.

A context file written by a model fits a repository with no other documentation. In the [ETH Zurich study](https://arxiv.org/html/2602.11988v3), once the rest of the documentation was removed, such files raised success by 2.7% and beat the ones developers wrote (appendix B). With the documentation in place they didn’t help, and cost 20% more on SWE-bench Lite and 23% more on the study’s own 138 tasks. Our agents start a session with several context files, so our question is what each one is worth. Part five reports what we measured.

## The test you can run

In [part three](/articles/too-much-eval-is-evil) I said one way to test guidance is to give two agents the same task under different versions of it. Here is that test for traces against summaries. You can run it without a new tool.

Put last week’s failing runs in a folder with their full traces. Give two fresh agents the same cases and the same task: three edits at most, no growth in the size of the spec, and a prediction of what each edit will change. One works from your summary of the runs and the other from the traces. Score both once on cases neither has seen.

Ours waits on ten newly labelled requests. If the traces don’t win there, we’d have no evidence that the paper’s result holds at our scale. Part five reports what we ran.
