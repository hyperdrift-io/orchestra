import {describe,expect,it,vi} from 'vitest';
import drafts from '@/data/articles.fr.json';

// One published French article and one draft, as the release will have them.
vi.mock('@/data/articles.fr.json',async importOriginal=>{
  const {default:entries}=await importOriginal<{default:{slug:string;translationOf:string;publishedAt:string|null}[]}>();
  return {default:entries.map(entry=>entry.translationOf==='give-motivated-founders-a-fair-chance'?{...entry,publishedAt:'2026-12-01T00:00:00Z'}:{...entry,publishedAt:null})};
});

const french=(drafts as {slug:string;translationOf:string}[]).find(entry=>entry.translationOf==='give-motivated-founders-a-fair-chance')!;
const origin='https://hyperdrift.io';

describe('Traction reading list',()=>{
  it('lists every published Traction article in both languages, French where a translation is published',async()=>{
    const {tractionReadingList,tractionReading}=await import('./reading');
    const {publishedArticles}=await import('@/lib/article-catalogue');
    const published=new Set(publishedArticles().map(article=>article.slug));
    const en=tractionReadingList('en'),fr=tractionReadingList('fr');
    expect(en.map(item=>item.href)).toEqual(tractionReading.filter(slug=>published.has(slug)).map(slug=>'/articles/'+slug));
    expect(en.length).toBeGreaterThanOrEqual(7);
    expect(fr[0]).toMatchObject({href:'/fr/articles/'+french.slug,english:false,marker:''});
    expect(fr[1]).toMatchObject({href:'/articles/alignment-before-rules',english:true,marker:' <span class="link-language">(en anglais)</span>',excerpt:undefined});
  });

  it('renders the list on both Traction pages with the same destinations, translated where possible',async()=>{
    const {tractionHtml}=await import('./render');
    const {frenchHref}=await import('./routes');
    const list=(html:string)=>[...html.match(/<ul class="traction-reading-list">[\s\S]*?<\/ul>/)![0].matchAll(/href="([^"]+)"/g)].map(match=>match[1]);
    const en=list(tractionHtml('traction','en')),fr=list(tractionHtml('traction','fr'));
    expect(fr).toEqual(en.map(frenchHref));
    expect(fr).toContain('/fr/articles/'+french.slug);
    expect(tractionHtml('traction','fr')).toContain('<a href="/articles/alignment-before-rules" hreflang="en"><span lang="en">');
  });

  it('pairs a published translation both ways in hreflang and the sitemap; drafts stay out',async()=>{
    const {default:sitemap}=await import('@/app/sitemap');
    const {generateMetadata:englishMetadata}=await import('@/app/(reading)/articles/[slug]/page');
    const {generateMetadata:frenchMetadata}=await import('@/app/(fr-reading)/fr/articles/[slug]/page');
    const pair={en:origin+'/articles/give-motivated-founders-a-fair-chance',fr:origin+'/fr/articles/'+french.slug,'x-default':origin+'/articles/give-motivated-founders-a-fair-chance'};
    const en=await englishMetadata({params:Promise.resolve({slug:'give-motivated-founders-a-fair-chance'})});
    const fr=await frenchMetadata({params:Promise.resolve({slug:french.slug})});
    expect(en.alternates).toEqual({canonical:pair.en,languages:pair});
    expect(fr.alternates).toEqual({canonical:pair.fr,languages:pair});
    // English share data stays as published: no French locale or translation link.
    expect(en.openGraph).not.toHaveProperty('alternateLocale');
    const entries=sitemap();
    for (const url of [pair.en,pair.fr]) expect(entries.find(entry=>entry.url===url)?.alternates?.languages,url).toEqual(pair);
    expect(entries.filter(entry=>entry.url.startsWith(origin+'/fr/articles/'))).toHaveLength(1);
    const unpaired=await englishMetadata({params:Promise.resolve({slug:'alignment-before-rules'})});
    expect(unpaired.alternates).toEqual({canonical:origin+'/articles/alignment-before-rules'});
  });

  it('sends the French invitation to /fr/contact with the English article, which the form accepts as context',async()=>{
    const {renderToStaticMarkup}=await import('react-dom/server');
    const {createElement}=await import('react');
    const {ArticleView}=await import('@/components/ArticleView');
    const {getFrenchArticle}=await import('@/lib/articles');
    const {articleBySlug}=await import('@/lib/article-catalogue');
    const html=renderToStaticMarkup(createElement(ArticleView,{lang:'fr',article:getFrenchArticle(french.slug)!}));
    expect(html).toContain('href="/fr/contact?article=give-motivated-founders-a-fair-chance"');
    expect(html).not.toContain('id="enquire"');
    // ContextFields keeps ?article= only when it names an English catalogue article.
    expect(articleBySlug('give-motivated-founders-a-fair-chance')?.slug).toBe('give-motivated-founders-a-fair-chance');
  });
});

describe('Traction sitemap dates',()=>{
  it('dates both offer pages from the newest published Traction translation, the other pages from their own change',async()=>{
    const {default:sitemap}=await import('@/app/sitemap');
    const entries=sitemap(),at=(path:string)=>entries.find(entry=>entry.url===origin+path)?.lastModified;
    expect(at('/traction')).toEqual(new Date('2026-12-01T00:00:00Z'));
    expect(at('/fr/traction')).toEqual(new Date('2026-12-09'));
    expect(at('/traction/how-it-works')).toEqual(new Date('2026-11-20'));
    expect(at('/traction/partnership')).toEqual(new Date('2026-12-09'));
  });
});
