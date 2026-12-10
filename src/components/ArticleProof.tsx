import { LinkPreview } from '@/components/LinkPreview';
import type { ArticleSummary } from '@/lib/article-catalogue';
import { articleText, readingLabels, type ArticleLanguage } from '@/lib/article-language';

export function ArticleProof({ article, lang = 'en' }: { article: ArticleSummary; lang?: ArticleLanguage }) {
  const { media, proof } = article;
  const t = articleText[lang], labels = readingLabels(lang);
  if (!media) return <aside id="article-proof" aria-label={proof.heading ?? t.supportingEvidence}>
    <nav aria-label={t.evidenceSources}>
      <LinkPreview href={proof.url} data-proof-link="" labels={labels}>{proof.label} ↗</LinkPreview>
      {proof.related && <LinkPreview href={proof.related.url} data-proof-link="" labels={labels}>{proof.related.label} ↗</LinkPreview>}
    </nav>
  </aside>;
  return <aside id={article.visualization ? 'article-recording' : 'article-proof'} aria-labelledby="proof-heading">
    <header><p>{t.builtBy} · {article.exampleStatus}</p><h2 id="proof-heading">{proof.heading ?? t.seeTheWork}</h2></header>
    <p>{proof.description}</p>
    {media.kind === 'image' && <figure><img src={media.src} alt={media.alt} loading="lazy" /><figcaption>{media.caption}</figcaption></figure>}
    {media.kind === 'video' && <figure><video controls poster={media.poster} preload="none" playsInline aria-label={media.caption}><source src={media.src} type="video/mp4" /><a href={media.src}>{t.openRecording}</a></video><figcaption>{media.caption}</figcaption></figure>}
    {media.kind === 'youtube' && <details><summary>{t.playRecording}</summary><figure><iframe src={`https://www.youtube-nocookie.com/embed/${media.id}`} title={media.caption} loading="lazy" allow="fullscreen; encrypted-media; picture-in-picture" allowFullScreen /><figcaption>{media.caption}</figcaption></figure></details>}
    {media.transcript && <details><summary>{t.readDialogue}</summary><p>{media.transcript.intro}</p><dl>{media.transcript.turns.map((turn, index) => <div key={index}><dt>{turn.speaker}</dt><dd>{turn.text}</dd></div>)}</dl></details>}
    <LinkPreview href={proof.url} data-proof-link="" labels={labels}>{proof.label} ↗</LinkPreview>
  </aside>;
}
