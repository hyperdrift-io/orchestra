import {frenchHref,englishHref,type Language} from './traction/routes';

const origin='https://hyperdrift.io';

/** WebPage JSON-LD for a page published in both languages: its language, its site and the page it translates. */
export function PageJsonLd({path,lang,name,description}:{path:string;lang:Language;name:string;description:string}) {
  const other=lang==='fr'?englishHref(path):frenchHref(path);
  const page={'@context':'https://schema.org','@type':'WebPage','@id':`${origin}${path}#webpage`,url:`${origin}${path}`,name,description,
    inLanguage:lang==='fr'?'fr-FR':'en-GB',isPartOf:{'@id':`${origin}/#website`},
    ...(other&&other!==path?{[lang==='fr'?'translationOfWork':'workTranslation']:{'@id':`${origin}${other}#webpage`}}:{})};
  return <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(page).replace(/</g,'\\u003c')}}/>;
}
