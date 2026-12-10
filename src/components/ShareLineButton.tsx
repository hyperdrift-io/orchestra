'use client';
import { ArticleShare } from '@/lib/article-experience/components';
import { articleShareView } from '@/lib/article-sharing';
import type { ArticleLanguage } from '@/lib/article-language';

type Props = { title: string; text: string; url: string; placement?: string; lang?: ArticleLanguage };
export function ShareLineButton({ title, text, url, placement = 'share_line', lang = 'en' }: Props) {
  return <ArticleShare {...articleShareView(title, text, url, undefined, undefined, lang)} placement={placement} />;
}
