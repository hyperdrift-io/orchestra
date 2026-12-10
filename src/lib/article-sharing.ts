import { articleText, shareLabels, type ArticleLanguage } from './article-language';

export function articleShareView(title: string, text: string, canonical: string, imagePath?: string, slug?: string, lang: ArticleLanguage = 'en') {
  return { title, text, canonical, labels: shareLabels[lang], actions: [
    { id: 'linkedin', label: 'LinkedIn', href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(canonical)}` },
    ...(imagePath && slug ? [{ id: 'card', label: articleText[lang].shareCard, href: imagePath, download: `${slug}.png` }] : []),
  ] };
}
