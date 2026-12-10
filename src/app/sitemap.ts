import {indexableTags,tagUrl} from '@/lib/article-tags';
import {publishedArticles} from '@/lib/article-catalogue';
import type {MetadataRoute} from 'next';
import {translatedArticles,translatedPages} from '@/site/traction/routes';
import {visibleFrenchArticles} from '@/lib/article-translations';
import {tractionReading} from '@/site/traction/reading';
export const revalidate=60;
const origin='https://hyperdrift.io';
// Each translated page names both languages, English answering any other, as the pages' own hreflang does.
const languages=()=>new Map([...translatedPages,...translatedArticles({published:true})].flatMap(([en,fr])=>{
  const alternates={alternates:{languages:{en:origin+en,fr:origin+fr,'x-default':origin+en}}};
  return [[en,alternates],[fr,alternates]];
}));
// A page's date moves when its content changes; the rest keep the 17 November apex launch.
// /traction and its how-it-works panel last changed in English on 20 November (0b57119); the partnership on 9 December (7325459).
const changed:Record<string,string>={'/traction':'2026-11-20','/traction/how-it-works':'2026-11-20','/traction/partnership':'2026-12-09'};
const publishedFrench=()=>visibleFrenchArticles().filter(article=>article.publishedAt&&Date.parse(article.publishedAt)<=Date.now());
// The Traction reading list ships with the first French articles, and each later one changes /fr/traction, so both offer pages date from the newest.
const latest=(date:string,listed:string[])=>new Date(Math.max(Date.parse(date),...listed.map(value=>Date.parse(value))));
export default function sitemap():MetadataRoute.Sitemap{const alternates=languages(),listed=publishedFrench().filter(article=>tractionReading.includes(article.translationOf)).map(article=>article.publishedAt!);
 const date=(path:string,fallback:string)=>path==='/traction'||path==='/fr/traction'?latest(changed[path]??fallback,listed):new Date(changed[path]??fallback);
 return [
 ...['/','/articles','/about','/work','/workflows','/os','/traction','/traction/how-it-works','/traction/partnership','/how-it-works?view=business','/contact','/privacy','/articles/ui-accessibility','/articles/traction-from-zero'].map(path=>({url:origin+path,lastModified:date(path,'2026-11-17'),...alternates.get(path)})),
 // The French pages went live with their reviewed copy on 9 December 2026.
 ...translatedPages.map(([,fr])=>({url:origin+fr,lastModified:date(fr,'2026-12-09'),...alternates.get(fr)})),
 ...indexableTags().map(tag=>({url:tagUrl(tag.slug)})),
 ...publishedArticles().map(article=>({url:origin+'/articles/'+article.slug,lastModified:new Date(article.updatedAt||article.publishedAt!),...alternates.get('/articles/'+article.slug)})),
 // A French article is listed with its English original once it is published; drafts never are, even in a preview build.
 ...publishedFrench().map(article=>({url:origin+'/fr/articles/'+article.slug,lastModified:new Date(article.updatedAt||article.publishedAt!),...alternates.get('/fr/articles/'+article.slug)})),
]}
