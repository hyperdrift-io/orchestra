import {describe,expect,it} from 'vitest';
import {tractionHtml} from './render';

describe('Traction landing page',()=>{
  for(const lang of ['en','fr'] as const) {
    it('keeps the growth promise beside the film and the campaign example on How it works in '+lang,()=>{
      const html=tractionHtml('traction',lang);
      const [landing,workflows]=html.split('id="how-it-works"');
      const promise=landing.split('class="traction-example"')[1].split('<figure')[0];
      expect(promise.replace(/<[^>]+>/g,'')).toContain(lang==='fr'
        ? 'Traction pilote votre croissance. Vous vous concentrez sur votre métier.'
        : 'Traction drives your growth. You focus on the business.');
      expect(promise).not.toContain('class="eyebrow"');
      expect(workflows).toContain(lang==='fr'?'Faut-il élargir la campagne':'Should we expand the campaign?');
      expect(html).not.toMatch(/clinic|cabinet médical|cabinets médicaux/i);
    });
    it('puts the website field before the example and film in '+lang,()=>{
      const landing=tractionHtml('traction',lang).split('id="traction"')[1].split('id="how-it-works"')[0];
      const steps=['<h1>', 'id="your-app"', 'data-app-read ', 'data-placement="traction_read"', 'id="trial"', 'class="traction-example"', '<video '];
      let previous=-1;
      for(const step of steps) {
        const index=landing.indexOf(step);
        expect(index,step).toBeGreaterThan(previous);
        previous=index;
      }
      expect(landing).toContain(lang==='fr'?'données d’exemple':'example data');
      expect(landing.indexOf('<a ')).toBeGreaterThan(landing.indexOf('id="trial"'));
    });
  }
});
