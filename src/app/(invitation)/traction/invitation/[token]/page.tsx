import type { Metadata } from 'next/types';
import { notFound } from 'next/navigation';
import { TractionInvitation } from '@/components/TractionInvitation';
import { reviewedDigest, tractionInvitation } from '@/lib/traction-invitations';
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
  const personal = invitation.variant === 'first_read_on_open_v1';
  const live = invitation.url && (!invitation.readDigest || personal)
    ? await liveRead(invitation.url, personal, invitation.language) : undefined;
  if (personal && invitation.url && live?.read)
    live.digest = reviewedDigest(invitation.product, invitation.url, live.read);
  return <><TractionInvitation invitation={invitation} token={token} live={live} /></>;
}
