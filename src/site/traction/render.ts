import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import {startHref} from '@/data/traction-offer';
import messages from './messages.json';
import {articleLink, frenchHref, type Language, type Panel} from './routes';
import {tractionReadingList} from './reading';

const template = readFileSync(join(process.cwd(),'src/site/content/traction.html'),'utf8');
const escape = (value:string) => value.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const copy: Record<string,Record<Language,string>> = messages;

// Both versions render from the same navigation, forms, examples, chapters and destinations.
export function tractionHtml(panel:Panel, lang:Language, start = startHref()) {
  const fr = lang==='fr';
  const tokens: Record<string,string> = {
    // An English-only page linked from French, such as /workflows. Articles carry their own marker through articleLink.
    sourceLanguage:fr?' <span class="link-language">(en anglais)</span>':'',
    panel,lang,start:escape(start),startLink:escape(start+(fr?(start.includes('?')?'&':'?')+'lang=fr':'')),
    languageInput:fr?'<input type="hidden" name="lang" value="fr">':'',
    heroFilm:'/traction/growth-film'+(fr?'.fr':'')+'.mp4', heroPoster:fr?'/traction/growth-film.fr.jpg':'/assets/traction.jpg',
    heroTrack:'/assets/traction-film.'+lang+'.vtt',tourFilm:'/traction/tour/film'+(fr?'.fr':'')+'.mp4',
    tourPoster:fr?'/traction/tour/film.fr.jpg':'/assets/traction-tour.jpg',tourTrack:'/assets/traction-tour.'+lang+'.vtt',
    // The English caption describes the English film; French shows none until one is written for its film.
    heroCaption:copy.heroFilmCaption[lang]?'\n<figcaption>'+escape(copy.heroFilmCaption[lang])+'</figcaption>':'',
    reading:readingHtml(lang),
  };
  return template.replace(/\{\{([^}]+)\}\}/g,(_,token:string)=>{
    const [type,...parts]=token.split(':');
    const key=parts.join(':');
    if(type==='copy' && copy[key]?.[lang]) return escape(copy[key][lang]);
    if(type==='tab') return key===panel?' aria-current="page"':'';
    if(type==='visibility') return key===panel?'':' hidden';
    if(type==='chapter') {
      const path='/traction/how-it-works?chapter='+key+'#outreach';
      return panel==='how-it-works'?'href="#outreach" data-watch-chapter="'+key+'"':'href="'+(fr?frenchHref(path):path)+'"';
    }
    if(type==='article') {
      // {{article:<slug>:<copy key>}}: the article in the page's language, or the English one marked as English.
      const [slug,label]=parts, link=articleLink(slug,lang);
      return '<a href="'+link.href+'"'+(link.english?' hreflang="en"':'')+'>'+escape(copy[label][lang])+link.marker+'</a>';
    }
    if(type==='link') {
      if(key==='/traction/partnership#why' && panel==='partnership') return '#why';
      if(key==='/traction#trial' && panel==='traction') return '#trial';
      return fr?frenchHref(key):key;
    }
    if(Object.hasOwn(tokens,token)) return tokens[token];
    throw new Error('Missing Traction template value: '+lang+' '+token);
  });
}

function readingHtml(lang:Language) {
  return '<ul class="traction-reading-list">'+tractionReadingList(lang).map(item=>'\n<li><a href="'+item.href+'"'+(item.english?' hreflang="en"':'')+'>'
    +(item.english?'<span lang="en">'+escape(item.title)+'</span>':escape(item.title))+item.marker+'</a>'
    +(item.excerpt?'<p>'+escape(item.excerpt)+'</p>':'')+'</li>').join('')+'\n</ul>';
}
