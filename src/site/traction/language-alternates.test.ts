import {describe,expect,it} from 'vitest';
import sitemap from '@/app/sitemap';
import {GET} from '@/app/llms.txt/route';
import {contactMetadata} from '@/components/ContactPage';
import {metadata as privacy} from '@/app/(reading)/privacy/page';
import {metadata as confidentialite} from '@/app/(fr)/fr/confidentialite/page';
import {tractionMetadata} from './TractionPage';
import {translatedPages} from './routes';

describe('translated pages', () => {
  it('name each other and English as x-default, from either language', () => {
    for (const meta of [tractionMetadata('traction','fr'),tractionMetadata('traction','en'),contactMetadata('fr'),privacy,confidentialite]) {
      expect(meta.alternates?.languages).toMatchObject({'x-default':expect.stringMatching(/^\/(traction|contact|privacy)$/)});
    }
    expect(tractionMetadata('traction','fr').alternates).toEqual({canonical:'/fr/traction',languages:{en:'/traction',fr:'/fr/traction','x-default':'/traction'}});
    expect(confidentialite.alternates?.canonical).toBe('/fr/confidentialite');
    expect(tractionMetadata('partnership','fr').openGraph).toMatchObject({locale:'fr_FR',alternateLocale:['en_GB']});
  });

  it('list both languages in the sitemap and every French page in llms.txt', async () => {
    const entries = sitemap();
    expect(translatedPages).toHaveLength(6);
    for (const [en,fr] of translatedPages) {
      for (const path of [en,fr]) {
        const entry = entries.find(item=>item.url==='https://hyperdrift.io'+path);
        expect(entry?.alternates?.languages, path).toEqual({en:'https://hyperdrift.io'+en,fr:'https://hyperdrift.io'+fr,'x-default':'https://hyperdrift.io'+en});
      }
    }
    const llms = await GET().text();
    for (const [,fr] of translatedPages) expect(llms).toContain(`](https://hyperdrift.io${fr}): `);
  });
});
