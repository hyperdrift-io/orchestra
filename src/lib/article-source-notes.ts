import { visibleArticles } from './article-catalogue';
import { visibleFrenchArticles } from './article-translations';

export type { SourceNote } from './article-experience/model';
import type { SourceNote } from './article-experience/model';

const notes: Record<string, SourceNote> = {
  // Agent orchestration article: sources read on GitHub 27 November 2026. GitHub refuses framing, so each preview carries its own explanation.
  "https://github.com/coleam00/Archon": { title: "Archon", by: "Open-source project on GitHub · more than 24,000 stars on 27 November 2026", preview: 'unavailable', content: "Archon builds harnesses for AI coding agents. A workflow is a YAML file in your repository: each step names its prompt, model, provider and allowed tools, and the order the steps run in.\n\nArchon runs each workflow in its own git worktree and records every step's output, so the same run can be repeated and inspected afterwards. Because the provider is set per step, one step can run on Claude and the next on Codex." },
  "https://github.com/open-telemetry/semantic-conventions-genai/pull/764": { title: "Add gen_ai.agent.name to client inference metrics", by: "OpenTelemetry · pull request #764 by knapg · open on 27 November 2026", preview: 'unavailable', content: "Client inference metrics count tokens and time per model call. This proposal adds the agent's name to them, so a team can see which agent spent what.\n\nIt keeps the rule from #556 that an agent invocation doesn't inherit the name of the agent around it, and asks a nested agent to replace or clear the name it receives." },
  "https://github.com/open-telemetry/semantic-conventions-conformance/pull/518": { title: "Report on-demand traffic for ordinary Vertex mock responses", by: "OpenTelemetry · conformance pull request #518 · open on 27 November 2026", preview: 'unavailable', content: "The conformance repository holds mock provider responses that instrumentation authors test their code against.\n\nVertex AI reports which service tier served a request in usageMetadata.trafficType. This change adds that field, set to ON_DEMAND, to the ordinary Vertex text response, and a regression test checks that a following Gemini request keeps its own response shape." },
  "https://github.com/open-telemetry/semantic-conventions-genai/issues/717": { title: "Add provider pages for the Gemini API and Vertex AI", by: "OpenTelemetry · issue #717 by knapg · our comment of 24 November 2026", preview: 'unavailable', content: "The GenAI conventions have provider pages for OpenAI, Anthropic, Azure AI Inference and AWS Bedrock, but none yet for the Gemini API or Vertex AI. This issue asks for them.\n\nIn our comment we offered the conformance change: with google-genai 2.34.0, a Vertex call against the current mock reports no traffic type, and adding the field makes the SDK report ON_DEMAND." },
  "https://github.com/coleam00/Archon/pull/6437": { title: "Show median scores in the metrics report and pack cards", by: "Archon · pull request #6437 · open on 27 November 2026", preview: 'unavailable', content: "Archon records scores such as review time for each run. One review left overnight can pull the mean far above the time most reviews take.\n\nThis change shows the median beside the mean in the metrics report and on pack cards, with the number of records behind each. For 60, 120 and 1,380 minutes, the median reads 2 h and the mean 8 h 40 min." },
  // OSS series: local evidence and these primary sources refreshed 30 October 2026.
  'https://github.com/lukilabs/beautiful-mermaid': { title: 'Beautiful Mermaid', by: 'Luki Labs · reviewed 30 October 2026', preview: 'unavailable' },
  'https://mermaid.js.org/config/accessibility.html': { title: 'Mermaid accessibility options', by: 'Mermaid · reviewed 30 October 2026', preview: 'unavailable' },
  'https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html': { title: 'WCAG 2.2: Use of Color', by: 'W3C · reviewed 30 October 2026', preview: 'unavailable' },
  'https://github.com/stanfordnlp/dspy/pull/10713': { title: 'Merged DSPy adapter migration', by: 'DSPy contributors · merged 28 October 2026; checked 30 October', preview: 'unavailable' },
  'https://github.com/stanfordnlp/dspy/blob/25162c4fc05c2d2d019b0ffb5b6b2a9f315ec007/dspy/_vendor/lm15/types.py': { title: 'DSPy message and continuation types', by: 'DSPy contributors · checked 30 October 2026', preview: 'unavailable' },
  'https://github.com/stanfordnlp/dspy/blob/25162c4fc05c2d2d019b0ffb5b6b2a9f315ec007/dspy/adapters/types/reasoning.py': { title: 'DSPy reasoning adapter', by: 'DSPy contributors · checked 30 October 2026', preview: 'unavailable' },
  // OpenTelemetry #556: read on GitHub 30 October 2026, after the merge. GitHub refuses framing.
  "https://github.com/open-telemetry/semantic-conventions-genai/pull/556": { title: "Clarify propagation of shared GenAI context attributes", by: "OpenTelemetry · pull request #556 · merged 30 October 2026", preview: 'unavailable', content: "OpenTelemetry's semantic conventions name the attributes that telemetry carries, so traces from different libraries read the same way in any tool that accepts them.\n\nThis change lets an instrumentation pass gen_ai.conversation.id to the instrumentations nested inside it in the same process. A model call or tool call made by an agent can then carry the agent's conversation ID. When the library has its own value, that value wins, and no attribute outside the list is passed on." },
  'https://github.com/open-telemetry/semantic-conventions-genai': { title: 'OpenTelemetry GenAI semantic conventions', by: 'OpenTelemetry · repository · read 30 October 2026', preview: 'unavailable' },
  'https://github.com/open-telemetry/semantic-conventions-genai/issues/522': { title: 'Document the list of attributes duplicated across layers', by: 'OpenTelemetry · issue #522 · closed by #556', preview: 'unavailable' },
  'https://github.com/open-telemetry/semantic-conventions-genai/pull/385': { title: 'Add gen_ai.main_agent.name for nested agent and workflow invocations', by: 'OpenTelemetry · draft pull request #385 · open on 30 October 2026', preview: 'unavailable' },
  'https://github.com/open-telemetry/semantic-conventions-genai/blob/main/docs/gen-ai/README.md': { title: 'Semantic conventions for generative AI systems', by: 'OpenTelemetry · Development status · read 30 October 2026', preview: 'unavailable' },
  'https://github.com/open-telemetry/semantic-conventions-genai/blob/main/docs/registry/attributes/gen-ai.md': { title: 'GenAI attribute registry', by: 'OpenTelemetry · read 30 October 2026', preview: 'unavailable' },
  'https://github.com/open-telemetry/semantic-conventions-genai/blob/main/reference/README.md': { title: 'GenAI reference implementations and reports', by: 'OpenTelemetry · main 6f98aef · read 30 October 2026', preview: 'unavailable' },
  'https://github.com/open-telemetry/semantic-conventions-genai/blob/main/reference/reports/inference-span.md': { title: 'Inference span: supporting libraries', by: 'OpenTelemetry · main 6f98aef · read 30 October 2026', preview: 'unavailable' },
  'https://github.com/open-telemetry/semantic-conventions-genai/blob/main/.github/POLICIES.md': { title: 'Repository review and merge rules', by: 'OpenTelemetry · read 30 October 2026', preview: 'unavailable' },
  'https://github.com/open-telemetry/opentelemetry-python-genai/pull/726': { title: 'Propagate gen_ai.conversation.id to nested spans', by: 'OpenTelemetry Python GenAI · merged 22 September 2026', preview: 'unavailable' },
  'https://grafana.com/docs/grafana-cloud/observe-and-act/agent-observability/get-started/opentelemetry/': { title: 'Send agent telemetry with OpenTelemetry', by: 'Grafana Cloud documentation · read 30 October 2026', preview: 'unavailable' },
  'https://docs.honeycomb.io/send-data/use-cases/agents': { title: 'Agents', by: 'Honeycomb documentation · read 30 October 2026', preview: 'unavailable' },
  'https://docs.datadoghq.com/llm_observability/instrument/otel_instrumentation/': { title: 'OpenTelemetry instrumentation', by: 'Datadog documentation · read 30 October 2026', preview: 'unavailable' },
  'https://docs.dynatrace.com/docs/observe/dynatrace-for-ai-observability/metrics-reference': { title: 'AI observability metrics and attributes', by: 'Dynatrace documentation · read 30 October 2026', preview: 'unavailable' },
  'https://www.cncf.io/announcements/2026/05/21/cloud-native-computing-foundation-announces-opentelemetrys-graduation-solidifying-status-as-the-de-facto-observability-standard/': { title: 'CNCF announces OpenTelemetry’s graduation', by: 'CNCF · 21 May 2026', preview: 'unavailable' },

  // DSPy drafts: reviewed 23 October 2026. External sources remain available in the figure source controls.
  "https://ai.google.dev/gemini-api/docs/generate-content/thought-signatures": {"title": "Gemini Generate Content thought signatures", "by": "Google AI documentation \u00b7 reviewed 23 October 2026", "preview": "unavailable"},
  "https://developers.openai.com/api/docs/guides/reasoning": {"title": "OpenAI reasoning guide", "by": "OpenAI documentation \u00b7 reviewed 23 October 2026", "preview": "unavailable"},
  "https://github.com/langchain-ai/langchain/pull/39278": {"title": "Preserve distinct reasoning item IDs", "by": "LangChain contributors \u00b7 reviewed 23 October 2026", "preview": "unavailable"},
  "https://github.com/langchain-ai/langchain/pull/39635": {"title": "Preserve completed streaming reasoning state", "by": "LangChain contributors \u00b7 reviewed 23 October 2026", "preview": "unavailable"},
  "https://github.com/pydantic/pydantic-ai/blob/a549fd1a368a8677090e10b504d7cb5c12b2dd4a/pydantic_ai_slim/pydantic_ai/messages.py": {"title": "Pydantic AI message types", "by": "Pydantic AI contributors \u00b7 reviewed 23 October 2026", "preview": "unavailable"},
  "https://github.com/stanfordnlp/dspy/blob/98830391be6fbf81523757271432bba1c6c4eb80/docs/docs/diving-deeper/rlm.md": {"title": "DSPy Recursive Language Model", "by": "DSPy contributors \u00b7 reviewed 23 October 2026", "preview": "unavailable"},
  "https://github.com/stanfordnlp/dspy/blob/98830391be6fbf81523757271432bba1c6c4eb80/docs/docs/learn/evaluation/metrics.md": {"title": "DSPy metrics", "by": "DSPy contributors \u00b7 reviewed 23 October 2026", "preview": "unavailable"},
  "https://github.com/stanfordnlp/dspy/blob/98830391be6fbf81523757271432bba1c6c4eb80/docs/docs/learn/optimization/overview.md": {"title": "DSPy optimisation overview", "by": "DSPy contributors \u00b7 reviewed 23 October 2026", "preview": "unavailable"},
  "https://github.com/stanfordnlp/dspy/blob/98830391be6fbf81523757271432bba1c6c4eb80/docs/docs/learn/programming/modules.md": {"title": "DSPy modules", "by": "DSPy contributors \u00b7 reviewed 23 October 2026", "preview": "unavailable"},
  "https://github.com/stanfordnlp/dspy/blob/98830391be6fbf81523757271432bba1c6c4eb80/docs/docs/learn/programming/signatures.md": {"title": "DSPy signatures", "by": "DSPy contributors \u00b7 reviewed 23 October 2026", "preview": "unavailable"},
  "https://github.com/stanfordnlp/dspy/blob/98830391be6fbf81523757271432bba1c6c4eb80/dspy/_vendor/lm15/types.py": {"title": "DSPy canonical message and continuation types", "by": "DSPy contributors \u00b7 reviewed 23 October 2026", "preview": "unavailable"},
  "https://github.com/stanfordnlp/dspy/blob/96fc9828a2cff2e7fa018372c4c840afa4e4c8a1/dspy/adapters/types/reasoning.py": {"title": "DSPy proposed reasoning adapter", "by": "DSPy contributors \u00b7 reviewed 23 October 2026", "preview": "unavailable"},
  "https://github.com/stanfordnlp/dspy/issues/10675": {"title": "Reasoning continuity across DSPy calls", "by": "DSPy contributors \u00b7 reviewed 23 October 2026", "preview": "unavailable"},
  "https://github.com/stanfordnlp/dspy/pull/10652": {"title": "DSPy 3.5 migration", "by": "DSPy contributors \u00b7 reviewed 23 October 2026", "preview": "unavailable"},
  "https://platform.claude.com/docs/en/build-with-claude/preserved-thinking": {"title": "Anthropic preserved thinking", "by": "Anthropic documentation \u00b7 reviewed 23 October 2026", "preview": "unavailable"},

  'https://www.cl.cam.ac.uk/~pr10/iui/licklider60.pdf': { preview: 'pdf', title: 'Man–Computer Symbiosis', by: 'J.C.R. Licklider · 1960 · §3.1' },
  'https://www.ece.uvic.ca/~aalbu/CENG%20412%202009/bewley83.pdf': { preview: 'pdf', title: 'Human Factors Testing in the Design of Xerox Star', by: 'Bewley and colleagues · CHI 1983' },
  'https://dougengelbart.org/pubs/augment-3906-Framework.html': { title: 'Augmenting Human Intellect', by: 'Douglas Engelbart · 1962' },
  'https://webaim.org/projects/million/': { title: 'The WebAIM Million', by: 'WebAIM · February 2026 sample' },
  'https://www.w3.org/TR/WCAG22/#cc3': { preview: 'unavailable', title: 'WCAG 2.2: Complete processes', by: 'W3C · Conformance requirement 3' },
  'https://www.w3.org/TR/naur/': { preview: 'unavailable', title: 'Natural Language Interface Accessibility User Requirements', by: 'W3C · Group Draft Note · September 2022' },
  'https://webmachinelearning.github.io/webmcp/': { title: 'WebMCP', by: 'Draft Community Group Report · 27 October 2026' },
  'https://github.com/webmachinelearning/webmcp/commit/51ed75653aaa7f174f8dbe05d1bc327359bbc57c': { preview: 'unavailable', title: 'WebMCP: agent security responsibilities', by: 'Web Machine Learning Community Group · 20 October 2026' },
  'https://developer.chrome.com/blog/webmcp-epp': { preview: 'unavailable', title: 'WebMCP early preview', by: 'Chrome for Developers · February 2026' },
  'https://github.com/webmachinelearning/webmcp/commit/14ae813cc4e9fe0d39313f4b1ee5b231746731ad': { preview: 'unavailable', title: 'WebMCP: declarative API removed from the draft', by: 'Web Machine Learning Community Group · 8 October 2026' },
  'https://developer.chrome.com/docs/ai/webmcp': { preview: 'unavailable', title: 'WebMCP', by: 'Chrome for Developers · guide updated 7 October 2026' },
  'https://github.com/webmachinelearning/webmcp/blob/6891d0e857a0b35d8478aa8a01958565fb5466cd/continuations-explainer.md': { preview: 'unavailable', title: 'WebMCP continuations explainer', by: 'Web Machine Learning Community Group · merged 2 October 2026' },
  'https://modelcontextprotocol.io/docs/2026-07-28/learn/architecture': { preview: 'unavailable', title: 'MCP architecture', by: 'Model Context Protocol · version 2026-07-28' },
  'https://github.com/hyperdrift-io/uk-ai-radar/blob/main/WEBMCP.md': { preview: 'unavailable', title: 'WebMCP in UK AI Radar', by: 'Hyperdrift · implementation notes' },
  'https://github.com/hyperdrift-io/bridge-voice': { preview: 'unavailable', title: 'First Officer / Bridge Voice', by: 'Hyperdrift · public repository' },
  // Field notes and the Databricks series, reviewed 10 October 2026. Page previews only where the destination permits framing.
  'https://developers.databricks.com/docs/appkit/v0/architecture': { title: 'AppKit architecture', by: 'Databricks · AppKit v0 documentation' },
  'https://developers.databricks.com/docs/appkit/v0/plugins/agents': { title: 'AppKit agents plugin', by: 'Databricks · AppKit v0 documentation · beta' },
  'https://www.mongodb.com/docs/manual/core/transactions/': { title: 'Transactions', by: 'MongoDB Manual' },
  'https://www.mongodb.com/docs/manual/data-modeling/': { title: 'Data modeling', by: 'MongoDB Manual' },
  'https://www.assemblyai.com/blog/universal-3-6-pro-realtime': { title: 'Universal-3.6 Pro realtime', by: 'AssemblyAI blog' },
  'https://docs.databricks.com/aws/en/oltp/projects/databricks-apps': { preview: 'unavailable', title: 'Lakebase with Databricks Apps', by: 'Databricks documentation' },
  'https://docs.langchain.com/oss/python/langchain/streaming': { preview: 'unavailable', title: 'Streaming', by: 'LangChain documentation' },
  'https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events/Using_server-sent_events': { preview: 'unavailable', title: 'Using server-sent events', by: 'MDN Web Docs' },
  'https://www.postgresql.org/docs/current/datatype-json.html': { preview: 'unavailable', title: 'JSON types', by: 'PostgreSQL documentation' },
  'https://www.postgresql.org/docs/current/tutorial-transactions.html': { preview: 'unavailable', title: 'Transactions', by: 'PostgreSQL documentation' },
  'https://learn.microsoft.com/en-us/azure/cosmos-db/transactional-batch': { preview: 'unavailable', title: 'Transactional batch operations', by: 'Microsoft Learn · Azure Cosmos DB' },
  'https://github.com/hyperdrift-io/helm': { preview: 'unavailable', title: 'Helm', by: 'Hyperdrift · public repository' },
  'https://github.com/hyperdrift-io/standup': { preview: 'unavailable', title: 'Standup', by: 'Hyperdrift · public repository' },
  'https://youtu.be/JB2O3WSwH90': { preview: 'unavailable', title: 'Helm demonstration', by: 'Hyperdrift · YouTube' },
  'https://labs.hyperdrift.io/blog/your-error-page-is-a-prompt': { preview: 'unavailable', title: 'Your Error Page Is a Prompt', by: 'Yann VR · Hyperdrift' },
  'https://labs.hyperdrift.io/blog/the-agent-is-the-session': { preview: 'unavailable', title: 'The Agent Is the Session', by: 'Yann VR · Hyperdrift · August 2026' },
  // HD OS articles, reviewed 13 October 2026. Page previews only where the destination permits framing.
  'https://dora.dev/capabilities/streamlining-change-approval/': { title: 'Streamlining change approval', by: 'DORA · capability research' },
  'https://docs.gitlab.com/ci/environments/deployment_safety/': { title: 'Deployment safety', by: 'GitLab documentation · CI/CD environments' },
  'https://git-scm.com/docs/gitworkflows': { title: 'gitworkflows: merging upwards', by: 'Git documentation' },
  'https://access.redhat.com/security/updates/backporting': { preview: 'unavailable', title: 'Backporting security fixes', by: 'Red Hat Customer Portal' },
  'https://www.cisa.gov/known-exploited-vulnerabilities-catalog': { preview: 'unavailable', title: 'Known Exploited Vulnerabilities Catalog', by: 'CISA' },
  'https://docs.aws.amazon.com/inspector/latest/user/scanning-ecr.html': { preview: 'unavailable', title: 'Scanning Amazon ECR container images', by: 'AWS documentation · Amazon Inspector' },
  'https://docs.aws.amazon.com/lambda/latest/dg/runtimes-update.html': { preview: 'unavailable', title: 'Runtime version updates', by: 'AWS documentation · Lambda' },
  'https://docs.cloud.google.com/run/docs/configuring/services/automatic-base-image-updates': { preview: 'unavailable', title: 'Automatic base image updates', by: 'Google Cloud documentation · Cloud Run' },
  'https://fluxcd.io/flux/components/image/imageupdateautomations/': { preview: 'unavailable', title: 'Image update automations', by: 'Flux documentation' },
  // Too much eval is evil: every source read at its origin on 26 November 2026. Page previews only where the destination permits framing; arXiv papers link to their framable HTML edition.
  'https://help.openai.com/en/articles/6654000-best-practices-for-prompt-engineering-with-the-openai-api': { title: 'Best practices for prompt engineering with the OpenAI API', by: 'OpenAI Help Center · read 26 November 2026' },
  'https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices': { preview: 'unavailable', title: 'Prompting best practices', by: 'Claude Platform documentation · read 26 November 2026', content: "Anthropic recommends describing the format you want, such as flowing paragraphs, and explaining why a constraint matters. Its example explains that a text-to-speech engine may struggle to read ellipses aloud." },
  'https://arxiv.org/html/2601.08070v2': { title: 'Semantic Gravity Wells: Why Negative Constraints Backfire', by: 'Shailesh Rana · arXiv 2601.08070, version 2' },
  'https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents': { preview: 'unavailable', title: 'Effective context engineering for AI agents', by: 'Anthropic · 29 September 2025', content: "Anthropic recommends keeping the information that helps the agent do the task. A varied set of representative examples can show the intended behaviour without spelling out every edge case." },
  'https://www.trychroma.com/research/context-rot': { title: 'Context Rot: How Increasing Input Tokens Impacts LLM Performance', by: 'Chroma · 14 July 2025' },
  'https://arxiv.org/html/2507.11538v1': { title: 'How Many Instructions Can LLMs Follow at Once?', by: 'Jaroslawicz, Whiting, Shah and Maamari · arXiv 2507.11538 · 15 July 2025' },
  'https://www.anthropic.com/constitution': { preview: 'unavailable', title: 'Claude’s Constitution', by: 'Anthropic · read 26 November 2026', content: "Anthropic favours cultivating judgement and explaining the rules it imposes. It gives the example of a blanket rule to recommend professional help in emotional conversations, even when that advice may poorly serve the person." },
  'https://www.anthropic.com/engineering/equipping-agents-for-the-real-world-with-agent-skills': { preview: 'unavailable', title: 'Equipping agents for the real world with Agent Skills', by: 'Anthropic · 16 October 2025', content: "Claude starts with the name and description of each installed skill. It reads the full SKILL.md when the skill is relevant and opens supporting files as needed." },
  'https://arxiv.org/html/2602.12670v4': { title: 'SkillsBench: Benchmarking How Well Agent Skills Work Across Diverse Tasks', by: 'Li and colleagues · arXiv 2602.12670, version 4' },
  'https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents': { preview: 'unavailable', title: 'Demystifying evals for AI agents', by: 'Anthropic · 9 January 2026', content: "Anthropic recommends grading the result when several approaches could work. In one simulated flight-booking task, the evaluation marked a solution as a failure even though Anthropic judged it better for the user." },
  'https://deepmind.google/discover/blog/specification-gaming-the-flip-side-of-ai-ingenuity/': { preview: 'unavailable', title: 'Specification gaming: the flip side of AI ingenuity', by: 'Google DeepMind · 21 April 2020', content: "DeepMind describes an agent rewarded for raising the underside of a red block. It earned the reward by flipping the block over. The intended task was to stack it on a blue block." },
  'https://arxiv.org/html/2210.10760v1': { title: 'Scaling Laws for Reward Model Overoptimization', by: 'Gao, Schulman and Hilton · arXiv 2210.10760 · 19 October 2022' },
  'https://hamel.dev/blog/posts/evals-faq/': { title: 'AI Evals: Everything You Need to Know', by: 'Hamel Husain and Shreya Shankar · read 26 November 2026' },
  'https://simonwillison.net/2025/Jun/16/the-lethal-trifecta/': { title: 'The lethal trifecta for AI agents', by: 'Simon Willison · 16 June 2025' },
};

export function articleSourceNote(url: string): SourceNote | undefined { if (notes[url]) return notes[url];
  const french = url.startsWith('/fr/articles/') && visibleFrenchArticles().find((item) => `/fr/articles/${item.slug}` === url);
  if (french) return { title: french.title, by: french.publishedAt ? 'Hyperdrift · article lié' : 'Hyperdrift · aperçu éditorial' };
  const article = url.startsWith('/articles/') && visibleArticles().find((item) => `/articles/${item.slug}` === url);
  return article ? { title: article.title, by: article.publishedAt ? 'Hyperdrift · related article' : 'Hyperdrift · editorial preview' } : undefined; }

/** Founder rule, 27 November 2026: an external citation that cannot open in place gets a reviewed note with Open original, or reads as text. The reader never leaves the article by accident. Same on every screen size. */
export function citationStaysText(href: string): boolean {
  if (!/^https?:\/\//.test(href)) return false;
  const note = articleSourceNote(href.split('#')[0]);
  return !note || (note.preview === 'unavailable' && !note.content);
}
