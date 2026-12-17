import {indexableTags,tagUrl} from '@/lib/article-tags';
import {publishedArticles} from '@/lib/article-catalogue';
import type {MetadataRoute} from 'next';
import {translatedPages} from '@/site/traction/routes';
export const revalidate=60;
const origin='https://hyperdrift.io';
// Each translated page names both languages, English answering any other, as the pages' own hreflang does.
const languages=new Map(translatedPages.flatMap(([en,fr])=>{
  const alternates={alternates:{languages:{en:origin+en,fr:origin+fr,'x-default':origin+en}}};
  return [[en,alternates],[fr,alternates]];
}));
// A page's date moves when its content changes; the rest keep the 17 November apex launch.
const changed:Record<string,string>={'/traction/partnership':'2026-12-09',
 '/':'2026-12-13','/traction':'2026-12-13','/fr/traction':'2026-12-13',
 '/traction/how-it-works':'2026-12-13','/fr/traction/how-it-works':'2026-12-13'};
export default function sitemap():MetadataRoute.Sitemap{return [
 ...['/','/articles','/about','/work','/workflows','/os','/traction','/traction/how-it-works','/traction/partnership','/how-it-works?view=business','/contact','/privacy','/articles/ui-accessibility','/articles/traction-from-zero'].map(path=>({url:origin+path,lastModified:new Date(changed[path]??'2026-11-17'),...languages.get(path)})),
 // The French pages went live with their reviewed copy on 9 December 2026.
 ...translatedPages.map(([,fr])=>({url:origin+fr,lastModified:new Date(changed[fr]??'2026-12-09'),...languages.get(fr)})),
 ...indexableTags().map(tag=>({url:tagUrl(tag.slug)})),
 ...(publishedArticles().some(article=>article.series==='local-ai')?[{url:origin+'/articles/local-ai',lastModified:new Date('2026-12-17')}]:[]),
 // A series hub joins the sitemap with its first published part.
 ...(publishedArticles().some(article=>article.series==='grow-your-app')?[{url:origin+'/articles/grow-your-app'}]:[]),
 ...publishedArticles().map(article=>({url:origin+'/articles/'+article.slug,lastModified:new Date(article.updatedAt||article.publishedAt!)})),
]}
