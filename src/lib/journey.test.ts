import { afterEach, describe, expect, it, vi } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
const { optedOut } = vi.hoisted(() => ({ optedOut: vi.fn(() => false) }));
vi.mock('posthog-js', () => ({ default: { has_opted_out_capturing: optedOut } }));
import { journeyId, journeyStartHref, measurementAllowed, startHref } from './journey';
import { TractionStartLink } from '@/components/TractionStartLink';

const memory = new Map<string, string>();
function browser(privacy: Record<string, unknown> = {}) {
  vi.stubGlobal('window', {});
  vi.stubGlobal('navigator', privacy);
  vi.stubGlobal('sessionStorage', { getItem: (key: string) => memory.get(key) ?? null, setItem: (key: string, value: string) => memory.set(key, value), removeItem: (key: string) => memory.delete(key) });
}
afterEach(() => { browser({ doNotTrack: '1' }); journeyId(); memory.clear(); optedOut.mockReturnValue(false); vi.unstubAllGlobals(); });

describe('journey correlation', () => {
  it('renders the exact invitation and reviewed read in the server anchor before scripts run', () => {
    const href = 'https://traction.hyperdrift.io/start?from=c-1234abcd';
    const token = 'a'.repeat(64), readDigest = 'b'.repeat(64);
    const link = () => renderToStaticMarkup(createElement(TractionStartLink, { href, invite: token, readDigest, children: 'Open this board' }));
    const server = link();
    const target = new URL(server.match(/href="([^"]+)"/)![1].replaceAll('&amp;', '&'));
    expect(Object.fromEntries(new URLSearchParams(target.hash.slice(1)))).toEqual({ measurement: 'off', invite: token, read: readDigest });
    expect(target.searchParams.has('invite')).toBe(false);
    expect(target.searchParams.has('read')).toBe(false);
    browser();
    expect(link()).toBe(server);
    expect(memory.size).toBe(0);
  });
  it('carries a personal handoff before hydration without browser measurement or storage', () => {
    const href = 'https://traction.hyperdrift.io/start?from=c-1234abcd';
    const token = 'a'.repeat(64), digest = 'b'.repeat(64);
    const server = new URL(startHref(href, token, digest));
    expect(server.search).toBe('?from=c-1234abcd');
    expect(Object.fromEntries(new URLSearchParams(server.hash.slice(1)))).toEqual({ measurement: 'off', invite: token, read: digest });
    browser();
    expect(startHref(href, token, digest)).toBe(server.href);
    expect(memory.size).toBe(0);
    const enhanced = new URL(journeyStartHref(href, token, digest));
    expect(new URLSearchParams(enhanced.hash.slice(1)).get('journey')).toBe(journeyId());
    expect(new URLSearchParams(enhanced.hash.slice(1)).get('invite')).toBe(token);
    expect(new URLSearchParams(enhanced.hash.slice(1)).get('read')).toBe(digest);
  });
  it('keeps the same target and token validation before hydration', () => {
    const token = 'a'.repeat(64), digest = 'b'.repeat(64);
    for (const href of ['https://foreign.example/start', 'https://traction.hyperdrift.io/other', 'javascript:alert(1)', '/start', 'https://']) {
      expect(startHref(href, token, digest)).toBe(href);
    }
    expect(startHref('https://traction.hyperdrift.io/start', 'invalid', digest)).toBe('https://traction.hyperdrift.io/start#measurement=off');
    expect(startHref('https://traction.hyperdrift.io/start', token, 'invalid')).not.toContain('&read=');
  });
  it('keeps one opaque tab visit across page reads and the signup link, never in the query', () => {
    browser();
    const id = journeyId();
    expect(id).toMatch(/^[a-f0-9-]{36}$/);
    expect(journeyId()).toBe(id);
    const url = new URL(journeyStartHref('https://traction.hyperdrift.io/start?from=c-1234abcd'));
    expect(url.search).toBe('?from=c-1234abcd');
    expect(new URLSearchParams(url.hash.slice(1)).get('journey')).toBe(id);
    expect(journeyStartHref('https://foreign.example/start')).toBe('https://foreign.example/start');
    const token = 'a'.repeat(64);
    const invited = new URL(journeyStartHref('https://traction.hyperdrift.io/start?from=c-1234abcd', token));
    expect(invited.search).toBe('?from=c-1234abcd');
    expect(Object.fromEntries(new URLSearchParams(invited.hash.slice(1)))).toEqual({ journey: id, invite: token });
    expect(journeyStartHref('https://traction.hyperdrift.io/start', 'not-a-token')).not.toContain('invite');
    expect(journeyStartHref('https://foreign.example/start', token)).toBe('https://foreign.example/start');
  });
  it.each([{ doNotTrack: '1' }, { globalPrivacyControl: true }])('respects browser refusal and forwards it without an identifier', privacy => {
    browser(privacy);
    expect(measurementAllowed()).toBe(false);
    expect(journeyId()).toBeUndefined();
    expect(journeyStartHref('https://traction.hyperdrift.io/start')).toBe('https://traction.hyperdrift.io/start#measurement=off');
  });
  it('removes correlation when the SDK has opted out', () => {
    browser();
    expect(journeyId()).toBeDefined();
    optedOut.mockReturnValue(true);
    expect(journeyId()).toBeUndefined();
    expect(memory.has('traction-journey')).toBe(false);
  });
});
