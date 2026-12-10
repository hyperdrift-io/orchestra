import {visibleFrenchArticles} from '@/lib/article-translations';

export type Language = 'en' | 'fr';

const frenchPaths: Record<string,string> = {
  '/traction':'/fr/traction', '/traction/how-it-works':'/fr/traction/how-it-works',
  '/traction/partnership':'/fr/traction/partnership', '/os':'/fr/os',
  '/explore':'/fr/explore', '/contact':'/fr/contact', '/privacy':'/fr/confidentialite',
};

/** Each published French article beside the English article it translates: the one source for hreflang, the sitemap and the language links. */
export const translatedArticles = ({published=false}={}) => visibleFrenchArticles().filter(article=>!published||Boolean(article.publishedAt&&Date.parse(article.publishedAt)<=Date.now())).map(article=>['/articles/'+article.translationOf,'/fr/articles/'+article.slug] as [string,string]);
const frenchPath = (path:string) => frenchPaths[path] ?? translatedArticles().find(([en])=>en===path)?.[1];

export function frenchHref(href:string) {
  const match = href.match(/^([^?#]*)(.*)$/);
  const path = match && frenchPath(match[1]);
  return path ? path + match[2] : href;
}

export function englishHref(href:string) {
  return Object.entries(frenchPaths).find(([,value])=>value===href)?.[0] ?? translatedArticles().find(([,fr])=>fr===href)?.[0];
}

/** An article link in the page's language: the French translation when one is published, otherwise the English article marked as English. */
export function articleLink(slug:string,lang:Language) {
  const href='/articles/'+slug, french=lang==='fr'?frenchHref(href):href;
  return {href:french,english:lang==='fr'&&french===href,marker:lang==='fr'&&french===href?' <span class="link-language">(en anglais)</span>':''};
}

/** Each English page with its French translation; /explore is left out because both languages declare /os as canonical. */
export const translatedPages = Object.entries(frenchPaths).filter(([en])=>en!=='/explore') as [string,string][];

/** Canonical and hreflang for a translated page: both languages name each other, and English answers any other language. */
export function languageAlternates(englishPath:string,lang:Language) {
  const fr=frenchPaths[englishPath];
  return {canonical:lang==='fr'?fr:englishPath,languages:{en:englishPath,fr,'x-default':englishPath}};
}

export const ogLocale = {en:'en_GB',fr:'fr_FR'} as const;
export const otherLocale = (lang:Language) => [ogLocale[lang==='fr'?'en':'fr']];

export const panels = {
  traction:'/traction', 'how-it-works':'/traction/how-it-works',
  partnership:'/traction/partnership', 'hd-os-example':'/os',
} as const;
export type Panel = keyof typeof panels;
