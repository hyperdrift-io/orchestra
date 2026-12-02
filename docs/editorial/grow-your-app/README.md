# How to grow your app — series record

Owner: Yann VR (editor). Opened 1 December 2026 from his request: part 1 is too short; the topic is why Traction was made; start a series that earns search visits on questions like "how can I grow my app?"; each article keeps a door to Traction; embed the series in the Traction proposal so it adds depth and helps conversion.

Part 1's own evidence, decisions and open items stay in [growth-fragmentation](../growth-fragmentation/README.md).

## The model

The series is the long form of Traction's workflow. Traction does six things for a founder (`src/data/traction-features.ts`): read the app like a new customer, find people it could help, write to each, turn a sentence into a plan, read the market, match results to initiatives. Each part answers the founder question behind one of those steps and teaches the reader to do it by hand. Part 1 is the argument for doing them as one system.

Three connections make it one journey:

1. **Article → product.** Every part ends on the first read: the reader types their app's address and gets Traction's read inline (Strength, In the way, Next customer move), then the door to a board that opens on it. The read is the product working on the reader's own app, so the door follows the value the article gave. One line above the field ties it to the part's step. Placement `article_door`, so analytics separates article and hub reads from the Traction tab's; the page path tells the article from the hub.
2. **Product → article.** On the Traction partnership tab, "Why we're building Traction" says too many great ideas never find their market; those words link to part 1, in English and French. Later, each How it works step and each finding in the first read can link the part that teaches it, once that part is published. A link renders only when its article is visible, so a draft never reaches the live proposal.
3. **Search → series.** `/articles/grow-your-app` answers "How can I grow my app?" directly: the answer under the question names the six jobs and who it's for (a small team with a web app), then each job gets a short answer phrased as the question founders search, then the published parts. It ends on the same first read. When a part is published, its job's answer links to it. The hub shares the site's brand card until series art exists.

## Parts

| # | Working title | Reader's question (search target, unmeasured) | Traction step | State |
|---|---|---|---|---|
| 1 | Growth has become the single point of failure | Why is growth so hard for startups? | Why Traction exists | Draft, expanded 1 Dec |
| 2 | What a new customer sees in your app | Why isn't anyone signing up? | First impression | To research |
| 3 | Who are your first customers? | How do I find my first users? | Customers | To research |
| 4 | The first email that earns a reply | How do I write to a prospect? | Email | To research; frame as one useful first contact |
| 5 | Choose one thing to grow this month | What should I focus on to grow my app? | Plan | To research |
| 6 | When should you change direction? | How do I know if I have product-market fit? | Market | To research |
| 7 | How do you know what worked? | Which of my growth work paid off? | Results | To research |

Part 2 comes next: it's the job the first read already does, so the article and the door teach the same thing. Part 6 overlaps part 1's market evidence and the hub's fifth answer; it needs its own angle before research starts. Check part 3's audience against `MISSION.md` before drafting.

Query volumes are a hypothesis: no keyword data was pulled. The ranking pages for "how to grow my app" (checked when planning this series) are tactic lists, which leaves room for an answer that treats growth as one system.

Each part follows `docs/editorial/ARTICLE-STANDARD.md` and `hyperdrift-blog`: answer early, one opinion, primary sources beside claims, a usable method, its own hero and share art. A part is researched and drafted on its own; none is written to fill the list.

## Decisions waiting for Yann

- The list, titles and order of parts 2–7.
- The first read replaces "Discuss your app" as each part's door, and the article's enquiry dialog no longer renders on series parts. A reader who would rather talk reaches us through Contact in the site footer.
- Part 1's byline: unsigned for now (`byline: null`).
- Whether part 4 tells our own rule of one first contact and no chasing, which came from recipients' complaints.

## Build

- `series: 'grow-your-app'` in `src/data/articles.json`; series names and hub paths live in `src/lib/article-series.ts`, used by the breadcrumb, footer and JSON-LD.
- `src/components/ArticleFirstRead.tsx` renders the end-cap read with the existing `public/assets/traction-site-read.js`.
- The hub (`src/app/(reading)/articles/grow-your-app/page.tsx`) renders only when a part is visible, so production returns 404 until part 1 publishes. It joins the sitemap with its first published part. Both series hubs share `#articles[data-series-hub]` in `articles.css`.
- The partnership link is the `{{whyPersonal}}` token in `src/site/traction/render.ts`: the claim's own words become the link once part 1 is visible, plain text before; `parity.test.ts` checks both states in both languages. The Traction tab's trial button key is now `startMyTrial` ("Start my trial →").
- The read script copies the form button's class onto the board door, so the door wears `.btn primary` on articles and `.button` on the Traction tab.
- The shared read script's failure door said "Start my free trial →"; it now says "Start my trial →", following the never-"free" rule.

## Log

- 1 Dec 2026: plan recorded; part 1 expanded; hub, end-cap read and partnership link built for preview. Preview awaits Yann's yes before any of it ships.
- 1 Dec 2026: an independent review asked for revision. Part 1's fixes are logged in [growth-fragmentation](../growth-fragmentation/README.md#verification). Here: the partnership link moved from a separate "Read the evidence" line onto the claim it supports, the hub names its six jobs and audience in the answer and the search description, the fifth answer credits Sean Ellis's test, the plan example runs to next month, and "free" left the Traction tab's trial button. The deeper links (How it works steps and read findings to their parts) wait for those parts.
- 1 Dec 2026: committed to main as f53411d, not released. The worktree `apps/.worktrees/poc/orchestra/growth-series` and its dev server on port 3108 stay up for Yann's preview; remove both once he has answered.
- 1 Dec 2026: at phone width the address field and its button wrapped to different heights (52.4 and 51.2 px); one shared `block-size` gives both 52 px. Checked at 390 px and desktop on the hub and part 1, with a live read of hyperdrift.io whose door wears `btn primary`.
- 2 Dec 2026: on Yann's ask to show how Traction solves each job, every answer on the hub now carries a "With Traction" figure. Jobs 1–5 play their own chapter of the film of the real app (`TractionJobClip`, cut by media fragment from `film-720.mp4` and looped to the next chapter's start), with the film's narration under the picture and its source line. It plays muted while in view, pauses on leaving or on its button, and waits for the visitor under reduced motion. Results has no footage yet, so it shows a labelled illustration of the Analytics line with three invented initiatives. Checked at 375 px and desktop: one clip plays at a time, the loop returns to the chapter start, no overflow, no console errors; 103 tests pass. New customer-facing words: the section's lead line, "With Traction", "How this step works" and the illustration's label, for Yann's review with the preview.
- 2 Dec 2026: on Yann's ask, each Traction panel folds under its answer behind one line that invites the reader: "Or watch Traction do it" (Results: "Or see how Traction does it") over the step's own title. A clip plays only once its panel is open and in view. The section intro now reads "Open the line under it to see how Traction does that job for you." Each panel's source line still says the market clip is Traction's own board and the results chart is an illustration. Checked at 375 px and desktop; 103 tests pass. New words wait for Yann's review with the preview.
- 2 Dec 2026: Yann found the six gold "Or watch Traction do it" boxes too promotional. The jobs are now a worked example. Each job is a question heading (h3) with its direct answer, then a short factual note of what happened when Traction did that job on Yourapp, with the counts from the film's recording. Traction is named once, in the section's lead. On a screen 1100 px or wider, `WorkedExample` keeps a recording beside the answers: it plays the chapter for the job crossing the middle of the screen, marks that job with a gold rule, and shows the labelled illustration for Results. A note's "Watch the N seconds" restarts its chapter. Below 1100 px there is no pane and no video loads until a note's link opens its clip under it. Questions, answers and notes are server-rendered, with no FAQ markup, following the AEO reference. Checked at 1440, 1280 and 375 px: the pane follows the scroll, it pauses on Results, there's no overflow and no console errors; 103 tests pass. New words wait for Yann's review with the preview: the section lead, the six notes, "Watch the N seconds", "See the sketch" and the pane's "Job N of 6" line.
- 2 Dec 2026: the section lead now says where each note comes from: "The first four notes come from one of our apps, renamed Yourapp, and the market note from Traction’s own board. The last job isn’t recorded yet, so its note shows an illustration." Under reduced motion, nothing on the hub plays by itself. Beside the answers, the recording shows each chapter's first frame and words and waits. A note's link plays its chapter on any screen width: an inline clip now plays from the click that opened it, so it no longer needs a second press. Checked by forcing the reduced-motion media query in the browser pane at 818 and 1440 px, since the pane can't emulate the OS setting; the CSS side (no transitions) wasn't exercised in a browser. 103 tests pass. The new lead waits for Yann's review with the preview.
