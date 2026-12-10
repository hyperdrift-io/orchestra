import { ArticlePermalink } from '@/lib/article-experience/components';
import { readingLabels, type ArticleLanguage } from '@/lib/article-language';
import { Fragment, type ReactNode } from 'react';
import type { ArticleBlock } from '@/lib/articles';
import { ShareLineButton } from '@/components/ShareLineButton';
import { ArticleSourceLink } from '@/lib/article-experience/components';
import { articleSourceNote, citationStaysText } from '@/lib/article-source-notes';

type Share = { title: string; text: string; url: string };
// The closing enquiry line: `/?article=` in English, `/fr/contact?article=` in French.
const enquiryLink = /^https:\/\/(?:orchestra\.)?hyperdrift\.io\/(?:fr\/contact)?\?article=/;
const plain = (text: string) => text.replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, ' ').trim();

/** A small, escaped renderer for this series' controlled Markdown subset. */
function Inline({ text, sourceNotes = true, lang = 'en' }: { text: string; sourceNotes?: boolean; lang?: ArticleLanguage }): ReactNode {
  const articleLabels = readingLabels(lang);
  const parts = text.split(/(\[[^\]]+\]\([^)]+\)|\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g);
  return parts.map((part, index) => {
    const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (link) {
      const href = link[2];
      if (enquiryLink.test(href)) return <Fragment key={index}>{link[1]}</Fragment>;
      if (!/^(https:\/\/|\/(?!\/)|#)/.test(href)) return <Fragment key={index}>{link[1]}</Fragment>;
      if (sourceNotes && citationStaysText(href)) return <span key={index} data-citation-text="">{link[1]}</span>;
      const note = sourceNotes ? articleSourceNote(href.split('#')[0]) : undefined;
      return <ArticleSourceLink key={index} href={href} note={note} body={note?.content && note.content.split('\n\n').map((paragraph, at) => <p key={at}>{paragraph}</p>)} labels={articleLabels} intent={sourceNotes ? 'preview' : 'navigate'}>{link[1]}</ArticleSourceLink>;
    }
    if (part.startsWith('**')) return <strong key={index}>{part.slice(2, -2)}</strong>;
    if (part.startsWith('*')) return <em key={index}>{part.slice(1, -1)}</em>;
    if (part.startsWith('`')) return <code key={index}>{part.slice(1, -1)}</code>;
    return <Fragment key={index}>{part}</Fragment>;
  });
}

export function ArticleBody({ blocks, share, visualization, figures, sourceNotes = true, lang = 'en' }: { blocks: ArticleBlock[]; share?: Share; visualization?: ReactNode; figures?: Record<string, ReactNode>; sourceNotes?: boolean; lang?: ArticleLanguage }) {
  const articleLabels = readingLabels(lang);
  const explicitVisual = blocks.some((block) => block.kind === 'visual' && block.visual === 'primary');
  const insertAt = explicitVisual ? -1 : blocks.findIndex((block) => block.kind === 'quote');
  return <div id="article-body" data-article-body="">{blocks.map((block, index) => {
    if (block.kind === 'heading') return <h2 key={index} id={block.id} tabIndex={-1}>{block.text}{share && block.id && <ArticlePermalink canonical={share.url} anchor={block.id} label={articleLabels.sectionLink} labels={articleLabels} />}</h2>;
    if (block.kind === 'quote') {
      const quote = <blockquote><p><Inline text={block.text} lang={lang} /></p></blockquote>;
      // The share line keeps its own action; the explanatory visual follows the opening quote.
      const content = share && plain(block.text) === plain(share.text)
        ? <figure>{quote}<figcaption><ShareLineButton {...share} lang={lang} /></figcaption></figure>
        : quote;
      return <Fragment key={index}>{content}{index === insertAt && visualization}</Fragment>;
    }
    // The closing enquiry line is carried by the invitation after the article, which opens the same dialog.
    const standaloneLink = block.kind === 'paragraph' && block.text.trim().match(/^\[[^\]]+\]\(([^)]+)\)$/);
    if (standaloneLink && enquiryLink.test(standaloneLink[1])) return block.id ? <span key={index} id={block.id} tabIndex={-1} /> : null;
    if (block.kind === 'visual') return <Fragment key={index}>{block.visual === 'primary' ? visualization : figures?.[block.visual]}</Fragment>;
    if (block.kind === 'image') return <figure key={index}><img src={block.src} alt={block.alt} loading="lazy" /></figure>;
    return <p key={index} id={block.id} tabIndex={-1}><Inline text={block.text} sourceNotes={sourceNotes} lang={lang} />{share && block.id && <ArticlePermalink canonical={share.url} anchor={block.id} label={articleLabels.paragraphLink} labels={articleLabels} />}</p>;
  })}<span id="article-end" aria-hidden="true" /></div>;
}
