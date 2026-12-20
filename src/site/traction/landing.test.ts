import {describe,expect,it} from 'vitest';
import {tractionHtml} from './render';

describe('Traction landing page',()=>{
  for(const lang of ['en','fr'] as const) {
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
