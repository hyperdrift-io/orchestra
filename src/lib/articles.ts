import { createAnchorIds, plainText as anchorText, type AnchorOverrides } from './article-experience/model';
import anchorRegistry from '@/data/article-anchors.json';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { cache } from 'react';
import { articleUrl, visibleArticles, type ArticleSummary } from './article-catalogue';
import { plainText, type SearchEntry } from './article-search';
import { tagsOf } from './article-tags';
import { articleShareImage } from './share-metadata';
import { interfaceFigure } from './ui-accessibility-figures';
import { articleSeries } from './article-series';

type Fold = { kind: 'fold'; summary: string; id: string; paragraphs: { text: string; id: string }[] };
export type ArticleBlock = Fold | { kind: 'heading' | 'paragraph' | 'quote'; text: string; id?: string } |
  { kind: 'image'; src: string; alt: string } | { kind: 'visual'; visual: string };

/** `{{visual:<kind>}}` on its own line places a catalogue figure in the body. */
const visualMarker = /^\{\{visual:([a-z-]+)\}\}$/;
export const figureId = (kind: string) => `article-visual-${kind}`;

/** Our editorial source uses only headings, paragraphs, quotations and images. No raw HTML is executed. */
function parseBody(source: string, overrides: AnchorOverrides): ArticleBlock[] {
  const idFor = createAnchorIds(overrides);
  const blocks: ArticleBlock[] = [];
  let fold: Fold | undefined;
  for (const text of source.trim().split(/\n\s*\n/)) {
    const start = text.match(/^<details><summary>([^<>]+)<\/summary>$/);
    if (start && !fold) {
      fold = { kind: 'fold', summary: start[1], id: idFor(start[1], 'heading'), paragraphs: [] };
    } else if (fold && text === '</details>') {
      blocks.push(fold);
      fold = undefined;
    } else if (fold) {
      if (start || text.startsWith('## ') || visualMarker.test(text)) throw Error('Expected only paragraphs inside a technical note.');
      fold.paragraphs.push({ text, id: idFor(text, 'paragraph') });
    } else {
      blocks.push(parseBlock(text));
    }
  }
  if (fold) throw Error('Unclosed technical note');
  return blocks;

  function parseBlock(text: string): ArticleBlock {
    const marker = text.trim().match(visualMarker);
    if (marker) return { kind: 'visual', visual: marker[1] };
    const image = text.match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
    if (image) return { kind: 'image', src: image[2], alt: image[1] };
    if (text.startsWith('## ')) {
      const title = text.slice(3);
      return { kind: 'heading', text: title, id: idFor(title, 'heading', overrides[anchorText(title)] || title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')) };
    }
    if (text.startsWith('> ')) return { kind: 'quote', text: text.slice(2) };
    return { kind: 'paragraph', text: text.replace(/\n/g, ' '), id: idFor(text, 'paragraph') };
  }
}

export const getArticle = cache((slug: string) => {
  const summary = visibleArticles().find((article) => article.slug === slug);
  if (!summary) return null;
  // Only catalogue slugs reach the filesystem.
  const source = readFileSync(join(process.cwd(), 'content', 'articles', `${summary.slug}.md`), 'utf8');
  const blocks = parseBody(source, (anchorRegistry as Record<string, AnchorOverrides>)[slug] || {});
  return { ...summary, blocks, minutes: Math.max(1, Math.ceil(source.split(/\s+/).length / 220)) };
});

/** The finder's index: every visible article as plain prose, read at build time, so a new article is searchable on the next deploy with no extra step. */
export const articleSearchEntries = cache((): SearchEntry[] => visibleArticles().map((article) => {
  const source = readFileSync(join(process.cwd(), 'content', 'articles', `${article.slug}.md`), 'utf8');
  const { slug, title, excerpt, topic, example, exampleStatus, oss, heroImage } = article;
  return { slug, title, excerpt, topic, example, exampleStatus, oss, heroImage, tags: tagsOf(article), text: plainText([article.seoTitle ?? '', article.shareLine, source.replace(/<\/?(?:details|summary)>/g, '').replace(/^\{\{visual:[a-z-]+\}\}$/gm, '')].join('\n')) };
}));

export function collectionJsonLd(name: string, description: string, url: string, list: ArticleSummary[]) {
  return JSON.stringify({
    '@context': 'https://schema.org', '@type': 'CollectionPage', name, description, url,
    isPartOf: { '@type': 'WebSite', name: 'Hyperdrift', url: 'https://hyperdrift.io' },
    mainEntity: { '@type': 'ItemList', itemListElement: list.map((article, index) => ({ '@type': 'ListItem', position: index + 1, name: article.title, url: articleUrl(article.slug) })) },
  }).replace(/</g, '\\u003c');
}

export function articleSections(article: NonNullable<ReturnType<typeof getArticle>>) {
  const visual = { id: 'article-proof', title: (article.series === 'ui-accessibility' && interfaceFigure(article.slug)?.title) || article.proof.heading || 'See the working example' };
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
  return [{ id: 'article-body', title: 'Overview' }, ...body, ...(!article.visualization ? [visual] : []), ...(article.visualization && article.media ? [{ id: 'article-recording', title: 'Recorded demonstration' }] : [])];
}

export function articleJsonLd(article: NonNullable<ReturnType<typeof getArticle>>) {
  const url = `https://hyperdrift.io/articles/${article.slug}`;
  return JSON.stringify({
    '@context': 'https://schema.org', '@graph': [
      {
        '@type': 'Article', headline: article.title,
        description: article.excerpt,
        // An unsigned article speaks for the team, so the organisation is its author.
        author: article.byline === null ? { '@type': 'Organization', name: 'Hyperdrift', url: 'https://hyperdrift.io' } : { '@type': 'Person', name: article.byline ?? 'Yann VR', url: 'https://hyperdrift.io' },
        publisher: { '@type': 'Organization', name: 'Hyperdrift', url: 'https://hyperdrift.io' },
        mainEntityOfPage: url,
        keywords: tagsOf(article).map((tag) => tag.label).join(', '),
        image: articleShareImage(article).url,
        ...(article.publishedAt ? { datePublished: article.publishedAt } : {}),
        ...(article.updatedAt ? { dateModified: article.updatedAt } : {}),
        isPartOf: article.series
          ? { '@type': 'CreativeWorkSeries', name: articleSeries[article.series].name, url: `https://hyperdrift.io${articleSeries[article.series].href}` }
          : { '@type': 'CreativeWorkSeries', name: 'The AI-native organisation' },
      },
      {
        '@type': 'BreadcrumbList', itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Articles', item: 'https://hyperdrift.io/articles' },
          ...(article.series ? [{ '@type': 'ListItem', position: 2, name: articleSeries[article.series].name, item: `https://hyperdrift.io${articleSeries[article.series].href}` }] : []),
          { '@type': 'ListItem', position: article.series ? 3 : 2, name: article.title, item: url },
        ],
      },
    ],
  }).replace(/</g, '\\u003c');
}
