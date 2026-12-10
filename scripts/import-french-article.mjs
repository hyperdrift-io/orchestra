#!/usr/bin/env node
/**
 * Bring a reviewed French draft into the site: `node scripts/import-french-article.mjs <draft.fr.md>...`
 *
 * A draft is Markdown with front matter naming its English `source` and its French `slug`, text fields,
 * `heroAlt`, `headerAlt` and `figureFr` (the figure captions, flat for the main figure or keyed by figure kind).
 * The entry in src/data/articles.fr.json starts from the English article, takes every French field the draft
 * supplies and keeps an existing `publishedAt`, so re-importing a revised draft never unpublishes it.
 * The body goes to content/articles/fr/<slug>.md, its closing invitation carrying the English slug to /fr/contact.
 * Fields still in English are listed, so a preview can say what remains untranslated.
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const cataloguePath = resolve(root, 'src/data/articles.fr.json');
const months = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
const englishMonths = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

/** The front matter the drafts use: nested maps by two-space indent, `- ` lists, quoted or bare scalars, inline JSON arrays. */
export function parseFrontMatter(text) {
  const lines = text.split('\n').filter((line) => line.trim() && !line.trim().startsWith('#'));
  let at = 0;
  const indent = (line) => line.length - line.trimStart().length;
  const scalar = (raw) => {
    const value = raw.trim();
    if (value.startsWith('[') || value.startsWith('"')) return JSON.parse(value);
    if (value === 'null') return null;
    return value;
  };
  function block(level) {
    if (at < lines.length && lines[at].trimStart().startsWith('- ') && indent(lines[at]) >= level) {
      const list = [], listIndent = indent(lines[at]);
      while (at < lines.length && indent(lines[at]) === listIndent && lines[at].trimStart().startsWith('- ')) {
        const first = lines[at].trimStart().slice(2);
        const itemIndent = listIndent + 2;
        if (!/^[A-Za-z][\w-]*:/.test(first)) { list.push(scalar(first)); at++; continue; }
        lines[at] = ' '.repeat(itemIndent) + first;
        list.push(map(itemIndent));
      }
      return list;
    }
    return map(level);
  }
  function map(level) {
    const value = {};
    while (at < lines.length && indent(lines[at]) === level) {
      const line = lines[at].trim(), match = line.match(/^([A-Za-z][\w-]*):(.*)$/);
      if (!match) throw new Error(`Unreadable front matter line: ${line}`);
      at++;
      if (match[2].trim()) value[match[1]] = scalar(match[2]);
      else value[match[1]] = at < lines.length && indent(lines[at]) > level ? block(indent(lines[at])) : null;
    }
    return value;
  }
  return map(0);
}

export function readDraft(text) {
  const match = text.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!match) throw new Error('A draft starts with front matter between --- lines');
  return { meta: parseFrontMatter(match[1]), body: match[2].trim() + '\n' };
}

const frenchDate = (english) => {
  const match = english?.match(/^(\d{1,2}) ([A-Z][a-z]+) (\d{4})$/);
  return match ? `${match[1]} ${months[englishMonths.indexOf(match[2])]} ${match[3]}` : english;
};
const placeholder = (value) => typeof value === 'string' && /\[[^\]]*\]/.test(value) && !/\]\(/.test(value);

/** French figure captions over the English figure; a placeholder such as "[date de la capture]" leaves the English value and is reported. */
function figure(english, french, kind, missing) {
  if (!english) return english;
  const result = { ...english, reviewed: frenchDate(english.reviewed) };
  const fields = ['title', 'alt', 'takeaway', 'description', 'evidenceLabel'];
  for (const field of fields) {
    if (french?.[field] && !placeholder(french[field])) result[field] = french[field];
    else if (english[field]) missing.push(`${kind}.${field}`);
  }
  const sources = french?.sources ?? (french?.sourceLabel ? [{ label: french.sourceLabel, url: french.sourceUrl ?? english.sources[0]?.url }] : null);
  if (sources) result.sources = sources;
  else if (english.sources.length) missing.push(`${kind}.sources`);
  return result;
}

export function frenchEntry(english, meta, existing, missing = []) {
  const take = (field) => {
    if (meta[field] !== undefined && meta[field] !== null && !placeholder(meta[field])) return meta[field];
    if (english[field] !== undefined && (typeof english[field] !== 'object' || english[field]?.length)) missing.push(field);
    return english[field];
  };
  const figures = meta.figureFr ?? {};
  const keyed = figures.primary || (english.figures ?? []).some((entry) => figures[entry.kind]);
  const proof = { ...english.proof };
  for (const field of ['heading', 'description', 'label', 'url']) {
    if (meta.proof?.[field] && !placeholder(meta.proof[field])) proof[field] = meta.proof[field];
    else if (english.proof[field]) missing.push(`proof.${field}`);
  }
  delete proof.related;
  const media = english.media && { ...english.media, ...(meta.mediaAlt ? { alt: meta.mediaAlt } : {}), ...(meta.mediaCaption ? { caption: meta.mediaCaption } : {}) };
  if (media && !meta.mediaCaption) missing.push('media.caption');
  const entry = {
    slug: meta.slug, translationOf: english.slug,
    title: take('title'), seoTitle: take('seoTitle'), excerpt: take('excerpt'), shareLine: take('shareLine'),
    order: english.order, topic: take('topic'),
    example: meta.example ?? (english.example === 'Orchestra OS' ? 'HD OS' : english.example),
    tags: english.tags, exampleStatus: take('exampleStatus'), ctaLabel: take('ctaLabel'),
    ...(english.invite || meta.invite ? { invite: take('invite') } : {}),
    steps: english.steps.length ? take('steps') : [],
    proof, media,
    image: { ...english.image, alt: meta.headerAlt ?? english.image.alt, caption: 'Illustration en maillage.' },
    ...(english.headerImage ? { headerImage: { ...english.headerImage, alt: meta.headerAlt ?? english.headerImage.alt } } : {}),
    ...(english.heroImage ? { heroImage: { ...english.heroImage, alt: meta.heroAlt ?? english.heroImage.alt } } : {}),
    ...(english.shareArtworkOnly ? { shareArtworkOnly: true } : {}),
    ...(english.visualization ? { visualization: figure(english.visualization, keyed ? figures.primary : figures, 'figure', missing) } : {}),
    ...(english.figures?.length ? { figures: english.figures.map((entry) => figure(entry, figures[entry.kind], `figures.${entry.kind}`, missing)) } : {}),
    publishedAt: existing?.publishedAt ?? null,
    ...(existing?.updatedAt ? { updatedAt: existing.updatedAt } : {}),
  };
  if (!meta.headerAlt) missing.push('image.alt');
  if (english.heroImage && !meta.heroAlt) missing.push('heroImage.alt');
  return entry;
}

/** The closing invitation opens /fr/contact with the English article as context, as the end of the page does. */
export const frenchBody = (body, englishSlug) => body.replace(/\]\(https:\/\/hyperdrift\.io\/fr\/contact\)/g, `](https://hyperdrift.io/fr/contact?article=${englishSlug})`);

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const drafts = process.argv.slice(2);
  if (!drafts.length) { console.error('Usage: node scripts/import-french-article.mjs <draft.fr.md>...'); process.exit(1); }
  const english = JSON.parse(readFileSync(resolve(root, 'src/data/articles.json'), 'utf8'));
  const catalogue = JSON.parse(readFileSync(cataloguePath, 'utf8'));
  for (const path of drafts) {
    const { meta, body } = readDraft(readFileSync(path, 'utf8'));
    const source = english.find((entry) => entry.slug === meta.source);
    if (!source) throw new Error(`${path}: no English article ${meta.source}`);
    if (!/^[a-z0-9][a-z0-9-]*$/.test(meta.slug ?? '')) throw new Error(`${path}: the French slug must be lowercase words joined by hyphens`);
    const index = catalogue.findIndex((entry) => entry.translationOf === source.slug);
    const missing = [];
    const entry = frenchEntry(source, meta, catalogue[index], missing);
    if (catalogue.some((other, at) => at !== index && other.slug === entry.slug)) throw new Error(`${path}: French slug ${entry.slug} is taken`);
    if (index >= 0) catalogue[index] = entry; else catalogue.push(entry);
    mkdirSync(resolve(root, 'content/articles/fr'), { recursive: true });
    writeFileSync(resolve(root, `content/articles/fr/${entry.slug}.md`), frenchBody(body, source.slug));
    console.log(`${entry.slug} ← ${source.slug}${missing.length ? `\n  still in English: ${missing.join(', ')}` : ''}`);
  }
  catalogue.sort((a, b) => a.order - b.order);
  writeFileSync(cataloguePath, `${JSON.stringify(catalogue, null, 2)}\n`);
}
