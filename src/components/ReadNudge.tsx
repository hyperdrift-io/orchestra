'use client';

import { ShareLineButton } from '@/components/ShareLineButton';
import { trackArticle } from '@/lib/article-tracking';
import { articleText, type ArticleLanguage } from '@/lib/article-language';

type Props = { slug: string; title: string; text: string; url: string; lang?: ArticleLanguage };

/** One quiet bar: it appears once a third of the article is read and leaves when the share block is in view. */
export function ReadNudge({ slug, title, text, url, lang = 'en' }: Props) {
  const t = articleText[lang];
  function dismiss() {
    const article = document.getElementById('article');
    if (article?.dataset.read === 'engaged') article.dataset.read = 'dismissed';
    trackArticle(slug, 'article_nudge_dismissed');
  }
  return <aside data-nudge="" aria-label={t.nudge}>
    <p>{text}</p>
    <nav aria-label={t.share}>
      <ShareLineButton title={title} text={text} url={url} placement="nudge" lang={lang} />
      <button type="button" aria-label={t.hide} onClick={dismiss}>×</button>
    </nav>
  </aside>;
}
