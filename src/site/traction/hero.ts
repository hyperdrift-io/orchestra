/**
 * The /traction hero experiment. Control is today's page: the story film beside the proposition. Product shows a real
 * first read where the film was, puts the address field under the proposition and offers the film below it.
 *
 * PostHog's flag `traction-hero-no-film` assigns the variant; the Growth Manager creates the flag and the experiment.
 * Without PostHog, without consent, on French pages or before the flag exists, the page is control. `?hero=product`
 * or `?hero=control` previews a variant anywhere and is never counted.
 */
export const heroFlag = 'traction-hero-no-film';
export const heroVariants = ['control', 'product'] as const;
export type HeroVariant = (typeof heroVariants)[number];
/** Session storage key holding the assigned variant, so a second view in the tab opens on it without waiting. */
export const heroKey = 'traction-hero';
/** How long the hero's media and door wait for an assignment before showing control. */
export const heroWaitMs = 1500;

export function heroVariant(value: unknown): HeroVariant | undefined {
  return heroVariants.find((variant) => variant === value);
}

/** The variant PostHog's `/flags?v=2` answer gives this flag, or nothing when the flag is missing, off or unknown. */
export function flagVariant(body: unknown): HeroVariant | undefined {
  if (!body || typeof body !== 'object') return;
  const flag = (body as { flags?: Record<string, { enabled?: unknown; variant?: unknown }> }).flags?.[heroFlag];
  return flag?.enabled === true ? heroVariant(flag.variant) : undefined;
}

/**
 * Runs as the page is parsed, before its first paint, so a preview or a known assignment shows without a swap.
 * Product moves the address field and the trial's details under the proposition, shows the first read in the film's
 * place (a phone gets the two findings it can read) and moves the film below the door. `window.__tractionHero(variant)` takes an assignment and answers whether the page shows it in
 * time to count it: once the wait runs out, or in a preview, the page stays as it is.
 */
export const heroScript = `(()=>{
const page=document.querySelector('.traction-page'),shot=document.getElementById('first-read-shot');
if(!page||!shot)return;
const offer=document.getElementById('film-offer'),hero=shot.closest('.hero'),read=document.getElementById('your-app'),door=read.querySelector('[data-app-read]').parentElement;
let shown,late=false,timer;
const show=v=>{
 clearTimeout(timer);shown=v;page.dataset.hero=v;
 if(v!=='product')return;
 hero.querySelector('.lead').after(door,document.getElementById('trial'));
 offer.querySelector('[data-film-slot]').append(hero.querySelector('.traction-film'));
 for(const s of shot.querySelectorAll('[data-srcset]'))s.srcset=s.dataset.srcset;
 const img=shot.querySelector('img');img.src=img.dataset.src;
 shot.hidden=false;offer.hidden=false;read.hidden=true;
};
const valid=v=>v==='control'||v==='product';
const preview=new URLSearchParams(location.search).get('hero');
if(valid(preview)){show(preview);window.__tractionHero=()=>false;return;}
let saved;try{saved=sessionStorage.getItem('${heroKey}')}catch(e){}
if(valid(saved))show(saved);
else if(location.hostname==='hyperdrift.io'&&navigator.doNotTrack!=='1'&&!navigator.globalPrivacyControl){
 page.dataset.hero='pending';timer=setTimeout(()=>{late=true;show('control')},${heroWaitMs});
}
window.__tractionHero=v=>{
 if(!valid(v))return false;
 if(shown===undefined){show(v);return true;}
 return !late&&shown===v;
};
})();`;

/**
 * English words only the product variant shows; the French page stays on control. The caption reuses the door's
 * approved line, the offer's heading the film's own "See Traction in action", and the film's caption its approved
 * caption (`src/data/traction-overview.ts`).
 */
export const heroCopy = {
  shotAlt: 'A first read of Yourapp on its Traction board. In the way: the home page leaves the free trial hidden. Next customer move: give the home page a direct way to try. Each finding names the page it was read on.',
  shotSource: 'One of our apps, renamed Yourapp. Details that would identify it are blurred.',
  filmOffer: 'See Traction in action',
  filmCaption: '76 seconds. Recorded in Traction, on one of our apps renamed Yourapp. Analytics shows example data.',
} as const;
