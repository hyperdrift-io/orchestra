import type { Metadata } from 'next/types';
import { notFound } from 'next/navigation';
import { getArticle } from '@/lib/articles';
import { visibleArticles, articleUrl } from '@/lib/article-catalogue';
import { frenchArticleUrl, frenchTranslationOf } from '@/lib/article-translations';
import { ArticleView } from '@/components/ArticleView';
import { articleShareImage, tractionIcons } from '@/lib/share-metadata';
import { isTractionArticle } from '@/lib/traction-brand';

type Props = { params: Promise<{ slug: string }> };
export const generateStaticParams = () => visibleArticles().map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const article = getArticle((await params).slug);
  if (!article) return {};
  const image = articleShareImage(article);
  // A published French translation adds only hreflang links: the article, its share data and JSON-LD stay as published.
  const french = frenchTranslationOf(article.slug);
  const languages = french && { languages: { en: articleUrl(article.slug), fr: frenchArticleUrl(french.slug), 'x-default': articleUrl(article.slug) } };
  return {
    ...(isTractionArticle(article.slug) ? { icons: tractionIcons } : {}),
    title: article.seoTitle ?? article.title, description: article.excerpt, alternates: { canonical: articleUrl(article.slug), ...languages },
    robots: article.publishedAt && Date.parse(article.publishedAt) <= Date.now() ? undefined : { index: false, follow: false },
    openGraph: { title: article.title, description: article.excerpt, type: 'article', url: articleUrl(article.slug), siteName: 'Hyperdrift', locale: 'en_GB', authors: ['Yann VR'], ...(article.publishedAt ? { publishedTime: article.publishedAt } : {}), ...(article.updatedAt ? { modifiedTime: article.updatedAt } : {}), images: [image] },
    twitter: { card: 'summary_large_image', title: article.title, description: article.excerpt, images: [image] },
  };
}

export default async function ArticlePage({ params }: Props) {
  const article = getArticle((await params).slug);
  if (!article) notFound();
  return <ArticleView lang="en" article={article} />;
}
