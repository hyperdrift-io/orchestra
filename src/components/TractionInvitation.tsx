import { TractionStartLink } from '@/components/TractionStartLink';
import { TractionJourney } from '@/components/TractionJourney';
import { TractionLiveRead } from '@/components/TractionLiveRead';
import { continueHref, startHref } from '@/data/traction-offer';
import { invitationWords } from '@/data/traction-invitation-copy';
import type { TractionInvitation as Invitation } from '@/lib/traction-invitations';
import type { LiveRead } from '@/lib/traction-read';

/**
 * The page a personal invitation lands on, in the order a founder decides: their own product first, as three lines
 * of the read, then one door, their own board. The findings in full follow, then what we would do together and the
 * same door again. With the app's address, the read is made as they land and the board opens on it; an older entry
 * shows the read prepared for it, or offers one by reply. The page, its read and the door speak the entry's language.
 */
export function TractionInvitation({ invitation, token, live }: { invitation: Invitation; token: string; live?: LiveRead }) {
  const { firstName, product, audience, read, url, language } = invitation;
  const t = invitationWords(language);
  const onOpen = invitation.variant === 'first_read_on_open_v1';
  const livePage = Boolean(url && (!invitation.readDigest || onOpen));
  const host = url ? new URL(url).hostname.replace(/^www\./, '') : '';
  const href = startHref(invitation.ref, url ? { url, product } : undefined, language);
  const open = t.open(product);
  const door = <div id="your-board" data-start="" data-placement="invitation_door" data-journey="contact">
    <TractionStartLink href={href} invite={url ? token : undefined} readDigest={invitation.readDigest}>{open}</TractionStartLink>
    <p>{url ? t.doorWithApp(product) : t.doorWithoutApp}</p>
  </div>;
  return <article id="traction" data-offering="" data-invitation="" data-first-read-sha256={invitation.readDigest} data-invite-ref={invitation.ref} data-page-variant={invitation.variant} data-mail-variant={invitation.mail} {...(language ? { lang: language, 'data-invitation-language': language } : {})}>
    <TractionJourney />
    <header>
      <p>{t.eyebrow(product)}</p>
      <h1>{t.title(firstName, product, audience)}</h1>
      {/* Once a live read's findings are on the page they speak first: the stylesheet drops this line when it is ready. */}
      <p data-lead="">{livePage ? t.leadLive(product) : read ? t.leadRead(product, read.on) : t.leadNone(product)}</p>
    </header>

    {livePage ? <TractionLiveRead token={token} product={product} host={host} initial={live} door={door} reviewedHref={onOpen ? href : undefined} language={language} />
      : read ? <>
        <ol data-summary="">{read.findings.map((finding) => <li key={finding.label}><p>{t.findingLabel[finding.label]}</p><p>{finding.headline}</p></li>)}</ol>
        {door}
        <section id="read" data-journey="read" aria-label={t.readLabel(product)}>
          <ol>{read.findings.map((finding) => <li key={finding.label}>
            <p>{t.findingLabel[finding.label]}</p>
            <div>
              <h2>{finding.headline}</h2>
              <p>{finding.detail}</p>
              {finding.sources.length > 0 && <p data-sources="">{t.readOn} {finding.sources.map((item, index) => <span key={item.href}>{index > 0 && ' · '}<a href={item.href} rel="noopener noreferrer" target="_blank">{item.label}</a></span>)}</p>}
            </div>
          </li>)}</ol>
        </section>
      </> : door}

    <section id="together" data-journey="value" aria-labelledby="together-title">
      <h2 id="together-title">{t.nextTitle}</h2>
      <ol>
        <li>{url ? t.nextBoardWithApp(product) : t.nextBoardWithoutApp(product)}</li>
        <li>{t.nextSearch}</li>
      </ol>
      {/* The same door for a founder who read to the end. */}
      {!onOpen && <div data-start="" data-placement="invitation_end"><TractionStartLink href={href} invite={url ? token : undefined} readDigest={invitation.readDigest}>{open}</TractionStartLink></div>}
      <p data-signed="">{t.signed(product)} <span>Yann</span></p>
      <p>{t.reply}</p>
      <p><a href={continueHref}>{t.continueLink}</a></p>
    </section>
  </article>;
}
