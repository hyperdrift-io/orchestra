import '@/app/reading-styles';
import {SiteHeader,SiteFooter,PreviewNotice} from '@/site/Chrome';
import {organisation} from '@/site/metadata';
import {tractionInvitation} from '@/lib/traction-invitations';
export {metadata} from '@/site/metadata';

/**
 * A personal invitation is its own document: its language is the entry's, so a French invitation reads French from the
 * document language to the site's header and footer. Otherwise the same page as the reading layout gives.
 */
export default async function InvitationLayout({children, params}:{children:React.ReactNode; params:Promise<{token:string}>}) {
  const {token} = await params;
  const language = (await tractionInvitation(token))?.language ?? 'en';
  return <html lang={language} className="font-display font-body font-mono"><head><link rel="alternate" type="application/rss+xml" href="/articles/feed.xml" hrefLang={language==='fr'?'en':undefined}/><link rel="alternate" type="application/feed+json" href="/feed.json" hrefLang={language==='fr'?'en':undefined}/><script type="application/ld+json" dangerouslySetInnerHTML={{__html:organisation}}/></head><body><PreviewNotice language={language}/><SiteHeader language={language}/><main>{children}</main><SiteFooter language={language}/></body></html>;
}
