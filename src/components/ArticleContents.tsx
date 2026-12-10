'use client';

import { ArticleContents as SharedContents } from '@/lib/article-experience/components';
import { useResponsiveContents } from '@/lib/hooks/useResponsiveContents';
import type { ArticleEntry } from '@/lib/article-experience/model';
import { articleText, readingLabels, type ArticleLanguage } from '@/lib/article-language';
export function ArticleContents({ entries, lang = 'en' }: { entries: ArticleEntry[]; lang?: ArticleLanguage }) {
  const ref = useResponsiveContents();
  const t = articleText[lang];
  return <details ref={ref} open data-contents-disclosure><summary>{t.onThisPage}</summary><SharedContents entries={entries} bodyId="article-body" label={readingLabels(lang).contents}><nav aria-label={t.share}><a href="#article-share">{t.shareArticle}</a></nav></SharedContents></details>;
}
