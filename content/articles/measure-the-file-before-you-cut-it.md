Most teams that run AI agents hand them a file to read before every task: a CLAUDE.md, an AGENTS.md, a page of rules. Ours can start with up to five. On 10 December we took each one away in turn and reran two small evals.

Hyperdrift is a small company whose apps are built and run by AI agents, and Traction is the growth team we offer a founder for their app. [Part four](/articles/traces-before-summaries) covered the 2026 research on improving an agent’s harness: its prompt, its tools, what it is shown and how its work is checked. Here are the three tests we ran that day, and how to run the first on your own files.

Removing the lead agent’s own spec, the file that defines its job, collapsed its routing score. Removing the writing guidance raised it slightly, on two passes each. The other three changed nothing either eval can measure, and neither eval covers what one of those three is for. A search over one agent’s structure produced a version that got 28 of 30 key facts right on unseen questions, against 14. It isn’t deployed. A test of traces against summaries has no verdict yet.

## Why measure a file at all?

ETH Zurich [measured](https://arxiv.org/html/2602.11988v3) the context files many repositories give coding agents. On the study’s own 138 tasks from 12 repositories, files written by developers raised success by 2.4%, which was not statistically significant, and raised cost by up to 19%. Files written by a model lowered success by 2%, also not significant, and raised cost by 23%.

A second study found the opposite on efficiency. [On the Impact of AGENTS.md Files on the Efficiency of AI Coding Agents](https://arxiv.org/html/2601.20404v2) (abstract read) associates the file with a 28.64% lower median runtime and 16.58% fewer output tokens, across 124 pull requests in 10 repositories. Our two suites split the same way.

Before the run, our research note read the ETH study as predicting “a small change in success and up to 20% in cost”.

## What were our five files worth?

The five are our philosophy, which says who we serve and what good work looks like; our working agreement; AGENTS.md, a map of the workspace; the writing skill with its voice guide; and the spec of our lead, the agent that takes a request and hands each part to the right specialist.

Our eval sandbox loads none of them, so the control adds all of them in full after the agent’s prompt, as a session carrying them would. Every other variant drops one and leaves it on disk, where the agent can still open it. So the test compares always loaded with read on demand. In practice the agents almost never opened a file we left out, so the scores held without it being read at all.

We scored two suites. Routing asks whether the lead hands 36 practice requests to the right specialist. The second gives our builder, the agent that changes code, four cases judged by another model. The builder never loads the lead’s spec.

Without its spec, the lead’s routing score fell from 0.87 to 0.18, with 6 of 36 requests passing. That file is the lead’s job description, so the fall mostly shows that the eval measures the lead. Without the philosophy, the working agreement or AGENTS.md, routing scored 0.85 to 0.90, inside the control’s own two passes at 0.84 and 0.90. Without the writing guidance it scored 0.92 and 0.96, a little above both. The builder’s scores moved by less than the control’s spread in every variant.

The result is consistent with the expectation on success. On cost the two suites disagreed. The builder read 12% to 16% more tokens with the full set loaded than with one file missing. With any of the other four files missing, routing read 11% to 15% more, and took more turns. One pass can’t resolve the cost of one file.

We planned five passes per variant. Routing alone would have cost about $450, so most routing variants got one pass and the builder suite got five. Costs here are list-price equivalents. The builder suite has four cases, so only a large effect shows. Neither suite tests what the philosophy is for, which is judging whether work serves the mission, so the result says nothing about that file’s own job.

Nothing was cut. We proposed to keep the working agreement on demand, as it is in our sessions today, to drop the voice guide from the lead, which hands writing to a specialist, and to keep the philosophy and AGENTS.md loaded until a case that tests judgement can settle each. The test took 387 agent runs and $137.

## Run it on your own file

You need tasks you can score and a way to start the agent with or without a file.

Start the eval with none of the files loaded, then add each file’s full text to the prompt for the control. Run the control at least twice. The gap between those passes is your noise. Then, for each file, run a variant with it left out of the prompt and still on disk. Count a difference only when it is larger than the noise, and record tokens, turns and time beside the score. Afterwards check the transcripts for whether the agent opened a file you left out.

Run one variant without the agent’s main prompt. If the score doesn’t collapse, your eval isn’t measuring the agent. Before you cut a file that moved nothing, ask whether any task covers its job. If none does, write that task first.

Stamp every result with the revision it tested. Until 10 December ours weren’t, and a score you can’t tie to a version can’t guide the next change.

## A harness search, accepted on unseen questions

Traction’s Growth Manager is the part of Traction a founder talks to, and it answers from the founder’s records. We ran a small version of the search the research describes: one proposing agent, three rounds of two candidates, and every earlier candidate’s code, scores and traces on disk. The agent could change how the Growth Manager reads records, and none of its prose instructions.

We wrote 24 new questions because the current version got all 48 facts right on our earlier set, which left nothing to tell candidates apart. Nine were held out by a rule fixed before any score, and the proposing agent never saw them. On the other 15, two passes of the current version differed by one answer, so a candidate had to beat that margin to count.

On the nine held-out questions the finalist got 28 of 30 key facts right, against 14 and 13 for the current version in two passes, with one wrong claim against one and three. It took 26% to 37% less time and cost 13% to 21% less. That met the rule fixed before scoring: beat the current version by more than the difference between its two passes and by more than one key fact, with no more wrong claims.

The finalist ran once on the held-out questions, and every question came from one app’s records. Our main branch has gained two changes since the search began. The candidate, merged with those changes, was scored once on the 15 questions the search used: 37 of 38 key facts with one wrong, against 31 with two wrong for the current version on the same grader, in 19% less time and for about the same money. The unseen-question result was measured on the candidate before that merge.

Nothing is deployed, and a patch goes live only on my decision. The search and its scoring cost about $99.

## Traces against summaries: no verdict yet

In the Meta-Harness paper’s one comparison, an improving agent learned from raw traces and almost nothing from summaries of them. We tested that on our lead. Two fresh agents got the same five failing practice requests, three edits at most to our specs and a prediction to make for each case. One read our weekly review, the other raw traces of the failing runs.

With either patch four of the five cases passed, up from one. On a stricter count, where the first hand-off must be right, four passed with the trace reader’s patch and two with the summary reader’s, up from one. The trace reader made one case worse. The summary reader’s diagnosis was wrong even where its predictions held. It concluded the lead had called no specialist, and the traces show it had called the wrong one first.

Both agents saw these five cases, and one pass of three can turn a case. The 31 practice requests that already pass weren’t rerun, so we don’t know what either patch breaks. The deciding run waits on ten newly labelled requests that neither agent has seen. Neither patch is in use. These evals cost $17.67.

## What becomes possible?

Our results now say which revision they tested. That was the missing piece of the folder part four describes. Three questions stay open: which reader wins on unseen requests, how the merged Growth Manager file scores on unseen questions, and what the philosophy is worth on a case that tests judgement.

If you try one of these on your own agents, start with the file test. It needs only tasks you can score. Ours showed us a file that our evals don’t test at all.
