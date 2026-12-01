# Growth has become the single point of failure

Author: Yann VR. Audience: founders running growth, and sales teams evaluating AI growth solutions. Question: why has growth become the part of a company most likely to fail it, and what should a team look for before adding the next tool?

Two pieces from one body of research:

- [Article](../../../content/articles/growth-stack-single-point-of-failure.md): draft, `publishedAt: null`, `byline: null`. Slug `growth-stack-single-point-of-failure`, order 26.
- [Market report](growth-stack-market-report-2026-12.pdf): A4 PDF built from [report/](report/) (`python3 report/build.py`). Chart data and sources in [charts.json](report/charts.json).

## Brief

Yann asked for a genuine article on what handling growth means for a startup today: why it's so complex, and how it has become the single point of failure for most companies. AI and a growing crowd of automated services each claim a share of the business without looking at it whole. The result is fragmented data and integration work that makes pivoting harder and pulls people away from business development and revenue. No pitch: state where the industry is.

Alongside it, a thorough PDF that sales teams looking for an AI-native growth solution can use as a reference. It covers the corporate route with Salesforce and its peers, the AI point-tool market and the in-house build, with graphs, and it should help predict where AI-driven growth is going.

## Evidence

Three research passes on 30 November and 1 December 2026, primary sources wherever one exists. Every chart and stat tile in the report carries its source, and the report's Sources section lists each one.

- **Suites:** Salesforce 10-K filings and results FY24 to Q2 FY27; HubSpot results to Q3 2026; Microsoft results FY24 to Q1 FY27; Adobe results; IDC CRM share; Gartner CMO Spend Surveys 2023 to 2026 and its sales-CRM market share note.
- **AI and fragmentation:** Chiefmartec landscapes 2011 to 2026; G2 category releases; MuleSoft Connectivity Benchmark 2025 and 2026; Okta Businesses at Work; BetterCloud; Google Threat Intelligence on the UNC6395 OAuth campaign; acquisition releases from Salesforce, Adobe, Clari, Apollo, HubSpot, Zoom and ZoomInfo; Crunchbase funding; forecasts from Gartner, Forrester, BCG and McKinsey.
- **In-house and pivots:** Fivetran, dbt Labs, Retool, McKinsey on tech debt, MarTech.org replacement surveys, Salesforce State of Sales, Gartner seller surveys, Openprise, Validity, CB Insights, Carta, Stripe, Zuora, ICONIQ and Benchmarkit.

Vendor surveys are labelled as vendor work wherever they appear. Each claim in the report's outlook carries a confidence label: high when several independent sources agree, medium when one strong source or consistent vendor data supports it, low when it's our inference.

## Decisions

- **Not a pitch.** The article names Traction in the disclosure, says once that the fourth way is what we’re building, and ends on the reader’s own audit. The report discloses our stake on its "How to use this report" page and holds the fourth model to the same eight criteria, as questions it has yet to answer with evidence.
- **Three operating models, one matrix.** Suite, AI point tools and in-house, scored on eight criteria. The matrix is labelled our assessment, not a measurement.
- **The pivot argument is stated as inference.** No published study measures fragmented data slowing a pivot. The report and article connect the two through pricing change (Stripe, Zuora) and seller time (Salesforce, Gartner), and say the link is ours.
- **CRM failure rates are out.** The familiar 30 to 70% figures date from 2001 to 2013 or can't be traced. The report says once that no current measured rate exists.
- **Martech utilisation stops at 2023.** Gartner changed the measure after 2023, so later figures aren't on the line.
- **Seller time leaves out 40%.** Salesforce's seventh edition reports 40% without explaining the jump from 30%. We treat it as a change of method and say so in the note.
- **Agentforce is a stat tile, not a line.** Salesforce widened the definition from Q2 FY27, so a line would join two different measures.
- **Crunchbase 2026 is in the note, not the chart.** $7.5bn by mid-September is an incomplete year.
- **No vendor prices.** Pricing appears as mechanisms (seats to credits, actions and outcomes), never amounts. HubSpot's April 2026 outcome pricing is named without its terms.
- **Stripe's 11% seat-pricing figure is an expectation for 2027,** and the tile says so.
- **Forrester's 75% comes from its release title only;** the method isn't public.
- **Left out:** Zylo's app count (it measures something different from Okta and BetterCloud), MIT NANDA's pilot-failure figure, Clari's 67%, G2 live category counts, comparisons of IDC and Gartner totals, the Startup Genome 2011 figure as a headline, and any inference from Article 31 of the EU Data Act. The Data Act appears only for the dated fact that switching charges end on 12 January 2027.
- **One chart in the article.** The landscape count (150 products in 2011, 15,505 in 2026) carries the fragmentation argument on its own. `python3 report/build.py --article-visual` exports it from the report's chart code to `public/articles/growth-stack/products-landscape.svg` and `.png` on a cream card with embedded Plex fonts, so the article and report can't drift apart. It sits after the Brinker paragraph through `{{visual:primary}}`.
- **Charts:** one axis each, colour by entity in a fixed order validated on the cream page, hollow points for guidance and forecasts, and every chart's data printed as a table in the appendix.

## Hero

Pending, and required before the article publishes. Brief: one company running on many disconnected tools, with a single connection carrying the load. Conceptual editorial art, no screens, logos, people or numbers. Recraft per `docs/editorial/ARTICLE-STANDARD.md`, with a matching 1200 × 630 share image.

## Verification

1 December 2026. A separate fact review read every claim against its source. The fixes it led to: the thesis framed as our reading, the 75th percentile (not the top quartile) for Benchmarkit, a vendor label on each vendor survey, Gartner's forecasts stated as predictions, Carta's count credited through TechCrunch, the "integrated nowhere" line attributed to Brinker and Riemersma, the MarTech replacement figures linked to their 2024 and 2025 PDFs, and Informatica's contribution to Salesforce guidance as just over 3 points.

- `check_copy.py` clean on the article and the report text.
- `npm run test:ci`: 16 files, 102 tests passed.
- The PDF rebuilt at 30 pages; every page rendered and read, contents page numbers match the chapter starts.
- The draft read in the dev preview with the landscape chart in place and no console errors.

## Open

- Salesforce reports Q3 FY27 on 2 December 2026. Refresh the Agentforce tile, the FY27 guidance point and the suite-growth note before either piece publishes.
- Hero and share art.
- Link the report from the article once its home is decided.
- Yann's review of the article and the report. The PDF stays in this folder, outside `public/`, until he decides where it lives.
