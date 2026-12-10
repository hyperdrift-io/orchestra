import { ArticleExperienceTracker } from '@/components/ArticleExperienceTracker';
import '@/lib/article-experience/behaviour.css';
import { meshFallbackSvg } from '@/lib/mesh-fallback';
import { MeshArtwork } from '@/components/MeshArtwork';
import { articleJsonLd, articleSections, figureId, frenchArticleJsonLd, type getArticle, type getFrenchArticle } from '@/lib/articles';
import { visibleArticles, publishedArticles, articleUrl } from '@/lib/article-catalogue';
import { frenchArticleUrl, frenchTranslationOf } from '@/lib/article-translations';
import { articleDateLabel, articleText, frenchCollectionHref } from '@/lib/article-language';
import { ArticleContents } from '@/components/ArticleContents';
import { ArticleBody } from '@/components/ArticleBody';
import { ArticleVisualization } from '@/components/ArticleVisualization';
import { interfaceFigureSvg } from '@/lib/ui-accessibility-figure-svg';
import { ArticleProof } from '@/components/ArticleProof';
import { EnquiryDialog } from '@/components/EnquiryDialog';
import { ArticleTracker } from '@/components/ArticleTracker';
import { ArticleShare } from '@/components/ArticleShare';
import { ArticleTags } from '@/components/ArticleTags';
import { ReadNudge } from '@/components/ReadNudge';
import { articleShareImage } from '@/lib/share-metadata';
import { tagsOf } from '@/lib/article-tags';
import { OssFlag } from '@/components/OssFlag';
import { isTractionArticle } from '@/lib/traction-brand';

type English = NonNullable<ReturnType<typeof getArticle>>;
type French = NonNullable<ReturnType<typeof getFrenchArticle>>;

/**
 * One article page for both languages. English renders exactly as published at /articles/<slug>.
 * French, at /fr/articles/<slug>: its own words, analytics under the English slug, no tag pages,
 * and an invitation that opens /fr/contact with the English article as context.
 */
export function ArticleView(props: { lang: 'en'; article: English } | { lang: 'fr'; article: French }) {
  const { article, lang } = props;
  const fr = props.lang === 'fr' ? props.article : null;
  const t = articleText[lang];
  const slug = fr ? fr.translationOf : article.slug;
  const url = fr ? frenchArticleUrl(fr.slug) : articleUrl(article.slug);
  const image = new URL(articleShareImage(article, lang).url);
  const headerImage = article.headerImage ?? article.image;
  const sections = articleSections(article, lang);
  const englishNext = (next?: { slug: string; title: string }) => next && { href: `/articles/${next.slug}`, title: next.title };
  const readNext = fr
    ? (() => { const next = frenchTranslationOf(visibleArticles().find((entry) => entry.slug === fr.translationOf)?.readNext); return next && { href: `/fr/articles/${next.slug}`, title: next.title }; })()
    : englishNext((article.readNext && visibleArticles().find((entry) => entry.slug === article.readNext)) || visibleArticles().find((entry) => entry.order === article.order + 1));
  const collection = fr ? frenchCollectionHref : article.series ? '/articles/ui-accessibility' : '/articles';
  const published = fr ? Boolean(fr.publishedAt && Date.parse(fr.publishedAt) <= Date.now()) : publishedArticles().some(entry => entry.slug === article.slug);
  return <article id="article">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: fr ? frenchArticleJsonLd(fr) : articleJsonLd(article) }} />
    <ArticleTracker slug={slug} />
    <ArticleExperienceTracker slug={slug} />
    <header>
      <nav aria-label="Breadcrumb"><a href={collection}>{article.series ? t.series : t.collection}</a></nav>
      {!article.publishedAt && <small>{t.unpublished}</small>}
      <p>{article.oss && <OssFlag oss={article.oss} />}{article.topic} / {article.example}</p>
      {isTractionArticle(slug) && <a data-article-brand="" href={fr ? '/fr/traction' : '/traction'} aria-label={t.exploreTraction}><img src="/brand/traction/lockup-dark.svg" alt="Traction" width="236" height="40" /></a>}
      <div data-article-heading="" data-has-hero={article.heroImage ? 'true' : undefined}><h1>{article.title}</h1>
        {!article.heroImage && <div data-article-orb=""><MeshArtwork key={article.slug} kind="article" fallbackSvg={meshFallbackSvg('article', slug)} slug={slug} fallback={headerImage.src} layout="title" animated /></div>}
      </div>
      <p>{article.excerpt}</p>
      <div data-article-meta=""><span>{article.byline !== null && <>{t.by} {article.byline ?? 'Yann VR'} · </>}{article.minutes} {t.minRead}{article.publishedAt && <> · {t.published} <time dateTime={article.publishedAt}>{articleDateLabel(article.publishedAt, lang)}</time></>}{article.updatedAt && article.updatedAt !== article.publishedAt && <> · {t.updated} <time dateTime={article.updatedAt}>{articleDateLabel(article.updatedAt, lang)}</time></>}</span><a href="#article-share">{t.shareArticle}</a></div>
      {article.heroImage && <figure data-article-hero=""><img src={article.heroImage.src} alt={article.heroImage.alt} width={article.heroImage.width} height={article.heroImage.height} fetchPriority="high" /></figure>}
      {!fr && <ArticleTags tags={tagsOf(article)} />}
      {article.reviewedAt && <small data-reviewed="">Evidence reviewed {articleDateLabel(article.reviewedAt)} · <a href="/articles/ui-accessibility#method">Method and maintenance</a></small>}
    </header>
    <div data-article-layout="">
      <ArticleContents entries={sections} lang={lang} />
      <div data-article-reading="">
        <ArticleBody lang={lang} blocks={article.blocks} share={{ title: article.title, text: article.shareLine, url }} visualization={<ArticleVisualization lang={lang} article={article} figureSvg={article.visualization?.kind === 'ui-accessibility' ? interfaceFigureSvg(article.slug) : undefined} />} figures={Object.fromEntries((article.figures ?? []).map((figure) => [figure.kind, <ArticleVisualization key={figure.kind} lang={lang} article={article} visual={figure} id={figureId(figure.kind)} />]))} />
        <section data-article-endcap="" aria-label={t.whatNext}>
          <div data-invite=""><a href={fr ? `/fr/contact?article=${fr.translationOf}` : '#enquire'} data-enquiry="" data-invite-cta="">{article.ctaLabel} →</a>{article.invite && <p>{article.invite}</p>}</div>
          {readNext && <a data-read-next="" href={readNext.href}><span>{t.readNext}</span><strong>{readNext.title} →</strong></a>}
        </section>
        <div id="article-diagram"><ArticleShare lang={lang} title={article.title} text={article.shareLine} url={url} imagePath={`${image.pathname}${image.search}`} slug={article.slug} preview={!published} /></div>
        {(!article.visualization || article.media) && <ArticleProof article={article} lang={lang} />}
      </div>
    </div>
    {!fr && <EnquiryDialog paused={process.env.MIGRATION_PREVIEW === 'true'} articleSlug={article.slug} situation={article.situation} />}
    <ReadNudge lang={lang} slug={slug} title={article.title} text={article.shareLine} url={url} />
    <footer><a href={collection}>{fr ? t.allArticles : article.series ? t.completeSeries : t.allArticles}</a></footer>
  </article>;
}
