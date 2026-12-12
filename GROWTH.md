---
app: orchestra
url: https://hyperdrift.io
growth_stage: activation
primary_channel: organic
posthog:
  region: eu
  project_id: 206943
  north_star: enquiry_submitted
  primary_funnel:
    - $pageview
    - enquiry_started
    - enquiry_submitted
  blocker_event: enquiry_failed
web_review:
  key_pages:
    - name: Traction growth partnership
      url: /traction
      funnel_step: enquiry_started
    - name: Business scenario
      url: /
      funnel_step: $pageview
    - name: Traction Partnership
      url: /partnership
      funnel_step: enquiry_started
    - name: Evidence and decisions
      url: /articles/evidence-that-starts-work
      funnel_step: article_viewed
  review_questions:
    - Can a founder recognise their business opportunity before interpreting the technology?
    - Does the evidence justify the claim, with prototype status visible?
    - Is the next step a specific, manageable conversation?
aeo_target_questions:
  - How can AI improve an existing business workflow?
  - How do I give an AI agent useful expertise and clear boundaries?
  - What should a founder measure before expanding an AI workflow?
cadence:
  trigger_events:
    - reviewed proof published
    - qualified enquiry received
    - business improvement measured with permission to share
  channels_per_event:
    - linkedin
    - bluesky
---

# Growth — Hyperdrift

17 November 2026: the rebrand is prepared, not deployed. Campaign and newsletter sends remain paused. The commercial Blog stays at `/articles`; the earlier HD site remains separate at a configurable Projects & writing destination. Release requires founder preview approval. [Migration contract](docs/MIGRATION-2026-11-17.md). Historical operating notes below describe the preceding Orchestra site.

Help founders with customers, active users or credible demand turn an existing opportunity into sustainable growth and profit. The primary conversion is an enquiry about a concrete business workflow. A form submission is not a qualified lead, and a qualified lead is not revenue.

The [service launch kit](docs/campaigns/2026-09-service-launch/README.md) coordinates the scenario, proof, articles and Traction Partnership. Organic discovery leads: useful canonical articles and documentation, search and assistant visibility, and independent references, recorded on the Orchestra board as initiative `f3faab76c4a948a089f53e764def161b` (24 October 2026, from [the discovery proposal](../../../docs/fleet/ORCHESTRA-DISCOVERY.md)). LinkedIn was the initial distribution hypothesis for a founder-led service; it is now used per piece when a named audience justifies it, through the existing publication register, and is no longer the primary channel. Channel fit remains to be established by real enquiries. No paid budget is committed.

**Release schedule (Yann, 24 October 2026):** the Hyperdrift board's GM owns when Hyperdrift articles and their announcements go out: it chooses the time and slot, prepares the register entry and commissions Builder for the deploy. Yann approves every public word; the existing sender is the only sender.

## Measurement contract

**Release status:** the founder approved PostHog on 23 September 2026. The SDK, explicit interaction events, session-scoped first-touch attribution and server accepted-relay conversion are implemented. Production ingestion was verified on 23 September with marked real browser interactions, including route views, domain exploration and enquiry starts; exclude those verification events from the first baseline. The server accepted-relay event has not been exercised by sending a synthetic live enquiry. Existing durable article events remain available.

Use the existing Hyperdrift company PostHog project, with `app = orchestra` and hostname `hyperdrift.io` on every report. Project-wide totals also include the legacy company site and must never be described as the commercial site's traffic. The first baseline begins when verified production capture starts; there is no defensible historical conversion baseline for the new experience.

UTMs identify the source, medium, campaign and creative. Use `utm_campaign=one_opportunity_2026`; retain first-touch attribution through internal navigation and attach it to the saved enquiry. Never send names, email addresses, company names or free-text messages to analytics. Exclude local previews, events with `validation_run`, bots and internal visits when assessing the campaign. Share-control clicks are intent, not confirmed social publication.

The server's accepted contact relay is the enquiry success boundary. Human review of the durable lead record establishes qualification: evidence of demand, a concrete opportunity, and access to someone able to make a decision. Track qualified conversations, agreed scopes and won work privately; do not infer them from browser events.

## Evidence that changes the next action

- A failed enquiry or broken campaign destination: repair before amplifying it.
- Five conversations independently naming the same problem: make that problem the next demonstration and article. This is a working decision rule, not a statistical threshold.
- At least 100 distinct relevant visitors to a campaign destination with no enquiry starts: inspect message match and the next step, including session evidence where available. Do not conclude absence of demand from 100 visits alone.
- At least 20 genuine form starts with fewer than five accepted submissions: inspect errors and field friction before increasing reach. Separate abandonment from failed delivery.
- Compare creative variants only after each has at least 100 relevant visitors; call the result directional, report counts and uncertainty, and prefer qualified conversations over impressions.
- Expand a channel after three qualified conversations from it and a clear account of effort/cost. Stop spending effort on a format if it reaches the wrong audience; an immature sample calls for better exposure, not a verdict on the service.

Review daily during active distribution, then after each material signal. Time schedules inspection; evidence decides changes. Founder time is a campaign cost. Do not build a strategy around comment drops or manual engagement queues.

## Public voice

All campaign work inherits `meta/PHILOSOPHY.md` §8, Speak to Enable: strengths first, concrete evidence, useful next move. The founder supplies and signs the personal/public launch words. The launch kit provides verified material and editing structure; unpublished text is not a scheduled post. No manufactured scarcity, invented uplift, borrowed sponsor credibility or automated outreach.

### Event boundaries

`$pageview` follows route changes. `cta_clicked` records enquiry, partnership and work links; `domain_explored` records deliberate domain entry. Article reading and share-control events retain their existing semantics. `film_played` records the first play of the Traction film per page view and `film_completed` its end, both tagged `film`. `enquiry_started` records the first form focus per mounted form; `enquiry_submitted` is emitted by the server only after the contact relay accepts the message, and `enquiry_failed` records storage or relay failure. Analytics failures never change delivery status. No replay or automatic form capture is enabled.

Campaign attribution is first touch within a browser tab, not cross-device identity. Anonymous session IDs join the browser funnel to the accepted enquiry; submission counts still require human qualification. URL queries and fragments are removed from SDK URL properties. Campaign values are bounded tags, never free text.

## Traction invitation journey — 17 October 2026

Selected founders arrive from a personal invitation; public visitors can read the same growth partnership at `/traction` and its purpose at `/traction/why`. The useful next step is **Get in touch**, in one compact modal. A first read is optional. A welcome link does not grant access to the Traction app or prove that a new client has working AI access.

Private invitation pages deliberately exclude browser analytics. Their opaque paths and editable contact prefills must never enter page-view URLs, referrers, sitemap entries or analytics properties. Public page views and enquiry interactions retain the existing measurement contract. Evaluate the relationship through genuine replies, qualified conversations and accepted work; do not infer invitation conversion from public-page totals. Release verification does not send a synthetic production enquiry or count as demand.

## NextRole MCP offering — 4 October 2026

[Direction and evidence](docs/decisions/2026-10-04-nextrole-mcp-offering.md). NextRole is the founder-selected owned product proof. Product referrals and engineering enquiries are separate outcomes: `cta_clicked` identifies destination `nextrole` or `enquiry`, with `offer=mcp` on the relevant links; enquiry start and server-confirmed submission use the bounded `situation=mcp`. The editable situation is retained in the lead record. NextRole links carry `utm_source=orchestra&utm_medium=referral&utm_campaign=nextrole_mcp`; a click alone is neither adoption nor a qualified lead. Existing preview and personal-data exclusions apply. Production capture verified on 4 October: marked page views, `cta_clicked` for both destinations with `offer=mcp`, and `enquiry_started` with `situation=mcp` reached project 206943. Exclude `validation_run=orchestra-nextrole-20261004` and `nextrole-release-20261004` from customer reports. No production enquiry was submitted; server-confirmed delivery remains unverified in this release. The public MCP guide and `/llms.txt` point to the same canonical proof. Google accepted the sitemap resubmission under `sc-domain:hyperdrift.io`; the new page content has not been verified as indexed or cited. [Release receipt](docs/proof/2026-10-04-nextrole-offering-release.json).
