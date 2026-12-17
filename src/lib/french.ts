const vowel = /^[aeiouœæ]/;

/**
 * French "de" before a name: "d’Exemple", "de VenueBook". Spelling can't tell a mute h from an aspirated one, so an h
 * before a vowel elides, as the site writes "d’Hyperdrift"; an initialism read letter by letter, such as HD, keeps "de".
 * A y elides only before a consonant ("d’Yvelines", "de Yahoo").
 */
export function de(name: string): string {
  const start = name.trim().normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
  const elides = vowel.test(start) || /^h[aeiouyœæ]/.test(start) || /^y[b-df-hj-np-tv-z]/.test(start);
  return elides ? `d’${name}` : `de ${name}`;
}
