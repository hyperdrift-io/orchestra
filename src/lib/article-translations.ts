import catalogue from '@/data/articles.fr.json';
import { isArticlePreview, visibleArticles, type ArticleSummary } from './article-catalogue';

/** A French article: its own slug, text and figure captions, beside the English article it translates. */
export interface FrenchArticle extends ArticleSummary { translationOf: string }

export const frenchArticles = catalogue as unknown as FrenchArticle[];
export const frenchArticleUrl = (slug: string) => `https://hyperdrift.io/fr/articles/${slug}`;

/** French articles served at /fr/articles/<slug>: published (or in preview) and paired with a visible English original. */
export function visibleFrenchArticles(now = Date.now()) {
  const english = new Set(visibleArticles().map((article) => article.slug));
  return frenchArticles.filter((article) => english.has(article.translationOf)
    && (isArticlePreview() || Boolean(article.publishedAt && Date.parse(article.publishedAt) <= now)));
}

export const frenchTranslationOf = (englishSlug: string | undefined) =>
  englishSlug ? visibleFrenchArticles().find((article) => article.translationOf === englishSlug) : undefined;
