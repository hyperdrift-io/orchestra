import {describe,expect,it} from 'vitest';
import {tractionHtml} from './render';
import {panels} from './routes';

describe('Customer search', () => {
  it('keeps prospect research and excludes the retired recruitment example in both languages', () => {
    for (const lang of ['en','fr'] as const) {
      const page = tractionHtml('how-it-works',lang);
      const search = page.split('id="workflow-customers">')[1].split('</article>')[0];
      expect(search).toContain('data-watch-chapter="customers"');
      expect(search).toContain(lang==='fr'?'Recherche de clients':'Customer research');
      expect(page).not.toMatch(/buyer-introduction|hotel group|groupe hôtelier/i);
      expect(page).not.toContain('/traction/investors');
      expect(page).not.toContain('data-copy-trial');
    }
    expect(Object.values(panels)).not.toContain('/traction/investors');
  });
});
