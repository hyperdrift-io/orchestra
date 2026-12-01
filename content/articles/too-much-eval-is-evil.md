An agent gets something wrong. You add a rule so it never happens again, then a check to prove the rule holds. A year later the agent starts every task by reading a list of other tasks’ mistakes. Who told it what a good answer would do for the person asking?

Hyperdrift is a small company whose apps are built and run by AI agents. In part two, [Evals before rules](/articles/alignment-before-rules), we counted 324 “do not” instructions across 67 files. I’d rather flag failures to sharpen alignment than add rules everywhere. That changes how we write guidance, how much of it an agent reads and what we ask a reviewer to judge.

## What does a prohibition teach?

One of our agents was asked for a better way of working. Its guidance said “Create no other agent, backlog, memory or schedule.” Its proposal duly promised “no new agent, queue, memory store or clock”. It had ruled out four kinds of answer before weighing any of them. I wanted the agent to find an amazing solution. We deleted the sentence so it could consider those options on their merits.

OpenAI’s [prompting guide](https://help.openai.com/en/articles/6654000-best-practices-for-prompt-engineering-with-the-openai-api) recommends saying what to do in place of what to avoid. Anthropic gives similar advice for formatting and makes a broader point about [explaining an instruction](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices). Give the model the reason and it can apply that reason when the situation changes.

There’s also a narrower risk in the wording of a ban. In a [study of 40,000 samples](https://arxiv.org/html/2601.08070v2), one small open model used a forbidden word in 5% of samples when the context gave it little reason to use the word, and in 44% when the pull was strong. Naming a word can prime it. The experiment concerned single words. Our agent had a different problem altogether. It followed the instruction perfectly.

## What does each rule cost?

Attention is finite. Anthropic’s [guide to context engineering](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents) recommends a few well-chosen examples over a list of edge cases. Chroma’s [tests across 18 models](https://www.trychroma.com/research/context-rot) found that performance could fall as the input grew. In a [benchmark of 20 models](https://arxiv.org/html/2507.11538v1), researchers asked each model to include up to 500 specified keywords in a business report. At the highest density, the best managed 68%. Models favoured instructions that came first.

That gives us no ideal length for a rule file. It does give us a reason to ask why an agent designing a page should spend any of its attention on our release procedure.

## What does every agent need to know?

Every Hyperdrift agent, including any helper it starts, reads the same philosophy of about 1,400 words. It says who we serve and what good work looks like. Anthropic’s [constitution for Claude](https://www.anthropic.com/constitution) makes the same choice at a far larger scale. It favours cultivated judgement over strict rules and explains the rules it keeps, because a rule followed without its reason can generalise poorly.

“Find the smallest complete way to help” applies both to an agent designing a page and to one releasing it. The methods they need are different. Those live in skills. Only a skill’s name and description need to be present until the task calls for it, as Anthropic describes in its [guide to Agent Skills](https://www.anthropic.com/engineering/equipping-agents-for-the-real-world-with-agent-skills).

Choosing what goes into a skill still takes judgement. On [SkillsBench’s 87 tasks](https://arxiv.org/html/2602.12670v4), curated skills raised the average pass rate from 33.9% to 50.5%. Focused skills beat exhaustive bundles. Skills the model wrote for itself did not deliver the same benefit. Someone who knows the work has something worth teaching. The agent only needs that lesson when it has the job.

## What does a check for an old mistake measure?

A passing check tells you the agent avoided the failure you described. Sometimes that’s exactly what you need to know. The question is what else you’re willing to infer from the score.

Anthropic reports that Opus 4.5 scored 42% on CORE-Bench. After the team fixed grading bugs and loosened the constraints on how the agent could work, it scored 95%. Both the grading and the working conditions had changed. The first number alone told the reader little about which tasks the model could complete. Anthropic’s [guide to agent evals](https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents) recommends grading what the agent produced and allowing for valid routes the evaluator never foresaw.

Even an accurate score can reward the wrong thing. DeepMind calls meeting the letter of an objective while missing its intent [specification gaming](https://deepmind.google/discover/blog/specification-gaming-the-flip-side-of-ai-ingenuity/). In [experiments with reward models](https://arxiv.org/html/2210.10760v1), OpenAI researchers found that pushing a proxy score higher could eventually make performance against the underlying measure worse.

We start an eval with a real correction. For an article like this one, the expectation is “A reader who has never heard of Hyperdrift learns something they can use in their own work.” A second agent reads the finished piece against that expectation. It can point to what the reader learned or show where the piece falls short. The writer is free to find a better way to teach it. When the work misses, we ask whether the purpose was unclear, whether the writing skill needs a better method, or whether the reviewer rewarded the wrong thing.

We also put proposed checks to the test. An open-source catalogue of signs of machine-written prose looked like an obvious addition to our editorial review. Four reviewers read the same seven cases, two with the catalogue and two without. The reviewers without it had already flagged every passage it caught. The trial used 22,416 tokens and gave us no reason to add the catalogue. That distinction between a check’s cost and what it contributes is also why Hamel Husain and Shreya Shankar [retire expensive model-graded checks more readily than cheap ones](https://hamel.dev/blog/posts/evals-faq/).

## Where rules stay

A shared philosophy gives an agent a reason for its decisions. It cannot control who receives private data. Simon Willison’s [lethal trifecta](https://simonwillison.net/2025/Jun/16/the-lethal-trifecta/) describes the risk when an agent can read private data, encounter an untrusted instruction and send information out. You need to decide what the tools themselves allow.

The same constitution keeps a short list of hard constraints beside the judgement. At Hyperdrift, authority to publish, spend or change a security boundary is set in a short mandate and in tool permissions. An editorial eval can tell us whether a piece deserves to be read. Permission to publish it is a separate decision.

## What becomes possible?

I can show the guidance we removed. I can’t yet show that our agents produce better work as a result. One way to test this is to give two agents the same task under different guidance.

You can try that on one task where you know what a good result looks like. Keep its permissions fixed. Give one agent your current guidance and another the purpose, the reason it matters and the skill the task needs. Ask a reviewer to judge both results without knowing which guidance produced them. If a costly check looks redundant, run the review with and without it on known failures and see what it uniquely catches.

Leave room in that comparison for an answer you didn’t anticipate. That was what our rule about creating agents took away. An agent that understands who it is helping can propose a solution nobody thought to put in the instructions. A good eval lets you recognise it when it does.
