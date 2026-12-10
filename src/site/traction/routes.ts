export type Language = 'en' | 'fr';

const frenchPaths: Record<string,string> = {
  '/traction':'/fr/traction', '/traction/how-it-works':'/fr/traction/how-it-works',
  '/traction/partnership':'/fr/traction/partnership', '/os':'/fr/os',
  '/explore':'/fr/explore', '/contact':'/fr/contact', '/privacy':'/fr/confidentialite',
};

export function frenchHref(href:string) {
  const match = href.match(/^([^?#]*)(.*)$/);
  return match && frenchPaths[match[1]] ? frenchPaths[match[1]] + match[2] : href;
}

export function englishHref(href:string) {
  return Object.entries(frenchPaths).find(([,value])=>value===href)?.[0];
}

/** Each English page with its French translation; /explore is left out because both languages declare /os as canonical. */
export const translatedPages = Object.entries(frenchPaths).filter(([en])=>en!=='/explore') as [string,string][];

/** Canonical and hreflang for a translated page: both languages name each other, and English answers any other language. */
export function languageAlternates(englishPath:string,lang:Language) {
  const fr=frenchPaths[englishPath];
  return {canonical:lang==='fr'?fr:englishPath,languages:{en:englishPath,fr,'x-default':englishPath}};
}

export const ogLocale = {en:'en_GB',fr:'fr_FR'} as const;
export const otherLocale = (lang:Language) => [ogLocale[lang==='fr'?'en':'fr']];

export const panels = {
  traction:'/traction', 'how-it-works':'/traction/how-it-works',
  partnership:'/traction/partnership', 'hd-os-example':'/os',
} as const;
export type Panel = keyof typeof panels;
