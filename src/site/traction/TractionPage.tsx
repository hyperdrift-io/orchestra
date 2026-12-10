import Script from 'next/script';
import {frenchTractionShareImage} from '@/lib/share-metadata';
import {pageMetadata} from '@/lib/site-metadata';
import {tractionHtml} from './render';
import {PageJsonLd} from '../PageJsonLd';
import {metadataCopy} from './page-copy';
import {frenchHref,languageAlternates,ogLocale,otherLocale,panels,type Language,type Panel} from './routes';

export function tractionMetadata(panel:Panel,lang:Language) {
  const en=panels[panel],fr=frenchHref(en);
  const path=lang==='fr'?fr:en;
  const [title,description]=metadataCopy[panel][lang];
  const base=pageMetadata(title,description,path);
  if(lang!=='fr') return {...base,alternates:languageAlternates(en,lang),openGraph:{...base.openGraph,locale:ogLocale.en,alternateLocale:otherLocale(lang)}};
  const image=frenchTractionShareImage;
  return {
    ...base,alternates:languageAlternates(en,lang),
    openGraph:{...base.openGraph,locale:ogLocale[lang],alternateLocale:otherLocale(lang),images:[image]},
    twitter:{...base.twitter,images:[image]},
  };
}
export function TractionPage({panel,lang}: {panel:Panel;lang:Language}) {
  const [name,description]=metadataCopy[panel][lang];
  return <>
    <PageJsonLd path={lang==='fr'?frenchHref(panels[panel]):panels[panel]} lang={lang} name={name} description={description}/>
    <link rel="stylesheet" href="/assets/traction-page.css?v=10"/>
    <div dangerouslySetInnerHTML={{__html:tractionHtml(panel,lang)}}/>
    <Script src="/assets/traction-page.js?v=9" strategy="afterInteractive"/>
    <Script src="/assets/traction-site-read.js?v=4" strategy="afterInteractive"/>
  </>;
}
