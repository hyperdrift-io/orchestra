import { describe, expect, it } from 'vitest';
import { de } from './french';
import { invitationWords } from '@/data/traction-invitation-copy';

describe('French "de" before a name', () => {
  it('elides before a vowel, accented or not, and an h before a vowel', () => {
    for (const name of ['Exemple', 'exemple', 'Atlas', 'IBM', 'Uber', 'Écho', 'Île', 'Œuvre', 'Hyperdrift', 'Hôtelia', 'Yvelines'])
      expect(de(name)).toBe(`d’${name}`);
  });

  it('keeps "de" before a consonant, an initialism read as letters and a y before a vowel', () => {
    for (const name of ['VenueBook', 'Traction', 'HD', 'Yahoo', 'Yelp', '3M'])
      expect(de(name)).toBe(`de ${name}`);
  });

  it('elides in every French invitation sentence that names the product', () => {
    const fr = invitationWords('fr');
    expect(fr.open('Exemple')).toBe('Ouvrir le tableau d’Exemple →');
    expect(fr.open('VenueBook')).toBe('Ouvrir le tableau de VenueBook →');
    const sentences = Object.values(fr).filter((word): word is (...a: string[]) => string => typeof word === 'function')
      .map((word) => word('Exemple', 'Exemple', 'les petites équipes'));
    expect(sentences.join(' ')).not.toMatch(/\bde Exemple\b/);
    expect(sentences.filter((sentence) => sentence.includes('d’Exemple'))).toHaveLength(8);
  });
});
