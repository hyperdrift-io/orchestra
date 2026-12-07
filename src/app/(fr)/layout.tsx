import '@/app/fonts.css';
import '@/site/styles/style.css';
import '@/site/styles/pages.css';
import '@/site/styles/migration.css';
import './pilot.css';
import {SiteHeader,SiteFooter,PreviewNotice} from '@/site/Chrome';
import {Compatibility} from '@/site/Compatibility';
import {SiteEnquiryDialog} from '@/components/SiteEnquiryDialog';
import {metadata as siteMetadata,organisation} from '@/site/metadata';

// French pages set their own share data; this covers the French 404.
export const metadata = {...siteMetadata, openGraph: {...siteMetadata.openGraph, locale: 'fr_FR'}};

export default function FrenchLayout({children}: {children:React.ReactNode}) {
  return <html lang="fr"><head><link rel="alternate" type="application/rss+xml" href="/articles/feed.xml" hrefLang="en"/><link rel="alternate" type="application/feed+json" href="/feed.json" hrefLang="en"/><script type="application/ld+json" dangerouslySetInnerHTML={{__html:organisation}}/></head>
    <body><PreviewNotice language="fr"/><SiteHeader language="fr"/><Compatibility/>{children}<SiteEnquiryDialog paused={process.env.MIGRATION_PREVIEW==='true'}/><SiteFooter language="fr"/></body></html>;
}
