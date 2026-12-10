import {visibleArticles} from '@/lib/article-catalogue';
import {frenchTranslationOf} from '@/lib/article-translations';
import {articleLink,type Language} from './routes';

/**
 * Traction's reading list on /traction and /fr/traction, in this order: every article related to Traction.
 * A slug shows once its article is published; on the French page a published translation takes its place.
 * Parts four and five and the first growth article are drafts on main; they appear when they publish.
 * Adding an article is one line here; adding its translation is data in src/data/articles.fr.json.
 */
export const tractionReading = [
  'give-motivated-founders-a-fair-chance',
  'alignment-before-rules',
  'too-much-eval-is-evil',
  'traces-before-summaries',
  'measure-the-file-before-you-cut-it',
  'growth-stack-single-point-of-failure',
  'agent-driven-ui-intelligence-and-action',
  'evidence-that-starts-work',
  'app-operations-after-launch',
  'production-led-security-maintenance',
];

export type ReadingItem = {href:string;title:string;excerpt?:string;english:boolean;marker:string};

export function tractionReadingList(lang:Language):ReadingItem[] {
  const visible=visibleArticles();
  return tractionReading.flatMap(slug=>{
    const english=visible.find(article=>article.slug===slug);
    if(!english) return [];
    const link=articleLink(slug,lang), french=lang==='fr'?frenchTranslationOf(slug):undefined;
    const article=french??english;
    // An English article on the French page keeps its English title, marked, without an English summary.
    return [{...link,title:article.title,excerpt:link.english?undefined:article.excerpt}];
  });
}
