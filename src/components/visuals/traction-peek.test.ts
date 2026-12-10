import { existsSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import articles from '@/data/articles.json';
import articlesFr from '@/data/articles.fr.json';
import { peekSets } from './TractionPeek';

const publicFile = (url: string) => path.resolve(__dirname, '../../../public', url.replace(/^\//, ''));
const english = (articles as { slug: string; proof: { url?: string }; visualization?: { download?: string } }[]).find((entry) => entry.slug === 'agent-driven-ui-intelligence-and-action')!;
const french = (articlesFr as { translationOf: string; proof: { url?: string }; visualization?: { download?: string } }[]).find((entry) => entry.translationOf === 'agent-driven-ui-intelligence-and-action')!;

describe('Traction peek figure', () => {
  it('shows the same screenshots in the same order in both languages', () => {
    expect(peekSets.fr.steps.map((step) => step.id)).toEqual(peekSets.en.steps.map((step) => step.id));
    for (const lang of ['en', 'fr'] as const) for (const step of peekSets[lang].steps) expect(step.src).toBe(`/articles/traction-peek/${lang}/${step.id}.webp`);
  });

  it('shows the real board path and never the retired name', () => {
    for (const set of Object.values(peekSets)) {
      for (const step of set.steps) expect(step.path).toMatch(/^\/app\/hyperdrift(\/|$)/);
      expect(JSON.stringify(set)).not.toMatch(/orchestra/i);
    }
  });

  it('offers each language its own composer screenshot as the proof and the download', () => {
    expect(english.proof.url).toBe('/articles/traction-peek/en/composer.webp');
    expect(english.visualization?.download).toBe('/articles/traction-peek/en/composer.webp');
    expect(french.proof.url).toBe('/articles/traction-peek/fr/composer.webp');
    expect(french.visualization?.download).toBe('/articles/traction-peek/fr/composer.webp');
  });

  // Release gates: these fail until the screenshots are captured and the captions are final.
  it('has every screenshot it names', () => {
    const missing = Object.values(peekSets).flatMap((set) => set.steps.map((step) => step.src)).filter((src) => !existsSync(publicFile(src)));
    expect(missing).toEqual([]);
  });

  it('carries final captions and alt texts', () => {
    const drafts = Object.values(peekSets).flatMap((set) => set.steps.flatMap((step) => [step.alt, step.text])).filter((text) => /PLACEHOLDER|À FINALISER/.test(text));
    expect(drafts).toEqual([]);
  });
});
