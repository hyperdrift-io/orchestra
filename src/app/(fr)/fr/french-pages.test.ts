import {readFileSync} from 'node:fs';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {afterEach,describe,expect,it} from 'vitest';
import {contactMetadata} from '@/components/ContactPage';
import Privacy from './confidentialite/page';
import Missing from './[[...missing]]/page';
import FrenchNotFound from './not-found';

const preview = process.env.MIGRATION_PREVIEW;
afterEach(() => { process.env.MIGRATION_PREVIEW = preview; });

describe('French pages', () => {
  it('shares /fr/contact as a French Traction card', () => {
    const fr = contactMetadata('fr'), en = contactMetadata('en');
    expect(fr.openGraph?.locale).toBe('fr_FR');
    expect(en.openGraph?.locale).toBe('en_GB');
    const [image] = (fr.openGraph?.images ?? []) as {url:string;alt:string}[];
    expect(image.url).toContain('/brand/traction/og-dark.jpg');
    expect(image.alt).toContain('voile');
    expect(fr.twitter?.images).toEqual([image]);
  });

  it('answers an unknown French address with the French not-found page', () => {
    expect(() => Missing()).toThrow();
    const html = renderToStaticMarkup(createElement(FrenchNotFound));
    expect(html).toContain('Page introuvable');
    expect(html).toContain('href="/fr/traction"');
  });

  it('shows the privacy placeholders in a preview and refuses to render them for release', () => {
    process.env.MIGRATION_PREVIEW = 'true';
    const html = renderToStaticMarkup(createElement(Privacy));
    expect(html).toContain('security@hyperdrift.io');
    const left = (html.match(/À compléter/g) ?? []).length;
    const source = readFileSync('src/app/(fr)/fr/confidentialite/page.tsx', 'utf8');
    expect(left).toBe((source.match(/<ToComplete>/g) ?? []).length);
    process.env.MIGRATION_PREVIEW = 'false';
    if (left) expect(() => renderToStaticMarkup(createElement(Privacy))).toThrow(/placeholder/);
    else expect(renderToStaticMarkup(createElement(Privacy))).toContain('Confidentialité');
  });
});
