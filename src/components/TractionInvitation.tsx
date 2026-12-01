import { TractionStartLink } from '@/components/TractionStartLink';
import { TractionJourney } from '@/components/TractionJourney';
import { TractionLiveRead } from '@/components/TractionLiveRead';
import { continueHref, startHref } from '@/data/traction-offer';
import type { TractionInvitation as Invitation } from '@/lib/traction-invitations';
import type { LiveRead } from '@/lib/traction-read';

/**
 * The page a personal invitation lands on, in the order a founder decides: their own product first, as three lines
 * of the read, then one door, their own board. The findings in full follow, then what we would do together and the
 * same door again. With the app's address, the read is made as they land and the board opens on it; an older entry
 * shows the read prepared for it, or offers one by reply.
 */
export function TractionInvitation({ invitation, token, live }: { invitation: Invitation; token: string; live?: LiveRead }) {
  const { firstName, product, audience, read, url } = invitation;
  const onOpen = invitation.variant === 'first_read_on_open_v1';
  const livePage = Boolean(url && (!invitation.readDigest || onOpen));
  const host = url ? new URL(url).hostname.replace(/^www\./, '') : '';
  const href = startHref(invitation.ref, url ? { url, product } : undefined);
  const open = `Open ${product}’s board →`;
  const door = <div id="your-board" data-start="" data-placement="invitation_door" data-journey="contact">
    <TractionStartLink href={href} invite={url ? token : undefined} readDigest={invitation.readDigest}>{open}</TractionStartLink>
    <p>{url ? `Open your ${product} board with a passkey. Your seven-day trial needs no payment.` : 'It opens as a trial board. Sign up with your name, website and email, then a passkey. The seven-day trial needs no payment.'}</p>
  </div>;
  return <article id="traction" data-offering="" data-invitation="" data-first-read-sha256={invitation.readDigest} data-invite-ref={invitation.ref} data-page-variant={invitation.variant} data-mail-variant={invitation.mail}>
    <TractionJourney />
    <header>
      <p>Traction · for {product}</p>
      <h1>{audience ? `${firstName}, let’s help ${product} reach ${audience}.` : `${firstName}, let’s find ${product}’s next users.`}</h1>
      {/* Once a live read's findings are on the page they speak first: the stylesheet drops this line when it is ready. */}
      <p data-lead="">{livePage
        ? `The review looks at ${product}’s website through a new customer’s eyes. What works, where might they hesitate and what could you try first?`
        : read
          ? `We read ${product}’s website on ${read.on}. Here’s what works, what might put a customer off and what we’d try next.`
          : `Traction reads ${product}’s website. You can then ask it to find potential customers and draft a first email for you to review.`}</p>
    </header>

    {livePage ? <TractionLiveRead token={token} product={product} host={host} initial={live} door={door} reviewedHref={onOpen ? href : undefined} />
      : read ? <>
        <ol data-summary="">{read.findings.map((finding) => <li key={finding.label}><p>{finding.label}</p><p>{finding.headline}</p></li>)}</ol>
        {door}
        <section id="read" data-journey="read" aria-label={`First impression of ${product}`}>
          <ol>{read.findings.map((finding) => <li key={finding.label}>
            <p>{finding.label}</p>
            <div>
              <h2>{finding.headline}</h2>
              <p>{finding.detail}</p>
              {finding.sources.length > 0 && <p data-sources="">Read on {finding.sources.map((item, index) => <span key={item.href}>{index > 0 && ' · '}<a href={item.href} rel="noopener noreferrer" target="_blank">{item.label}</a></span>)}</p>}
            </div>
          </li>)}</ol>
        </section>
      </> : door}

    <section id="together" data-journey="value" aria-labelledby="together-title">
      <h2 id="together-title">What happens next</h2>
      <ol>
        <li>{url ? `Your board opens on this read of ${product}’s website. A passkey is the only step.` : `Your board starts with a fresh read of ${product}’s website.`}</li>
        <li>Choose a customer search. Traction shows you potential matches, why each might fit and a draft email. You decide who to contact.</li>
      </ol>
      {/* The same door for a founder who read to the end. */}
      {!onOpen && <div data-start="" data-placement="invitation_end"><TractionStartLink href={href} invite={url ? token : undefined} readDigest={invitation.readDigest}>{open}</TractionStartLink></div>}
      <p data-signed="">My invitation to you was drafted in Traction, the way your board will draft yours. <span>Yann</span></p>
      <p>Prefer to talk it through? Reply to Yann’s email.</p>
      <p><a href={continueHref}>How Traction continues after the trial →</a></p>
    </section>
  </article>;
}
