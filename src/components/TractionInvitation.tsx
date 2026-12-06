import { TractionStartLink } from '@/components/TractionStartLink';
import { TractionJourney } from '@/components/TractionJourney';
import { TractionLiveRead } from '@/components/TractionLiveRead';
import { continueHref, startHref } from '@/data/traction-offer';
import { personalEmail, type TractionInvitation as Invitation } from '@/lib/traction-invitations';
import type { LiveRead } from '@/lib/traction-read';

/**
 * The page a personal invitation lands on, in the order a founder decides: their own product first, as three lines
 * of the read, then one door, their own board. The findings in full follow, then what we would do together and the
 * same door again. With the app's address, the read is made as they land and the board opens on it; an older entry
 * shows the read prepared for it, or offers one by reply.
 */
export function TractionInvitation({ invitation, token, live }: { invitation: Invitation; token: string; live?: LiveRead }) {
  if (invitation.matches && invitation.read && invitation.url) return <TrialLed invitation={invitation} token={token} />;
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

const host = (href: string) => new URL(href).hostname.replace(/^www\./, '');
const counted = (n: number) => ['no', 'one', 'two', 'three', 'four', 'five'][n] ?? String(n);

/**
 * The trial-led page (Yann, 4 and 6 December 2026): the potential customers Traction already found for the founder's
 * product, why each might fit with the page it came from, and the first email as it would read to the first of them.
 * Then the door to the board that holds them. The read follows as the reason behind the search, and the same door
 * closes the page. Nothing here asks for a reply.
 */
function TrialLed({ invitation, token }: { invitation: Invitation; token: string }) {
  const { firstName, product, read, url, matches } = invitation as Required<Pick<Invitation, 'read' | 'url' | 'matches'>> & Invitation;
  const href = startHref(invitation.ref, { url, product });
  const open = `Open ${product}’s board →`;
  const many = matches.prospects.length;
  const first = matches.prospects[0]!;
  const who = many === 1 ? 'this potential customer' : `these ${counted(many)} potential customers`;
  const door = (placement: 'invitation_door' | 'invitation_end') => <div id={placement === 'invitation_door' ? 'your-board' : undefined} data-start="" data-placement={placement} data-journey={placement === 'invitation_door' ? 'contact' : undefined}>
    <TractionStartLink href={href} invite={token} readDigest={invitation.readDigest}>{open}</TractionStartLink>
    {placement === 'invitation_door' && <p>{`Your board holds ${who}, with an email ready for ${many === 1 ? 'it' : 'each'}. Open it with a passkey. The seven-day trial needs no payment.`}</p>}
  </div>;
  return <article id="traction" data-offering="" data-invitation="" data-matches="" data-first-read-sha256={invitation.readDigest} data-invite-ref={invitation.ref} data-page-variant={invitation.variant} data-mail-variant={invitation.mail}>
    <TractionJourney />
    <header>
      <p>Traction · for {product}</p>
      <h1>{`${firstName}, Traction found ${many === 1 ? 'a potential customer' : `${counted(many)} potential customers`} for ${product}.`}</h1>
      <p data-lead="">{`It searched for organisations ${product} could help and read each one’s own website. Here is why each might fit, and a first email in your name.`}</p>
    </header>

    <section id="matches" data-journey="matches" aria-labelledby="matches-title">
      <h2 id="matches-title" data-sr-only="">{`Potential customers for ${product}`}</h2>
      <p data-searched="">{`Searched for “${matches.query}” on ${matches.on}.`}</p>
      <ol>{matches.prospects.map((item) => <li key={item.source_url + item.company}>
        <h3>{item.company}</h3>
        <p data-who="">{`Write to: ${item.who}`}</p>
        <p>{item.why_now}</p>
        <p data-sources="">Read on <a href={item.source_url} rel="noopener noreferrer" target="_blank">{host(item.source_url)}</a></p>
      </li>)}</ol>
    </section>

    <section id="first-email" data-journey="draft" aria-labelledby="first-email-title">
      <h2 id="first-email-title">{`Your first email to ${first.company}`}</h2>
      <div data-email="">
        <p data-subject=""><span>Subject</span> {matches.draft.subject}</p>
        <p data-body="">{personalEmail(matches.draft.body, first.opening)}</p>
      </div>
      <p>{many === 1 ? 'Nothing leaves until you send it.' : 'Each of the others gets the same email with its own first line, taken from its page. Nothing leaves until you send it.'}</p>
    </section>

    {door('invitation_door')}

    <section id="read" data-journey="read" aria-label={`First impression of ${product}`}>
      <p data-read-kicker="">Where the search started</p>
      <p data-read-on="">{`We read ${product}’s website on ${read.on}. Here’s what works, what might put a customer off and what we’d try next.`}</p>
      <ol>{read.findings.map((finding) => <li key={finding.label}>
        <p>{finding.label}</p>
        <div>
          <h2>{finding.headline}</h2>
          <p>{finding.detail}</p>
          {finding.sources.length > 0 && <p data-sources="">Read on {finding.sources.map((item, index) => <span key={item.href}>{index > 0 && ' · '}<a href={item.href} rel="noopener noreferrer" target="_blank">{item.label}</a></span>)}</p>}
        </div>
      </li>)}</ol>
    </section>

    <section id="together" data-journey="value" aria-labelledby="together-title">
      <h2 id="together-title">What happens next</h2>
      <ol>
        <li>{`Your board opens on ${who} and this read of ${product}’s website. A passkey is the only step.`}</li>
        <li>Review each one and its email, then approve the ones you want on your board. You decide who to contact, and send from your own mail.</li>
      </ol>
      {door('invitation_end')}
      <p data-signed="">My invitation to you was drafted in Traction, the way your board will draft yours. <span>Yann</span></p>
      <p><a href={continueHref}>How Traction continues after the trial →</a></p>
    </section>
  </article>;
}
