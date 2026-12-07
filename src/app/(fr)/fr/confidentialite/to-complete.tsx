import type {ReactNode} from 'react';

/** A fact only Yann can settle (a retention period, a provider's terms). It shows in a preview and stops a
 *  production build, so the page cannot be released while one remains. */
export function ToComplete({children}: {children: ReactNode}) {
  if (process.env.MIGRATION_PREVIEW !== 'true') throw new Error('Privacy page placeholder left in /fr/confidentialite: settle it before release.');
  return <mark data-placeholder="">[À compléter{' '}: {children}]</mark>;
}
