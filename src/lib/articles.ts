import { createAnchorIds, headingId, plainText as anchorText, type AnchorOverrides } from './article-experience/model';
import anchorRegistry from '@/data/article-anchors.json';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { cache } from 'react';
import { articleUrl, visibleArticles, type ArticleSummary } from './article-catalogue';
import { plainText, type SearchEntry } from './article-search';
import { tagsOf } from './article-tags';
import { articleShareImage } from './share-metadata';
import { articleText, type ArticleLanguage } from './article-language';
import { frenchArticleUrl, visibleFrenchArticles, type FrenchArticle } from './article-translations';
import { interfaceFigure } from './ui-accessibility-figures';

export type ArticleBlock = { kind: 'heading' | 'paragraph' | 'quote'; text: string; id?: string } |
  { kind: 'image'; src: string; alt: string } | { kind: 'visual'; visual: string };

/** `{{visual:<kind>}}` on its own line places a catalogue figure in the body. */
const visualMarker = /^\{\{visual:([a-z-]+)\}\}$/;
export const figureId = (kind: string) => `article-visual-${kind}`;

/** Our editorial source uses only headings, paragraphs, quotations and images. No raw HTML is executed. */
function parseBody(source: string, overrides: AnchorOverrides, lang: ArticleLanguage = 'en'): ArticleBlock[] {
  const idFor = createAnchorIds(overrides);
  // French headings keep their letters without accents; English IDs stay as published.
  const fallbackId = (title: string) => lang === 'fr' ? headingId(title) : title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  return source.trim().split(/\n\s*\n/).map((text) => {
    const marker = text.trim().match(visualMarker);
    if (marker) return { kind: 'visual', visual: marker[1] };
    const image = text.match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
    if (image) return { kind: 'image', src: image[2], alt: image[1] };
    if (text.startsWith('## ')) {
      const title = text.slice(3);
      return { kind: 'heading', text: title, id: idFor(title, 'heading', overrides[anchorText(title)] || fallbackId(title)) };
    }
    if (text.startsWith('> ')) return { kind: 'quote', text: text.slice(2) };
    return { kind: 'paragraph', text: text.replace(/\n/g, ' '), id: idFor(text, 'paragraph') };
  });
}

export const getArticle = cache((slug: string) => {
  const summary = visibleArticles().find((article) => article.slug === slug);
  if (!summary) return null;
  // Only catalogue slugs reach the filesystem.
  const source = readFileSync(join(process.cwd(), 'content', 'articles', `${summary.slug}.md`), 'utf8');
  const blocks = parseBody(source, (anchorRegistry as Record<string, AnchorOverrides>)[slug] || {});
  return { ...summary, blocks, minutes: Math.max(1, Math.ceil(source.split(/\s+/).length / 220)) };
});

/** A French article at /fr/articles/<slug>, read from content/articles/fr/. */
export const getFrenchArticle = cache((slug: string) => {
  const summary = visibleFrenchArticles().find((article) => article.slug === slug);
  if (!summary) return null;
  const source = readFileSync(join(process.cwd(), 'content', 'articles', 'fr', `${summary.slug}.md`), 'utf8');
  const blocks = parseBody(source, (anchorRegistry as Record<string, AnchorOverrides>)[slug] || {}, 'fr');
  return { ...summary, blocks, minutes: Math.max(1, Math.ceil(source.split(/\s+/).length / 220)) } as FrenchArticle & { blocks: ArticleBlock[]; minutes: number };
});

/** The finder's index: every visible article as plain prose, read at build time, so a new article is searchable on the next deploy with no extra step. */
export const articleSearchEntries = cache((): SearchEntry[] => visibleArticles().map((article) => {
  const source = readFileSync(join(process.cwd(), 'content', 'articles', `${article.slug}.md`), 'utf8');
  const { slug, title, excerpt, topic, example, exampleStatus, oss, heroImage } = article;
  return { slug, title, excerpt, topic, example, exampleStatus, oss, heroImage, tags: tagsOf(article), text: plainText([article.seoTitle ?? '', article.shareLine, source.replace(/^\{\{visual:[a-z-]+\}\}$/gm, '')].join('\n')) };
}));

export function collectionJsonLd(name: string, description: string, url: string, list: ArticleSummary[]) {
  return JSON.stringify({
    '@context': 'https://schema.org', '@type': 'CollectionPage', name, description, url,
    isPartOf: { '@type': 'WebSite', name: 'Hyperdrift', url: 'https://hyperdrift.io' },
    mainEntity: { '@type': 'ItemList', itemListElement: list.map((article, index) => ({ '@type': 'ListItem', position: index + 1, name: article.title, url: articleUrl(article.slug) })) },
  }).replace(/</g, '\\u003c');
}

export function articleSections(article: NonNullable<ReturnType<typeof getArticle>>, lang: ArticleLanguage = 'en') {
  const t = articleText[lang];
  const visual = { id: 'article-proof', title: (article.series && interfaceFigure(article.slug)?.title) || article.proof.heading || t.workingExample };
  const explicitVisual = article.blocks.some((block) => block.kind === 'visual' && block.visual === 'primary');
  const visualIndex = explicitVisual ? -1 : article.blocks.findIndex((block) => block.kind === 'quote');
  const body = article.blocks.flatMap((block, index) => {
    if (block.kind === 'heading' && block.id) return [{ id: block.id, title: block.text }];
    if (block.kind === 'visual') {
      if (block.visual === 'primary') return article.visualization ? [visual] : [];
      const figure = article.figures?.find((entry) => entry.kind === block.visual);
      return figure ? [{ id: figureId(figure.kind), title: figure.title ?? figure.takeaway }] : [];
    }
    return article.visualization && index === visualIndex ? [visual] : [];
  });
  return [{ id: 'article-body', title: t.overview }, ...body, ...(!article.visualization ? [visual] : []), ...(article.visualization && article.media ? [{ id: 'article-recording', title: t.recording }] : [])];
}

export function articleJsonLd(article: NonNullable<ReturnType<typeof getArticle>>) {
  const url = `https://hyperdrift.io/articles/${article.slug}`;
  return JSON.stringify({
    '@context': 'https://schema.org', '@graph': [
      {
        '@type': 'Article', headline: article.title,
        description: article.excerpt, author: { '@type': 'Person', name: 'Yann VR', url: 'https://hyperdrift.io' },
        publisher: { '@type': 'Organization', name: 'Hyperdrift', url: 'https://hyperdrift.io' },
        mainEntityOfPage: url,
        keywords: tagsOf(article).map((tag) => tag.label).join(', '),
        image: articleShareImage(article).url,
        ...(article.publishedAt ? { datePublished: article.publishedAt } : {}),
        ...(article.updatedAt ? { dateModified: article.updatedAt } : {}),
        isPartOf: { '@type': 'CreativeWorkSeries', name: article.series ? 'The future of UI and accessibility' : 'The AI-native organisation', ...(article.series ? { url: 'https://hyperdrift.io/articles/ui-accessibility' } : {}) },
      },
      {
        '@type': 'BreadcrumbList', itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Articles', item: 'https://hyperdrift.io/articles' },
          { '@type': 'ListItem', position: 2, name: article.title, item: url },
        ],
      },
    ],
  }).replace(/</g, '\\u003c');
}

/** A French article's JSON-LD: its language and the English article it translates. No series or tag claims. */
export function frenchArticleJsonLd(article: NonNullable<ReturnType<typeof getFrenchArticle>>) {
  const url = frenchArticleUrl(article.slug);
  return JSON.stringify({
    '@context': 'https://schema.org', '@graph': [
      {
        '@type': 'Article', headline: article.title, description: article.excerpt, inLanguage: 'fr-FR',
        author: { '@type': 'Person', name: 'Yann VR', url: 'https://hyperdrift.io' },
        publisher: { '@type': 'Organization', name: 'Hyperdrift', url: 'https://hyperdrift.io' },
        mainEntityOfPage: url, image: articleShareImage(article, 'fr').url,
        translationOfWork: { '@id': `https://hyperdrift.io/articles/${article.translationOf}` },
        ...(article.publishedAt ? { datePublished: article.publishedAt } : {}),
        ...(article.updatedAt ? { dateModified: article.updatedAt } : {}),
      },
      {
        '@type': 'BreadcrumbList', itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Traction', item: 'https://hyperdrift.io/fr/traction' },
          { '@type': 'ListItem', position: 2, name: article.title, item: url },
        ],
      },
    ],
  }).replace(/</g, '\\u003c');
}
