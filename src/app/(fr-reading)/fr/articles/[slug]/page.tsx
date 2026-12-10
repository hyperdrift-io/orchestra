import type { Metadata } from 'next/types';
import { notFound } from 'next/navigation';
import { getFrenchArticle } from '@/lib/articles';
import { articleUrl } from '@/lib/article-catalogue';
import { frenchArticleUrl, visibleFrenchArticles } from '@/lib/article-translations';
import { ArticleView } from '@/components/ArticleView';
import { articleShareImage, tractionIcons } from '@/lib/share-metadata';
import { isTractionArticle } from '@/lib/traction-brand';

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => visibleFrenchArticles().map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const article = getFrenchArticle((await params).slug);
  if (!article) return {};
  const image = articleShareImage(article, 'fr');
  const url = frenchArticleUrl(article.slug), english = articleUrl(article.translationOf);
  return {
    ...(isTractionArticle(article.translationOf) ? { icons: tractionIcons } : {}),
    title: article.seoTitle ?? article.title, description: article.excerpt,
    alternates: { canonical: url, languages: { en: english, fr: url, 'x-default': english } },
    robots: article.publishedAt && Date.parse(article.publishedAt) <= Date.now() ? undefined : { index: false, follow: false },
    openGraph: { title: article.title, description: article.excerpt, type: 'article', url, siteName: 'Hyperdrift', locale: 'fr_FR', alternateLocale: ['en_GB'], authors: ['Yann VR'], ...(article.publishedAt ? { publishedTime: article.publishedAt } : {}), ...(article.updatedAt ? { modifiedTime: article.updatedAt } : {}), images: [image] },
    twitter: { card: 'summary_large_image', title: article.title, description: article.excerpt, images: [image] },
  };
}

export default async function FrenchArticlePage({ params }: Props) {
  const article = getFrenchArticle((await params).slug);
  if (!article) notFound();
  return <ArticleView lang="fr" article={article} />;
}
