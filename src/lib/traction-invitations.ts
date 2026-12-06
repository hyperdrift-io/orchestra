import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { unstable_noStore as noStore } from 'next/cache';
import { z } from 'zod';
import { contactPrefillSchema, type ContactPrefill } from './contact-schema';

const text = (max: number) => z.string().trim().min(1).max(max);
// The engine's `reviewed_page_digest` limits, so a page the engine accepts is a page Orchestra shows.
const source = z.object({ label: text(500), href: z.string().url().max(500).refine((href) => href.startsWith('https://'), 'https only') });

/** A first read of the founder's own product, prepared and checked before the invitation goes out. */
export const readSchema = z.object({
  /** When the public pages were read, as written on the page. */
  on: text(40),
  findings: z.array(z.object({
    label: z.enum(['Strength', 'In the way', 'Next customer move']),
    headline: text(160),
    detail: text(600),
    sources: z.array(source).max(4).default([]),
  })).length(3),
});

export type FirstRead = z.infer<typeof readSchema>;

const https = (max: number) => z.string().url().max(max).refine((href) => href.startsWith('https://'), 'https only');
/** The potential customers Traction found for the founder's product before they sign up: the engine's first move
 *  (`first_move.matches`), with its limits. Their board opens on these same prospects and draft. */
export const matchesSchema = z.object({
  /** When the search ran, as written on the page. */
  on: text(40),
  query: text(120),
  draft: z.object({ subject: text(90), body: text(900) }).strict(),
  prospects: z.array(z.object({
    company: text(100), who: text(80), why_now: text(200), source_url: https(500),
    /** The first line of the email to this business, taken from its own page; may be empty. */
    opening: z.string().max(220).refine((line) => line === line.trim()),
    /** The address the business publishes on its own site, or empty. */
    email: z.string().max(254).regex(/^(?:[^\s<>@,;]+@[^\s<>@,;]+\.[a-z]{2,24})?$/i),
  }).strict()).min(1).max(5),
}).strict();

export type Matches = z.infer<typeof matchesSchema>;

/** JSON with keys sorted at every level and no spaces: the engine's `cx_store.encode`. */
function canonical(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(canonical).join(',')}]`;
  if (value && typeof value === 'object') {
    return `{${Object.keys(value).sort().map((key) => `${JSON.stringify(key)}:${canonical((value as Record<string, unknown>)[key])}`).join(',')}}`;
  }
  return JSON.stringify(value);
}

/** The engine's `reviewed_page_digest`: the page the founder sees, and with matches the prospects and draft too. */
export function reviewedDigest(product: string, site: string, read: FirstRead, matches?: Matches) {
  const findings = read.findings.map(({ detail, headline, label, sources }) => ({
    detail, headline, label, sources: sources.map(({ href, label }) => ({ href, label })),
  }));
  return createHash('sha256').update(canonical({ product, read: { findings, on: read.on }, site, ...(matches ? { matches } : {}) })).digest('hex');
}

/** The first email to one business, as the engine composes it (`first_move.personal`): its line from that business's
 *  page after the greeting, or first when the draft has none. */
export function personalEmail(body: string, opening = '') {
  if (!opening.trim()) return body;
  const lines = body.split('\n');
  return lines[0]?.trimEnd().endsWith(',') ? [lines[0], '', opening.trim(), ...lines.slice(1)].join('\n') : [opening.trim(), '', ...lines].join('\n');
}
export type TractionInvitation = {
  firstName: string; product: string; welcome: string; contact?: ContactPrefill;
  /** Who the product is for, in the invitation email's own words ("the small teams it’s made for"). */
  audience?: string;
  read?: FirstRead;
  /** Potential customers found for the product before sign-up (`matches_v1`). */
  matches?: Matches;
  readDigest?: string;
  /** The app's own address, https only. With it, the page reads the app when the founder lands (Traction's site read). */
  url?: string;
  /** Opaque per-person analytics reference (`c-` and eight hex digits); never a name. */
  ref?: string;
  /** Which page this invitation shows, for comparing versions fairly. */
  variant: string;
  /** Which wording of the invitation email led here (`personal_invitation_v4`), so the mail's versions compare too. */
  mail?: string;
};

const optional = {
  audience: text(80).optional(),
  read: readSchema.optional(),
  matches: matchesSchema.optional(),
  url: z.string().url().max(300).refine((href) => href.startsWith('https://'), 'https only').optional(),
  ref: z.string().regex(/^c-[a-f0-9]{8}$/).optional(),
  variant: z.string().regex(/^[a-z0-9_]{1,40}$/).optional(),
  mail: z.string().regex(/^[a-z0-9_]{1,40}$/).optional(),
};

/**
 * The page a founder's app address shows today. A version this code no longer renders cannot be named by an entry
 * written before the change: its events would be counted under words nobody saw.
 */
export const LIVE_READ = 'live_read_v2';
/** The trial-led page: who Traction found for the product, then the door to the board that holds them. */
export const MATCHES = 'matches_v1';
const SUPERSEDED = new Set(['live_read_v1']);

/** Reviewed invitation details only. This registry never grants access to a Traction account. */
export async function tractionInvitation(token: string): Promise<TractionInvitation | undefined> {
  noStore();
  const path = process.env.TRACTION_INVITATIONS_FILE;
  if (!path || !/^[a-f0-9]{64}$/.test(token)) return;
  try {
    const entries: unknown = JSON.parse(await readFile(path, 'utf8'));
    if (!entries || typeof entries !== 'object' || Array.isArray(entries)) return;
    const key = createHash('sha256').update(token).digest('hex');
    const value = (entries as Record<string, unknown>)[key];
    return parseInvitation(value);
  } catch { return; }
}

/** Older entries carry only the welcome fields; an invalid optional field is dropped, never shown half-checked. */
export function parseInvitation(value: unknown): TractionInvitation | undefined {
  if (!value || typeof value !== 'object') return;
  const { firstName, product, welcome, contact, ...rest } = value as Record<string, unknown>;
  if (typeof firstName !== 'string' || !firstName || firstName.length > 80
    || typeof product !== 'string' || !product || product.length > 120
    || typeof welcome !== 'string' || !welcome || welcome.length > 600) return;
  const prefill = contactPrefillSchema.safeParse(contact ?? {});
  const field = <K extends keyof typeof optional>(key: K) => {
    const parsed = optional[key].safeParse(rest[key]);
    return parsed.success ? parsed.data as z.infer<(typeof optional)[K]> : undefined;
  };
  const read = field('read');
  const url = field('url');
  const named = field('variant');
  const found = named === MATCHES;
  const curated = named === 'reviewed_read_v1' || found;
  const onOpen = named === 'first_read_on_open_v1';
  const matches = found ? field('matches') : undefined;
  if (found && !matches) return;
  if (onOpen && (!url || !field('ref') || rest.read !== undefined || new URL(url).search || new URL(url).hash || new URL(url).port || new URL(url).username || new URL(url).password)) return;
  if (curated && (!read || !url || !field('ref') || read.findings.some((f, i) => f.label !== ['Strength', 'In the way', 'Next customer move'][i]))) return;
  return {
    firstName, product, welcome, contact: prefill.success ? prefill.data : undefined,
    audience: field('audience'), read, url, ref: field('ref'), ...(matches ? { matches } : {}),
    ...(onOpen && url ? { readDigest: createHash('sha256').update(JSON.stringify({ mode: 'on_open', product, site: url })).digest('hex') } : {}),
    ...(curated && url && read ? { readDigest: reviewedDigest(product, url, read, matches) } : {}),
    variant: named && !SUPERSEDED.has(named) ? named : url ? LIVE_READ : read ? 'first_read_v1' : 'proposition_v1',
    mail: field('mail'),
  };
}
