import type { Metadata } from 'next/types';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { ArticleTags } from '@/components/ArticleTags';
import { visibleArticles, isArticlePreview } from '@/lib/article-catalogue';
import { collectionJsonLd } from '@/lib/articles';
import { articleSeries } from '@/lib/article-series';
import { tagsOf } from '@/lib/article-tags';
import { websiteOpenGraph } from '@/lib/share-metadata';

const title = "Windows or Linux for your NVIDIA GPU?";
const description = "Blender, video memory, image generation and a coding assistant on one second-hand NVIDIA GeForce RTX 3090, measured on Windows 11 and Ubuntu.";
const url = `https://hyperdrift.io${articleSeries['local-ai'].href}`;

const images = [{ url: 'https://hyperdrift.io/articles/local-ai/series.png?v=2012285f61c8', width: 1200, height: 630, alt: 'A three-fan graphics card on an open test stand, lit gold from the left and mint from the right, with a blank price tag hanging from its bracket.' }];
export const metadata: Metadata = {
  title, description,
  alternates: { canonical: articleSeries['local-ai'].href },
  robots: isArticlePreview() ? { index: false, follow: false } : undefined,
  openGraph: { ...websiteOpenGraph, title, description, url, images },
  twitter: { card: 'summary_large_image', title, description, images },
};

export default function LocalAiSeries() {
  const articles = visibleArticles().filter((article) => article.series === 'local-ai').sort((a, b) => (a.seriesOrder ?? 0) - (b.seriesOrder ?? 0));
  if (!articles.length) notFound();
  return <section id="articles" data-series-hub="" aria-labelledby="articles-title">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: collectionJsonLd(title, description, url, articles) }} />
    <header><p>{articleSeries['local-ai'].name}</p>{isArticlePreview() && <small>Editorial preview · unpublished</small>}<h1 id="articles-title">{title}</h1><p data-workload-links="">We booted one second-hand NVIDIA GeForce RTX 3090 into Windows 11 and Ubuntu and gave each the same work. Blender scored 2.16% higher on Ubuntu. With Z-Image-Turbo loaded, the median of 30 images was <a href="/articles/nvidia-local-ai-windows-vs-linux#how-long-did-the-next-ten-images-take">7.55 seconds on Ubuntu</a> and 7.50 on Windows. A <a href="/articles/nvidia-local-ai-windows-vs-linux#a-coding-assistant-has-two-speeds">coding assistant</a> generated 10% fewer tokens per second on Windows with a short prompt and 42% fewer with a long one. The software that will <a href="/articles/nvidia-local-ai-windows-vs-linux#which-os-should-we-use-in-production">serve your model</a> may require one system, which settles it before any timing.</p><nav aria-label="Series shortcuts">{articles.map((article, i) => <a key={article.slug} href={`/articles/${article.slug}`}>{['Blender', 'VRAM', 'Local AI', 'RTX 3090'][i]}</a>)}</nav></header>
    <ol>{articles.map((article) => <li key={article.slug} data-with-artwork={article.heroImage ? '' : undefined}>{article.heroImage && <Image priority={article.seriesOrder === 1} data-index-artwork="" {...article.heroImage} alt={article.heroImage.alt} sizes="(max-width: 700px) calc(100vw - 3rem), (max-width: 1000px) 25vw, 270px" />}<div><p>{article.topic === 'Benchmarks' ? 'Results' : 'Part ' + article.seriesOrder} · {article.topic}</p><h2><a href={`/articles/${article.slug}`}>{article.title}</a></h2><p>{article.excerpt}</p><ArticleTags tags={tagsOf(article)} /></div><a href={`/articles/${article.slug}`} aria-label={`Read ${article.title}`}>Read →</a></li>)}</ol>
    <footer><a href="/articles">← All articles</a></footer>
  </section>;
}
