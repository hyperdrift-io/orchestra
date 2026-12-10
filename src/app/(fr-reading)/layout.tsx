import '@/app/fonts.css';
import '@/app/globals.css';
import '@/app/link-preview.css';
import '@/app/mesh-artwork.css';
import '@/app/org.css';
import '@/app/articles.css';
import '@/app/visual-repair.css';
import '@/app/visual-operating-week.css';
import '@/app/visual-effort.css';
import '@/app/visual-fleet.css';
import '@/app/visual-traction-peek.css';
import '@/app/visual-conversation-trace.css';
import '@/app/visual-conventions-reach.css';
import '@/app/visual-review-timeline.css';
import '@/app/constellation.css';
import '@/app/migration.css';
import {SiteHeader,SiteFooter,PreviewNotice} from '@/site/Chrome';
import {metadata as siteMetadata,organisation} from '@/site/metadata';

// French articles read like the English ones: the same reading styles as (reading), with the French header and footer.
// The (fr) layout carries the marketing pages' stylesheet, which would restyle an article's header, sections and figures.
export const metadata = {...siteMetadata, openGraph: {...siteMetadata.openGraph, locale: 'fr_FR'}};
export default function FrenchReadingLayout({children}:{children:React.ReactNode}) {
  return <html lang="fr" className="font-display font-body font-mono"><head><script type="application/ld+json" dangerouslySetInnerHTML={{__html:organisation}}/></head>
    <body><PreviewNotice language="fr"/><SiteHeader language="fr"/><main>{children}</main><SiteFooter language="fr"/></body></html>;
}
