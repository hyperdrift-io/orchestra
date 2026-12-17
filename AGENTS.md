# Hyperdrift commercial site

Offer, audience and register: `MISSION.md`. History: `docs/RELEASES.md`, `docs/decisions/`.

## Live commercial identity

This repository supplies the rebranded commercial site at `https://hyperdrift.io`: Traction, custom AI workflows, HD OS, About, Work and Blog (`/articles`). The previous HD site is a separate app at the selected archive address `https://labs.hyperdrift.io`; its public label is **Projects & writing**. `src/site/archive.ts` owns that configurable address. Outbound communication follows its separate campaign authority.

The existing application and storage stay in place. Infra owns the apex API exceptions and old-host redirects. See [migration contract](docs/MIGRATION-2026-11-17.md), which also holds the publication boundary and feed identities.

PostHog remains project 206943 (EU). The public site retains `app=orchestra` and emits `hostname=hyperdrift.io`; include the historical commercial hostnames for comparisons across the migration. One SDK, no session replay, form autocapture, contact text or person profiles. Uncaught errors are captured for error tracking, cleaned like every other property. Every page starts the tab's `journey_id`, which an enquiry carries so its record joins the visit. Capture requires the production host, a configured key and permitted measurement. Private URL redaction, disabled flag requests, DNT/GPC and opt-out remain mandatory.

## Public pages

`/traction`, `/traction/how-it-works`, `/traction/partnership` and `/os` each have a standalone canonical. `/how-it-works?view=business` retains the organisation illustration. There is no merged `/blog` reader or legacy HD service implementation in this app. The private workflow case is not published.

Every animated scene keeps pause, reduced motion, a static fallback and readable controls.

A page keeps one proposition and one action. The proposition leads; the action follows the content that earns it, so it reads as the natural next step and never competes with the proposition. Use cases and examples are links that open the tab or page that owns them, supporting detail stays folded until the visitor asks for it, and every other link supports the action. On the Traction tab the action is the address field, **Read my app**, under the hero, with the trial's detail folded beneath it; the walkthrough and the workflows live on How it works, which ends on the same field. Shortening words does not declutter a page that mixes propositions (Yann, 20 November 2026).

The English and French Traction offer, workflows, partnership and HD OS tabs share one template, action set and required text dictionary in `src/site/traction/` and `src/site/content/traction.html`. Change the shared journey and supply both languages. Preserve each link, form, fragment, interactive example, film chapter and offer term. A genuinely untranslated external destination stays linked with its language visible. Run the parity tests and walk both rendered journeys on phone and desktop, including the destination behind each commercial action.

Controls that sit together read as one: a field and its button share height and corners, and at narrow widths their width. Check the rendered sizes, since the site's base styles give inputs and buttons different margins and radii (Yann, 20 November 2026).

## Claims

- NextRole is owned-product proof with fictional-data live checks, not a client success or proven adoption. Client engagements are Everything and VodafoneThree (through Tecknuovo).
- Together and Revela are partner ventures, not client endorsements.
- Contest entries are participation, never a commission, endorsement or award. Each contest case fills `challenge` in `src/data/case-studies.ts` (organiser, exact event, official URL, evidenced stage) from the HD workspace's `.growth/contests/ledger.jsonl` and the event page. A private repository is never a public demo.
- Illustrations, including the graph's growth iterations and the `/os` scenes, aren't forecasts or client results. Label invented examples.
- No prices or terms on any page.

## Copy

Articles follow `docs/editorial/ARTICLE-STANDARD.md`. Every new or revised article requires subject-specific hero and matching Open Graph artwork; the standard owns the publication gate. Register: `MISSION.md` → How we communicate.

The site never says "free": the trial implies it (founder, 11 November 2026). Traction is "a growth team for your app"; the thing a founder gets first is a "first impression". The subscription names what it includes and offers a quote for the level of integration. One primary action per page. On the Traction offer, "Trial Traction →" opens signup from above the film and from the end of the page. The masthead links to the first button (founder, 15 November 2026). Personal invitations keep it beside the founder's own read. A returning founder can discuss continued use through the existing enquiry. Other offers keep their door after the proposal. Door words live in `src/data/site-door.ts`.

## Enquiry and invitations

Every enquiry POSTs to this app's public `/api/enquiry`, an alias of its internal saved receiver `/api/contact`, which relays to the legacy HD mail transport on loopback `127.0.0.1:3000/api/contact` (`CONTACT_RELAY_URL`). Relaying to this app's own port loops the enquiry back into itself. Notifications carry the saved enquiry ID and validated campaign tags. Optional `handoff` context and `product_url` are visitor hints, not proof of identity or qualification, and relay acceptance isn't proof the mail arrived. Preview submissions are not leads. Isolated runtimes set `CONTACT_DELIVERY=preview`. The relay call carries `x-contact-relay-key` from `CONTACT_RELAY_KEY`, the same value as HD's. A filled `website` honeypot, more than five posts per connection in ten minutes, and in real delivery a reserved test domain (`example.com`, `*.test` and the like) or more than 30 enquiries an hour never reach the inbox.

Private invitations at `/traction/invitation/<token>` and the enquiry dialog's words: [docs/ENQUIRY-AND-INVITATIONS.md](docs/ENQUIRY-AND-INVITATIONS.md). Contact fields stay out of query strings and browser storage, and a public page load never reads the production database.

## Brand and art

Fonts, mesh artwork, logos and share images: [docs/BRAND.md](docs/BRAND.md).

## Articles and links

Article reading and public links: `hd-article-experience` skill. `src/lib/article-experience/` is generated from `packages/article-experience/`; edits there are overwritten. Unpreviewable external citations render as text (`citationStaysText`).

Article finder: `src/lib/article-search.ts`; a tag page is indexed from three articles (`INDEXABLE_FROM`).

Articles are `content/articles/*.md` plus `src/data/articles.json`, with `publishedAt: null` until publication is approved. Drafts render only in development or an `ARTICLE_PREVIEW=true` build and stay out of the sitemap, `llms.txt` and `/feed.json` and `/articles/feed.xml`; feeds never carry lead data or private Traction records. Dates are honest: sitemap `lastModified` comes from the article, never the build.

Production builds and activation require a current public-indexing receipt for every dated article, including scheduled content. Existing public fingerprints are retained explicitly. See [indexing review](indexing/README.md); it supplements the article and founder release approvals.

## Release

Release follows the [infra release recipe](https://github.com/hyperdrift-io/hyperdrift/blob/main/meta/OPERATIONS.md#deployment) (an origin/main infra worktree, `app=orchestra`, `target=hyperdrift_new`) and [hd-release](https://github.com/hyperdrift-io/hyperdrift/blob/main/meta/skills/hd-release/SKILL.md), then read the live page back. Release from current main, never a branch cut from the live tag: the build refuses a ref with commits main lacks, and the release refuses an artifact missing a live commit. Read what production runs from the host first and land any live-only commit on main. Everything on main ships, so each visible change on it needs its approval before the build: read the top of `docs/RELEASES.md`, and hold the release until held work is approved or taken off main. Tag the released commit `release/orchestra-<name>-<date>`, push the tag and build with `ref=<tag>`. A static build leaves out an article whose `publishedAt` is later than the build, so build after that moment. GitHub Actions only verifies; this repository is public, so its runner access stays narrow. Record each release in `docs/RELEASES.md`.
