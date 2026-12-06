import { describe, expect, it } from 'vitest';
import { parseInvitation, personalEmail } from './traction-invitations';
import { analyticsPath } from './analytics';

const base = { firstName: 'Ada', product: 'Example', welcome: 'Older welcome text, kept but not shown.' };
const finding = (label: string) => ({ label, headline: `${label} headline`, detail: `${label} detail`, sources: [{ label: 'example.com', href: 'https://example.com/' }] });
const read = { on: '3 November 2026', findings: [finding('Strength'), finding('In the way'), finding('Next customer move')] };

describe('invitation registry', () => {
  it('keeps older entries working and labels them as the proposition page', () => {
    expect(parseInvitation(base)).toMatchObject({ firstName: 'Ada', read: undefined, ref: undefined, variant: 'proposition_v1' });
  });

  it('shows a complete first read and labels the page by it', () => {
    const invitation = parseInvitation({ ...base, read, ref: 'c-50b91edd', audience: 'small teams' });
    expect(invitation?.read?.findings.map((item) => item.label)).toEqual(['Strength', 'In the way', 'Next customer move']);
    expect(invitation).toMatchObject({ ref: 'c-50b91edd', audience: 'small teams', variant: 'first_read_v1' });
  });

  it('drops a read that is incomplete or links anywhere but https, never showing half of it', () => {
    expect(parseInvitation({ ...base, read: { ...read, findings: read.findings.slice(0, 2) } })?.read).toBeUndefined();
    const insecure = { ...read, findings: [{ ...finding('Strength'), sources: [{ label: 'x', href: 'http://example.com/' }] }, ...read.findings.slice(1)] };
    expect(parseInvitation({ ...base, read: insecure })).toMatchObject({ read: undefined, variant: 'proposition_v1' });
  });

  it('shows a read whose source is named by its full address, as the engine accepts it', () => {
    const label = 'www.solutions-research.co.uk/blog-posts/2023/6/14/how-can-research-help-to-build-an-inclusive-workplace';
    const long = { ...read, findings: [{ ...finding('Strength'), sources: [{ label, href: `https://${label}` }] }, ...read.findings.slice(1)] };
    expect(parseInvitation({ ...base, read: long })?.read?.findings[0]?.sources[0]?.label).toBe(label);
  });

  it('reads the app live when the entry carries its https address', () => {
    expect(parseInvitation({ ...base, url: 'https://venuebook.co/', ref: 'c-f1a7fa4e' })).toMatchObject({ url: 'https://venuebook.co/', variant: 'live_read_v2' });
    // An entry written before the page changed cannot name the page it no longer shows.
    expect(parseInvitation({ ...base, url: 'https://venuebook.co/', variant: 'live_read_v1' })).toMatchObject({ variant: 'live_read_v2' });
    expect(parseInvitation({ ...base, url: 'https://venuebook.co/', variant: 'door_first_v1' })).toMatchObject({ variant: 'door_first_v1' });
    expect(parseInvitation({ ...base, url: 'http://venuebook.co/' })).toMatchObject({ url: undefined, variant: 'proposition_v1' });
  });

  it('carries the wording of the email that led here, as a bounded tag only', () => {
    expect(parseInvitation({ ...base, mail: 'personal_invitation_v4' })?.mail).toBe('personal_invitation_v4');
    expect(parseInvitation({ ...base, mail: 'Hi Ada, your first read' })?.mail).toBeUndefined();
    expect(parseInvitation(base)?.mail).toBeUndefined();
  });

  it('accepts only an opaque reference, never a name or email', () => {
    expect(parseInvitation({ ...base, ref: 'ada@example.com' })?.ref).toBeUndefined();
    expect(parseInvitation({ ...base, ref: 'c-50B91EDD' })?.ref).toBeUndefined();
  });

  it('refuses entries without the welcome fields', () => {
    expect(parseInvitation({ ...base, firstName: '' })).toBeUndefined();
    expect(parseInvitation('Ada')).toBeUndefined();
  });
});

// The engine's scripts/tests/test_trial_led_invitation.py holds this same page and expects this same digest.
const LABELS = ['Strength', 'In the way', 'Next customer move'];
const parity = {
  product: 'Bizora UK', site: 'https://bizora.co.uk',
  read: { on: '2 December 2026', findings: LABELS.map((label) => ({ label, headline: `${label} on the homepage’s “offer”`, detail: 'The page says so.',
    sources: [{ label: 'bizora.co.uk', href: 'https://bizora.co.uk/' }] })) },
  matches: { on: '4 December 2026', query: 'independent accountants Leeds',
    draft: { subject: 'Keeping your books', body: 'Hello,\n\nI\'m Dan from Bizora.\n\nDan' },
    prospects: [
      { company: 'Bramble Accountants', who: 'Practice manager', why_now: 'The careers page says “we’re hiring”. The need is unconfirmed.',
        source_url: 'https://bramble.example/careers', opening: 'Your careers page says you’re hiring.', email: 'info@bramble.example' },
      { company: 'Northgate & Co', who: 'Owner', why_now: 'Second office opening in March.', source_url: 'https://northgate.example/news', opening: '', email: '' },
    ] },
};
const PARITY_DIGEST = '7291c80f08316021eb474a91924cbe92dc766fe4e11e1d21e4af35e832ada74b';

describe('trial-led invitation', () => {
  const entry = { ...base, product: parity.product, url: parity.site, read: parity.read, matches: parity.matches, ref: 'c-403b2d62', variant: 'matches_v1' };

  it('shows the matches and binds them in the same digest the engine checks at sign-up', () => {
    const invitation = parseInvitation(entry);
    expect(invitation).toMatchObject({ variant: 'matches_v1', ref: 'c-403b2d62', matches: parity.matches });
    expect(invitation?.readDigest).toBe(PARITY_DIGEST);
  });

  it('keeps the read-only page and its digest when the variant does not show matches', () => {
    const read = parseInvitation({ ...entry, variant: 'reviewed_read_v1' });
    expect(read?.matches).toBeUndefined();
    expect(read?.readDigest).not.toBe(PARITY_DIGEST);
  });

  it('refuses a matches page whose matches fail the engine’s shape, never showing half of them', () => {
    const broken = [
      { ...parity.matches, prospects: [] },
      { ...parity.matches, extra: true },
      { ...parity.matches, prospects: [{ ...parity.matches.prospects[0], source_url: 'http://bramble.example/' }] },
      { ...parity.matches, prospects: [{ ...parity.matches.prospects[0], email: 'not an address' }] },
      { ...parity.matches, draft: { subject: 'S', body: 'x'.repeat(901) } },
    ];
    for (const matches of broken) expect(parseInvitation({ ...entry, matches })).toBeUndefined();
    expect(parseInvitation({ ...entry, read: undefined })).toBeUndefined();
  });

  it('composes each email as the engine does: the line from that page after the greeting', () => {
    expect(personalEmail('Hello,\n\nShort note.', 'I saw your careers page.')).toBe('Hello,\n\nI saw your careers page.\n\nShort note.');
    expect(personalEmail('Short note.', '')).toBe('Short note.');
  });
});

describe('invitation analytics', () => {
  it('reports every invitation under one shared path, so a token never reaches analytics', () => {
    expect(analyticsPath('/traction/invitation/f2307b61073d6af414b3686a4f695263540e3f136fa3bac6352a7f6c02af0e6f')).toBe('/traction/invitation');
    expect(analyticsPath('/traction')).toBe('/traction');
  });
});
