We chose the writer and reviewer in a YAML file in our repository. [Archon](https://github.com/coleam00/Archon), the open-source engine that runs the workflow, records what each step did. On the first run for this article, the classification step requested Opus and the run record showed Haiku served it. Reading the YAML alone would have missed that. We can read the draft alongside the run record before we decide what to publish.

That choice should belong to every team running agents. You should be able to change the model for one step, review the workflow like code and inspect what happened in a tool you choose. That takes open formats for the workflow, its run record and the telemetry from model and tool calls. It also means your team decides where those records go.

## How do you follow a conversation across model and tool calls?

A workflow can tell you that an agent ran. To see which calls belonged to its conversation, the libraries recording those calls need to agree on how to identify it. That’s where we contribute to OpenTelemetry.

On 30 October 2026, OpenTelemetry merged [our change](https://github.com/open-telemetry/semantic-conventions-genai/pull/556) to its GenAI conventions. It lets instrumentation opt in to passing `gen_ai.conversation.id` to nested instrumentation in the same process. A model call and a tool call can then carry the same conversation ID as the agent that made them. Review [narrowed the change](/articles/opentelemetry-genai-conversation-id) to that one attribute. It’s in [v0.1.0](https://github.com/open-telemetry/semantic-conventions-genai/releases/tag/v0.1.0), released on 21 November.

Another contributor, knapg, cited that work in a [separate change](https://github.com/open-telemetry/semantic-conventions-genai/pull/764) that adds the agent’s name to the metrics for model calls and to the attributes passed to nested calls, and names the operations that must not inherit it. It merged on 9 December.

Shared conventions also need shared tests. Our [conformance PR](https://github.com/open-telemetry/semantic-conventions-conformance/pull/518), merged on 15 December, adds Vertex AI’s traffic type to the mock’s Vertex responses so instrumentation authors can test whether their code reads it. Google’s SDK version 2.34.0 read the value, and the mock tests passed locally. We first [offered](https://github.com/open-telemetry/semantic-conventions-genai/issues/717#issuecomment-7127234060) that test on the issue asking for Gemini and Vertex AI provider pages. Another contributor has since opened [a pull request](https://github.com/open-telemetry/semantic-conventions-genai/pull/807) for those pages. It was still open on 17 December.

## How do we measure what a review costs?

This article took two Archon runs and five drafts over 443 seconds. The runs reported $1.52 in cost, excluding Codex, which supplied no cost figure. It counts as one of ten changes we’ll use to assess our copy workflow. For each change we’ll record the time, tokens and reported cost. We’ll also count how many changes reach release without a verified editor review and how many need correcting after the editor approves them.

One long review can make the mean a poor guide to how long the next one might take. In tests on SQLite and PostgreSQL, we gave Archon three durations of one hour, two hours and 23 hours. The mean was eight hours and forty minutes. The median was two hours. These were test inputs. Our ten-change trial will supply the actual observations.

Archon [merged our change](https://github.com/coleam00/Archon/pull/6437) on 1 December. From version 0.18.0, Archon reports the median alongside the mean and sample size for recorded score instruments. A team that records review duration as a score can compare the two. That’s why we took the change upstream.

## What can your team inspect today?

For this article, we can show the workflow and Archon’s run record. We have yet to trace a recorded step all the way to its model and tool calls in a second system.

Pick one change an agent has already completed for your team. Open the workflow and pick a completed step in its run record. If your instrumentation exports traces through [OTLP](https://opentelemetry.io/docs/specs/otlp/), open the trace in a second tool. The conversation ID helps you find candidate calls. To tie a call to that particular step, look for the step’s span as the call’s parent or ancestor in the trace, or an explicit step reference. Where that chain is missing, the trail stops.
