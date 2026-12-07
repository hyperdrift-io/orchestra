import {existsSync} from 'node:fs';
import {describe,expect,it} from 'vitest';
import {flagVariant,heroCopy,heroFlag,heroScript,heroVariant} from './hero';
import {tractionHtml} from './render';

const start='https://traction.hyperdrift.io/start';
const tab=(html:string)=>html.slice(html.indexOf('id="traction"'),html.indexOf('id="how-it-works"'));

describe('Traction hero experiment',()=>{
  it('reads only an enabled assignment of its own flag',()=>{
    expect(flagVariant({flags:{[heroFlag]:{key:heroFlag,enabled:true,variant:'product'}}})).toBe('product');
    expect(flagVariant({flags:{[heroFlag]:{key:heroFlag,enabled:true,variant:'control'}}})).toBe('control');
    expect(flagVariant({flags:{[heroFlag]:{key:heroFlag,enabled:false,variant:null}}})).toBeUndefined();
    expect(flagVariant({flags:{[heroFlag]:{key:heroFlag,enabled:true,variant:'other'}}})).toBeUndefined();
    expect(flagVariant({flags:{}})).toBeUndefined();
    expect(flagVariant(null)).toBeUndefined();
    expect(heroVariant('product')).toBe('product');
    expect(heroVariant('PRODUCT')).toBeUndefined();
  });

  it('serves control by default and fetches nothing for the product variant until it shows',()=>{
    const html=tab(tractionHtml('traction','en',start));
    const hero=html.slice(html.indexOf('class="hero"'),html.indexOf('id="your-app"'));
    // Control's film stays in the hero; the recorded read and the film's later place are hidden.
    expect(hero).toMatch(/<figure class="traction-film">/);
    expect(hero).toMatch(/<figure class="first-read-shot" id="first-read-shot" hidden>/);
    expect(html).toMatch(/<section class="film-offer" id="film-offer" hidden>/);
    expect(hero).not.toMatch(/<img src="\/traction\/first-read/);
    expect(hero).not.toMatch(/ srcset=/);
    for (const size of ['600','800','1195','phone-504']) expect(existsSync('public/traction/first-read/yourapp-'+size+'.webp')).toBe(true);
    expect(html).not.toMatch(/<!--\/?product-->/);
    for (const words of Object.values(heroCopy)) expect(html).toContain(words);
  });

  it('keeps the French page on control alone',()=>{
    for (const panel of ['traction','how-it-works'] as const) {
      const fr=tractionHtml(panel,'fr',start);
      expect(fr).not.toMatch(/first-read-shot|film-offer|product-->|76 seconds/);
      expect(fr).not.toContain('{{');
    }
  });

  it('runs as plain script before the page paints',()=>{
    expect(()=>new Function(heroScript)).not.toThrow();
    expect(heroScript).toContain("get('hero')");
    expect(heroScript).not.toMatch(/fetch\(|posthog/i);
  });
});
