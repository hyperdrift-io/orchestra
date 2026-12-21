import { reviewedDigest, tractionInvitation } from '@/lib/traction-invitations';
import { liveRead } from '@/lib/traction-read';

export const dynamic = 'force-dynamic';

/** Where an invited founder's live first read stands. The page asks with its own token; the address stays on the server. */
async function response(token: string, start = false) {
  const headers = { 'Cache-Control': 'no-store' };
  const invitation = await tractionInvitation(token);
  if (!invitation?.url || invitation.variant === 'reviewed_read_v1') return Response.json({ ok: false }, { status: 404, headers });
  const read = await liveRead(invitation.url, invitation.variant === 'first_read_on_open_v1', invitation.language, start);
  if (read?.read && invitation.variant === 'first_read_on_open_v1')
    read.digest = reviewedDigest(invitation.product, invitation.url, read.read);
  return read ? Response.json(read, { headers }) : Response.json({ ok: false }, { status: 503, headers });
}

export async function GET(request: Request) {
  return response(new URL(request.url).searchParams.get('invitation') ?? '');
}

export async function POST(request: Request) {
  const token = await request.text();
  return response(/^[a-f0-9]{64}$/.test(token) ? token : '', request.headers.get('x-read-intent') === 'start');
}
