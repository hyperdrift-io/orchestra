import { ArticleShare as SharedShare } from '@/lib/article-experience/components';
import { articleShareView } from '@/lib/article-sharing';
import { articleText, type ArticleLanguage } from '@/lib/article-language';

type Props = { title: string; text: string; url: string; imagePath: string; slug: string; preview: boolean; lang?: ArticleLanguage };
/** App-owned editorial assets and preview context, using the shared sharing interaction. */
export function ArticleShare({ title, text, url, imagePath, slug, preview, lang = 'en' }: Props) {
  return <SharedShare id="article-share" {...articleShareView(title, text, url, imagePath, slug, lang)} placement="end_cap">
    {preview && <small>{articleText[lang].sharePreview}</small>}
  </SharedShare>;
}
