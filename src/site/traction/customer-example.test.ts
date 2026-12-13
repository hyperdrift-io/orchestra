import {describe,expect,it} from 'vitest';
import {tractionHtml} from './render';
import {panels} from './routes';

describe('Customer introductions', () => {
  it('keeps customer introductions inside the customer search in both languages', () => {
    for (const lang of ['en','fr'] as const) {
      const page = tractionHtml('how-it-works',lang);
      const search = page.split('id="workflow-customers">')[1].split('</article>')[0];
      expect(search).toContain('id="buyer-introduction"');
      expect(search).toContain(lang==='fr'?'Exemple fictif':'Illustrative example');
      expect(search).toContain(lang==='fr'?'groupe hôtelier':'hotel group');
      expect(page).not.toContain('/traction/investors');
      expect(page).not.toContain('data-copy-trial');
    }
    expect(Object.values(panels)).not.toContain('/traction/investors');
  });
});
