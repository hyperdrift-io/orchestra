import catalogue from '@/data/articles.json';
import type { ArticleSeriesId } from '@/lib/article-series';

export interface ArticleVisual {
  kind: 'editorial' | 'transaction' | 'streaming' | 'authority' | 'brief' | 'ui-accessibility' | 'repair' | 'operating-week' | 'effort' | 'fleet' | 'traction-peek' | 'conversation-trace' | 'conventions-reach' | 'review-timeline' | 'retrieval-bench' | 'mermaid-comparison' | 'clear-mermaid-editor';
  /** Static editorial diagram inside the existing figure and source controls. */
  image?: string;
  alt?: string;
  /** Caption provenance for recorded work; omitted visuals remain illustrative. */
  evidenceLabel?: string;
  /** Contents entry for a figure placed in the body. */
  title?: string;
  takeaway: string; description: string; sources: { label: string; url: string }[]; download?: string; reviewed?: string;
}

export interface ArticleSummary {
  slug: string;
  title: string;
  /** The search-intent title; the published headline stands in until one is recorded. */
  seoTitle?: string;
  excerpt: string;
  shareLine: string;
  order: number;
  topic: string;
  example: string;
  /** Slugs from `src/data/article-tags.json`; the vocabulary stays small so every tag page has company. */
  tags: string[];
  exampleStatus: string;
  ctaLabel: string;
  /** Preselects "Where you are" in the article's enquiry (a value from `enquiryChoices`). */
  situation?: string;
  /** One line under the end-of-article invitation and in the enquiry dialog. */
  invite?: string;
  /** Slug shown as Read next; defaults to the next article by order. */
  readNext?: string;
  steps: string[];
  proof: { description: string; url: string; label: string; heading?: string; related?: { url: string; label: string } };
  media: { kind: 'image' | 'youtube' | 'video'; src?: string; id?: string; alt?: string; caption: string; poster?: string; transcript?: { intro: string; turns: { speaker: string; text: string }[] } } | null;
  image: { src: string; alt: string; caption: string; width: number; height: number };
  headerImage?: { src: string; alt: string; width: number; height: number };
  /** Subject-specific editorial artwork used by the opening and Open Graph card. */
  heroImage?: { src: string; alt: string; width: number; height: number };
  /** Keep accepted wordless artwork unobscured; title stays in sharing metadata. */
  shareArtworkOnly?: boolean;
  visualization?: ArticleVisual;
  /** Further visuals, placed in the body where `{{visual:<kind>}}` stands on its own line. */
  figures?: ArticleVisual[];
  series?: ArticleSeriesId;
  /** The article's end: Traction's first read of the reader's app. Growth-series parts always end on it. */
  door?: 'first-read';
  seriesOrder?: number;
  /** The OSS flag: an upstream open-source contribution the article reports, with its verified upstream status. */
  oss?: { project: string; status: string };
  reviewedAt?: string;
  /** Credit beside the reading time; defaults to Yann VR, null on an unsigned draft. */
  byline?: string | null;
  publishedAt: string | null;
  updatedAt?: string;
}

export const articles = catalogue as ArticleSummary[];
export const articleBySlug = (slug: string | null | undefined) => articles.find((article) => article.slug === slug);
export const articleUrl = (slug: string) => `https://hyperdrift.io/articles/${slug}`;

export function isArticlePreview() {
  return process.env.NODE_ENV === 'development' || process.env.ARTICLE_PREVIEW === 'true';
}

/** Articles whose publication date has arrived. Drafts (no date) and scheduled pieces never qualify, preview build or not. */
export function publishedArticles(list = articles, now = Date.now()) {
  return list.filter((article) => article.publishedAt && Date.parse(article.publishedAt) <= now);
}

export function visibleArticles() {
  return isArticlePreview() ? articles : publishedArticles();
}

export function articleDateLabel(value: string) {
  return new Date(value.length === 10 ? `${value}T00:00:00Z` : value).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
}
