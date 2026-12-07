import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {describe,expect,it} from 'vitest';
import {contactMetadata} from '@/components/ContactPage';
import Missing from './[[...missing]]/page';
import FrenchNotFound from './not-found';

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
});
