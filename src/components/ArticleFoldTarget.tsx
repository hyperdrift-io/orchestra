'use client';

import { useEffect } from 'react';

/** Reveal a linked passage after hydration, including when the browser restored a closed fold. */
export function ArticleFoldTarget() {
  useEffect(() => {
    function reveal() {
      const target = document.getElementById(location.hash.slice(1));
      const fold = target?.closest<HTMLDetailsElement>('details[data-technical-note]');
      if (!target || !fold || fold.open) return;
      fold.open = true;
      target.scrollIntoView({ block: 'start', behavior: 'instant' });
    }
    reveal();
    window.addEventListener('hashchange', reveal);
    return () => window.removeEventListener('hashchange', reveal);
  }, []);
  return null;
}
