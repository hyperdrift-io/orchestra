In August 2025, attackers stole the tokens a website chat tool used to reach Salesforce. With them, they exported data from hundreds of companies’ Salesforce instances, according to [Google’s Threat Intelligence Group](https://cloud.google.com/blog/topics/threat-intelligence/data-theft-salesforce-instances-via-salesloft-drift). The tool was Drift, bought to talk to visitors. It held a key to the customer record because that’s how a growth stack is built: each new tool asks for access to the data the others hold, and gets it.

In a study of 431 startups that closed since 2023, the most common root cause identified was that they never found their market. The work of finding it now runs on tools and agents that each see part of the customer, and nobody owns the whole journey. The cost comes out of the time and money that search needs.

> Growth is the single point of failure: it’s where startups most often fail, and one broken connection reaches everything else.

We build Traction, a growth team for your app, so we have a stake in this argument. What follows is where the market stands, as the evidence shows it. Many of the surveys come from vendors in this market, so we link every source and note where a vendor sells the fix it measures.

## Why does growth fail first?

That study is [CB Insights’](https://www.cbinsights.com/research/report/startup-failure-reasons-top/). Where it could name a root cause, poor product-market fit came first, at 43%. Running out of cash was the last step in 70%, after the market had already said no. The median company closed 22 months after its last raise. Carta’s data, [reported by TechCrunch](https://techcrunch.com/2025/01/26/2025-will-likely-be-another-brutal-year-of-failed-startups-data-suggests/), shows 966 shutdowns among startups on its platform in 2024, up from 769.

Growth has slowed across software too. [Benchmarkit’s 2026 report](https://www.benchmarkit.ai/_files/ugd/2a084b_f19d7f96a9e24aba9202e01224d0dbcc.pdf) shows median annual revenue growth for B2B software companies falling from 30% in 2022 to 20% in 2025, and the 75th percentile from 75% to 42%. Gross revenue retention slipped from 90% to 84%.

Growth sits where product, marketing, sales, customer success, pricing and finance meet. Each has its own tools and its own version of the customer. When those versions don’t join, decisions slow down and every change costs more.

## Why does it land hardest on small teams?

Building an app keeps getting cheaper and faster. Apple’s App Store received 557,000 new app submissions in 2025 up to early December, [according to Appfigures](https://appfigures.com/resources/insights/20251205/2-the-app-store-just-logged-its-biggest-release-year-in-nearly-a-decade), up 24% and the first real rise since 2016. In the first quarter of 2026, new releases worldwide were up 60% on a year earlier, [TechCrunch reported](https://techcrunch.com/2026/04/18/the-app-store-is-booming-again-and-ai-may-be-why/) from the same source, pointing to AI coding tools as a possible reason. More of those apps come from one person: [Carta](https://carta.com/data/founder-ownership-2026/) found that 36% of the startups founded on its platform in 2025 had a solo founder, up from 31% the year before.

Our reading of those numbers: as apps get cheaper and faster to build, more of them compete for the same customers, and the hard part moves from building to being found. A large company spreads that work across product marketing, sales, revenue operations and data engineering. A team of one or three buys the same kind of tools and has none of those roles, so the founder becomes the integration layer. That looks like exporting a list from one tool, cleaning it by hand, importing it into another, and comparing dashboards that count the same customers differently.

We wrote about this when we started Traction: [building an app, launching it and earning adoption are distinct jobs](/articles/give-motivated-founders-a-fair-chance), and the technical work absorbs the time that was meant for customers. Most of the surveys in this article describe large companies. We found no comparable study of teams under ten people, so read this section as our view, built on the numbers above.

## Every tool wants the customer record

Scott Brinker’s [landscape](https://chiefmartec.com/2026/05/2026-marketing-technology-landscape-supergraphic-peak-martech-achieved-maybe/) counted 150 marketing technology products in 2011. In 2026 it counts 15,505, and growth has nearly stopped: 1,488 products arrived this year and 1,367 left. In their [State of Martech 2026](https://content.martechday.com/state-of-martech-2026.pdf), Brinker and Frans Riemersma describe the market as “stratifying, not consolidating”, and sum up AI in the stack as “AI everywhere, integrated nowhere”.

{{visual:primary}}

Each of those products wants a connection to the customer record, and most now ship an agent. [MuleSoft’s benchmark](https://www.salesforce.com/news/stories/connectivity-report-announcement-2026/), from a vendor that sells integration, finds that large companies run 957 applications and connect 27% of them, down from 29% a year earlier. The same companies run 12 AI agents on average, half of them working in silos.

The churn lands on the companies that rely on those products. Clari and Salesloft completed their merger in December 2025. In March 2026, Salesloft [announced Drift’s retirement](https://www.salesloft.com/company/newsroom/1-mind-partnership) and referred its customers to another vendor. After Persana AI joined Rox, the platform closed and the remaining customer data was [deleted on 2 May](https://persana.ai/blogs/persana-ai-migration-guide), about a month after notice. Each event leaves a gap in someone’s stack and a migration on their list.

## Where does the time go?

[Salesforce’s State of Sales](https://assets.ctfassets.net/f43wltp2j5se/2gHMpCURXzpMW7PJ3SlWZJ/3cad8d7e8496abbd3c0f99d5c7f16ef4/salesforce-state-of-sales-report-6-ed.pdf), from the largest CRM vendor, asks sellers how much of the week they spend selling. From 2018 to 2024, the answer stayed around a third. [Gartner](https://www.gartner.com/en/newsroom/press-releases/2024-09-16-gartner-sales-survey-reveals-sellers-who-partner-with-ai-re-three-point-seven-times-more-likely-to-meet-quota) found half of sellers overwhelmed by the technology they’re asked to use, and those sellers were 45% less likely to make quota.

AI is giving some of that time back. Gartner found it [saves sellers about 4.8 hours a week](https://www.gartner.com/en/newsroom/press-releases/2026-05-19-gartner-survey-finds-ai-saves-sellers-nearly-five-hours-per-week-yet-seventy-two-percent-of-sales-organizations-fail-to-reinvest-time-in-high-value-activities), and that 72% of sales organisations don’t reinvest it in higher-value work. Saved time helps only when the work around it changes.

The data teams carry the same load. [Fivetran](https://www.fivetran.com/blog/the-enterprise-data-infrastructure-benchmark-report-2026), which sells pipelines, finds large companies spend 53% of their data-engineering capacity keeping pipelines running. In [dbt Labs’ survey](https://www.getdbt.com/resources/state-of-analytics-engineering-2026), from a company that sells data tooling, 41% of teams cite ambiguous data ownership as an ongoing challenge. [Openprise](https://www.revopscoop.com/reports/the-2025-state-of-revops-survey), which sells revenue data tooling, and RevOps Co-op found 11% of revenue operations teams rate their data excellent. Among those with poor data, 63% say it’s inconsistent across systems.

The cost shows up as weeks with little time left for customers.

## Why is it so hard to change direction?

A pivot changes the customer, the price or the channel, often all three. No published study measures how fragmented data slows a pivot, so this section is our inference from two things that are measured.

The first is pricing. In [Stripe’s survey](https://stripe.com/blog/saas-platform-trends-in-AI-era) of 200 SaaS leaders, half of them its users, 16% price mainly by seat, a share they expect to fall to 11% by 2027, and 44% plan several pricing changes within a year. Each change touches the website, the CRM, quoting, billing, revenue recognition and analytics. In [Zuora’s research](https://www.businesswire.com/news/home/20250715732506/en/Zuora-Modern-Finance-Leader-Research-Reveals-Technology-Gaps-Limiting-Strategic-Impact-and-Business-Model-Innovation), 74% of finance leaders say their systems can’t support the pricing they need. An [earlier Stripe study](https://stripe.com/blog/the-pricing-model-dilemma-according-to-2000-subscription-business-leaders) found about 40% of companies had lost deals because billing couldn’t keep up. Both companies sell billing.

The second is attention. A pivot needs the team’s time, and the seller evidence shows how much of it the tools already take.

Put together, a company running growth on many disconnected tools has more to rebuild when it changes direction, and less time to do it. Among the startups CB Insights studied, the median was 22 months from last raise to shutdown. A slower pivot spends more of that time. We’re confident in the direction and can’t measure its size. If you know of a study that does, we’d like to read it.

## The suites and the in-house build

The suites offer one platform for the whole customer record. Salesforce holds about a fifth of the CRM market by [IDC’s count](https://www.salesforce.com/news/stories/idc-crm-market-share-ranking-2026/), and it’s buying the data and agent companies around it: Informatica, Qualified and Fin. It [expects 11 to 12% growth](https://www.salesforce.com/news/press-releases/2026/08/26/fy27-q2-earnings/) this financial year, and just over three points of that come from buying Informatica. HubSpot’s growth fell from [25% in 2023](https://ir.hubspot.com/news-releases/news-release-details/hubspot-reports-q4-and-full-year-2023-results) to [17% in the third quarter of 2026](https://ir.hubspot.com/news-releases/news-release-details/hubspot-reports-q3-2026-results). Both are moving to agents priced by credits, actions or outcomes. A suite joins the data, and its owner sets the terms for changing it.

Building in-house is rising fast. [Retool](https://retool.com/blog/ai-build-vs-buy-report-2026), which sells a platform for building internal tools, found 35% of builders have already replaced a SaaS tool with something they built, and 78% expect to build more. [MarTech.org’s replacement survey](https://martech.org/wp-content/uploads/2026/03/MT_replacement_survey_2025_031126.pdf) shows home-grown tools taking 8.1% of martech replacements in 2025, up from [2.6% in 2024](https://martech.org/wp-content/uploads/2024/09/2024-MarTech-Replacement-Survey.pdf), and 12.1% of replacements involved home-grown apps built with AI. A build fits exactly, and the company owns it. Each internal app also needs its own connections and upkeep, and [McKinsey](https://www.mckinsey.com/capabilities/tech-and-ai/our-insights/breaking-technical-debts-vicious-cycle-to-modernize-your-business) estimates technical debt adds 10 to 20% to the cost of every new project.

Either route can work. In both, the integration work remains: it moves to the vendor’s roadmap or to your own team.

## What does AI change?

AI makes each tool more capable, and it makes the gaps between tools more expensive. [Gartner](https://www.gartner.com/en/newsroom/press-releases/2026-07-28-gartner-predicts-ai-agents-will-outnumber-sellers-10-to-1-by-2028-yet-fewer-than-40-percent-of-sellers-will-say-agents-improved-productivity) expects AI agents to outnumber sellers ten to one by 2028, and fewer than 40% of sellers to say agents improved their productivity. Its analyst put the risk plainly: “If those systems are fragmented, the agents will scale the fragmentation.” It expects sales leaders who overhaul their data, automation and seller experience to be five times as likely to get a return.

Returns are already concentrated. [McKinsey’s 2026 survey](https://www.mckinsey.com/capabilities/quantumblack/our-insights/the-state-of-ai) found 37% of companies reporting any EBIT impact from AI, and about 6% qualifying as high performers. Read together, these studies point the same way: the companies getting a return redesign the workflow, fix the data and reinvest the time AI saves.

## How do you judge a growth setup?

Whichever route a company takes, the same eight questions show whether its growth work holds together. We use them to compare the suites, point tools and in-house builds, and they work just as well on the stack you already have:

- Does the team see a useful result within days, on its own data?
- Does each tool read the same customer record, or keep its own copy?
- Can a new customer group or price be described once and applied everywhere?
- Who repairs a connection when a source changes?
- Do agents act across the whole journey, with people reviewing the decisions that matter?
- What happens to your data and process if a provider is bought or closes?
- Does the data stay in a store you own and can export?
- Is the unit of cost clear, and is there a cap?

No route answers all eight well today. The suites are strongest on continuity and the customer record. Point tools are fastest to start, and weakest on everything that depends on the pieces fitting together. An in-house build gives the most control and asks for the most upkeep.

We think there’s a fourth way: one agent layer over data the company owns, reading the whole customer journey and showing people what it did and why. It’s what we’re building, and it’s early: [Gartner expects over 40% of agentic AI projects](https://www.gartner.com/en/newsroom/press-releases/2025-06-25-gartner-predicts-over-40-percent-of-agentic-ai-projects-will-be-canceled-by-end-of-2027) to be cancelled by the end of 2027. Hold it to the same eight questions, and ask every provider for the evidence, including us.

## Where to start

The companies hit through Drift had each approved one connection, between a chat tool and the CRM. Start with a list of yours: write down every tool that reads or writes your customer record. For each one, note who owns the connection, what data it holds that nothing else has, and how you’d get that data out if the vendor closed next month. Persana’s customers had about a month.

Then choose the record that wins. When two tools disagree about who a customer is or what they pay, one system has to be right and the others read from it. It might be the CRM, the billing system or a database you own. What matters is that everyone knows which.

Ask each tool what decision it helps you make. A tool that changes what you do next week earns its connection. A tool nobody can name a decision for is a connection to remove, and one less place your customer data lives.

Give the journey an owner. In a team of three, that’s usually the founder, and writing it down still helps. The owner decides which tool joins, which one leaves, and which customer work gets the time a new tool saves.

The list shows where growth depends on a single connection, and which connections nobody owns. Look there before you add the next tool.

This article opens a series on growing an app. Each part takes one question a founder faces, from what a new customer sees to how to tell what worked, and answers it with the best evidence we can find. [The series](/articles/grow-your-app) lists them as they’re published.

## Why we’re building Traction

This problem is why Traction exists. The steps above give the customer journey an owner and one record that wins. We started Traction so a small team could have both from its first day, with help launching and earning adoption, without first building the department large companies use for it.

Traction is a growth team for your app: agents working on one board, while you stay the journey’s owner. It reads your app the way a new customer would and says what works, what’s in the way and the move to make first, with a link to the page behind each finding. It finds people your app could help, with the public evidence that they may fit, and drafts a first email to each in your voice. The emails you approve go to the CRM on the same board, and nothing leaves without your click. Tell it what you want, with a date, and it comes back with a plan built from what’s on the board, then waits for your yes. It reads the market your pages named and suggests the moves worth making. On a connected board, Analytics sets visitors, trials and paying customers against each initiative, so you can see what each one returned.

Traction is [launching itself on its own board](/articles/traction-from-zero), in public, and we don’t yet have customer results to show you.
