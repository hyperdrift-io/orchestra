# Traction reading list and French articles

Yann chose on 10 December 2026 to keep HD articles at their current URLs, end /traction with the articles about Traction ("All of them related to traction") and serve French translations. Branch `feat/traction-reading-fr-articles`, cut from the live tag `release/orchestra-fr-indexing-20261210`. Nothing is released; the list and the French texts wait for his review.

## For Yann's review

New words on the Traction pages (`src/site/traction/messages.json`, `tractionReadingTitle`):

| English | French |
|---|---|
| Field notes on Traction | Articles autour de Traction |

The list itself repeats each article's own title and summary. On /fr/traction an article without a published translation keeps its English title, marked « (en anglais) ».

French article pages reuse the English page with French labels: `articleText.fr`, `shareLabels.fr` and `articleLabelsFr` in `src/lib/article-language.ts` (for example « Sur cette page », « Partager l’article ↓ », « À lire ensuite », « ← Tous les articles autour de Traction », « Illustration, pas un résultat client. »).

The seven translations come from the reviewed drafts in `.local/translations-fr/` (questions in its `REVIEW.md`). What the preview still shows in English or as a placeholder:

| French article | Still to settle |
|---|---|
| donner-leur-chance-aux-fondateurs-motives | « [près de trente / plus de vingt-cinq ans : à confirmer par Yann] » in the body |
| interface-informe-agents-agissent | Being reworked: proof description and link, example status and the figure takeaway are still the English ones |
| briefing-quotidien-ia-priorites | Recorded demo caption |
| maintenance-securite-pilotee-par-la-production | Source labels stay English (English sources) |
| All with an interactive figure | The interactive scenes stay in English, marked `lang="en"`; their captions are French |

## How a translation goes live

1. `node scripts/import-french-article.mjs <draft>.fr.md` writes the entry in `src/data/articles.fr.json` and the body in `content/articles/fr/`. It keeps an existing `publishedAt` and lists the fields still in English.
2. Set `publishedAt` once Yann has approved the text. The page leaves `noindex`, joins the sitemap with its English pair, and the English article gains its `hreflang` links and the header's « Français » link. /traction and /fr/traction take the newest publication date in the sitemap.
3. An indexing-review receipt for its `/fr/articles/<slug>` URL. The French catalogue is content, so publishing never moves the shared template fingerprint.

## Decisions taken in the build

- `whyArticle` is not on the live tag; it arrives with the held commit `f53411d` on main. `articleLink(slug, lang)` replaces the hard-coded agent-driven link and its language marker; `whyArticle` switches to it when that commit lands.
- French articles have their own root layout (`src/app/(fr-reading)`), because the French site layout's stylesheet restyles article elements.
- The header already switches language on paired pages, so English articles get no second « Lire en français » link.
- hands-free-app-control and voice-through-mcp are not in the list: Traction is not their subject.
- The French closing invitation opens /fr/contact with the English article slug, which the form records as context.

## Indexing gate, 11 December 2026

Branch `feat/traction-fr-articles-texts` (`b0dd2fa`) carries the writer's release-ready texts on top of `94c2b84`: the six French articles dated 11 December and the English corrections (Standup on GitHub and the First Officer clause, the outside check on the founder's Mac, what runs since 5 December in the security article, "Hyperdrift's mesh style" in the alt texts). agent-driven stays held in both languages, its alt text included. The texts move no shared template, so the baseline and the validator pin stay as they are.

They need 23 ready receipts: 17 edited English articles and 6 French ones. The preview audit at 00:00 UTC passed the technical check for 22 of them; `web-accessibility-can-people-finish` already fails it, with a source prose block that is not verbatim in the rendered page. The first full review, the French give-motivated (Archon run `5a1a811e`), came back blocked on four checks:

- **visual:** `view_image` cannot read SVG, and every public article's card and header image is an SVG, so no article can pass this check as the workflow stands.
- **discovery:** the preview scope stops at `/articles/` and `/fr/articles/`, so the reviewer cannot see the /fr/traction reading list that leads to a French page.
- **sources:** primary studies the article leans on were not opened.
- **semantic:** "almost thirty years" against the mission's 25.

No receipt has ever come back ready. The other 22 reviews were not run: the visual check would block each of them. Releasing these texts needs a decision on the gate first. Evidence: root `.growth/indexing/2026-12-11/` (manifest, audit, briefs, cases, the receipt).
