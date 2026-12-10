import type { Metadata } from 'next/types';
import { notFound } from 'next/navigation';
import { TractionInvitation } from '@/components/TractionInvitation';
import { tractionInvitation } from '@/lib/traction-invitations';
import { liveRead } from '@/lib/traction-read';
import { websiteOpenGraph } from '@/lib/share-metadata';
import { invitationWords } from '@/data/traction-invitation-copy';
import '@/app/(reading)/traction/offering.css';

export const dynamic = 'force-dynamic';
// The layout sits in this page's own segment, so the site's title template is applied here.
const shared: Metadata = {
  title: { absolute: 'Your invitation to Traction — Hyperdrift' },
  description: 'Your next step with Traction.',
  robots: { index: false, follow: false, nocache: true },
  referrer: 'no-referrer',
  alternates: { canonical: '/traction' },
  openGraph: { ...websiteOpenGraph, title: 'Your invitation to Traction', description: 'Work with us on what comes next for your app.', url: 'https://hyperdrift.io/traction' },
};

/** The tab speaks the invitation's language; the share card keeps the site's. */
export async function generateMetadata({ params }: { params: Promise<{ token: string }> }): Promise<Metadata> {
  const language = (await tractionInvitation((await params).token))?.language;
  if (language !== 'fr') return shared;
  const t = invitationWords('fr');
  return { ...shared, title: { absolute: `${t.htmlTitle} — Hyperdrift` }, description: t.description };
}

export default async function InvitationPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const invitation = await tractionInvitation(token);
  if (!invitation) notFound();
  // The read starts as the founder lands; the page then follows it.
  const live = invitation.url && !invitation.readDigest ? await liveRead(invitation.url, false, invitation.language) : undefined;
  return <><TractionInvitation invitation={invitation} token={token} live={live} /></>;
}
