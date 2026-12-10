import '@/app/reading-styles';
import {SiteHeader,SiteFooter,PreviewNotice} from '@/site/Chrome';
import {organisation} from '@/site/metadata';
import {SiteEnquiryDialog} from '@/components/SiteEnquiryDialog';
export {metadata} from '@/site/metadata';
export default function Layout({children}:{children:React.ReactNode}) {return <html lang="en" className="font-display font-body font-mono"><head><link rel="alternate" type="application/rss+xml" href="/articles/feed.xml"/><link rel="alternate" type="application/feed+json" href="/feed.json"/><script type="application/ld+json" dangerouslySetInnerHTML={{__html:organisation}}/></head><body><PreviewNotice/><SiteHeader/><main>{children}</main><SiteEnquiryDialog paused={process.env.MIGRATION_PREVIEW === 'true'}/><SiteFooter/></body></html>}
