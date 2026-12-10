import { describe, expect, it } from 'vitest';
import { parseInvitation } from './traction-invitations';
import { analyticsPath } from './analytics';
import { startHref } from '@/data/traction-offer';
import { invitationWords } from '@/data/traction-invitation-copy';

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

  it('carries the contact’s language, and only a language Traction speaks', () => {
    expect(parseInvitation({ ...base, language: 'fr' })?.language).toBe('fr');
    expect(parseInvitation({ ...base, language: 'de' })).not.toHaveProperty('language');
    expect(parseInvitation(base)).not.toHaveProperty('language');
  });

  it('sends a French invitation to a French sign-up, and leaves an older entry’s link as it was', () => {
    const app = { url: 'https://venuebook.co/', product: 'VenueBook' };
    expect(new URL(startHref('c-f1a7fa4e', app, 'fr')).searchParams.get('lang')).toBe('fr');
    expect(new URL(startHref('c-f1a7fa4e', app)).searchParams.has('lang')).toBe(false);
  });

  it('has every English word in French, with Traction’s French name for the read', () => {
    const [en, fr] = [invitationWords('en'), invitationWords('fr')];
    expect(Object.keys(fr)).toEqual(Object.keys(en));
    expect(fr.readLabel('VenueBook')).toBe('Premier avis sur VenueBook');
    expect(Object.values(fr.findingLabel)).toEqual(['Point fort', 'Frein', 'Prochaine action commerciale']);
    const french = Object.values(fr).map((word) => typeof word === 'function' ? (word as (...a: string[]) => string)('Ada', 'VenueBook', 'les petites équipes') : JSON.stringify(word)).join(' ');
    expect(french).not.toMatch(/\b(vous|votre|vos|tu|ton|ta|tes)\b/i);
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

describe('invitation analytics', () => {
  it('reports every invitation under one shared path, so a token never reaches analytics', () => {
    expect(analyticsPath('/traction/invitation/f2307b61073d6af414b3686a4f695263540e3f136fa3bac6352a7f6c02af0e6f')).toBe('/traction/invitation');
    expect(analyticsPath('/traction')).toBe('/traction');
  });
});
