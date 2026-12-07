import posthog from 'posthog-js';
import { flagVariant, heroFlag, heroKey, heroVariant, heroWaitMs, type HeroVariant } from '@/site/traction/hero';
import { trackEvent } from './analytics';
import { visitorSession } from './campaign';

declare global { interface Window { __tractionHero?: (variant: HeroVariant) => boolean } }

/**
 * Assigns the /traction hero from PostHog's flag and counts the exposure. The flag request carries the project token,
 * the tab's random visitor token and the flag's key, never the page address. Anything short of an answer in time,
 * including a missing flag, leaves the page on control and counts nothing.
 */
export async function assignTractionHero(measured: boolean) {
  const take = window.__tractionHero;
  if (!take || window.location.pathname !== '/traction') return;
  if (!measured) { take('control'); return; }
  let variant: HeroVariant | undefined;
  try { variant = heroVariant(sessionStorage.getItem(heroKey)); } catch { /* Storage may be unavailable. */ }
  if (!variant) {
    try {
      const response = await fetch('/ingest/flags?v=2', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, cache: 'no-store', signal: AbortSignal.timeout(heroWaitMs - 200),
        body: JSON.stringify({ token: process.env.NEXT_PUBLIC_POSTHOG_KEY, distinct_id: visitorSession(), flag_keys: [heroFlag] }),
      });
      variant = response.ok ? flagVariant(await response.json()) : undefined;
    } catch { variant = undefined; }
    if (variant) try { sessionStorage.setItem(heroKey, variant); } catch { /* The next view asks again. */ }
  }
  if (!variant) { take('control'); return; }
  if (!take(variant)) return;
  posthog.register({ [`$feature/${heroFlag}`]: variant });
  trackEvent('$feature_flag_called', { $feature_flag: heroFlag, $feature_flag_response: variant });
}
