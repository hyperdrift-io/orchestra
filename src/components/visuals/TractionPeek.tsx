'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import type { ArticleLanguage } from '@/lib/article-language';
import peek from '@/data/traction-peek.json';

/*
 * A peek into Traction: real screenshots of the Hyperdrift board, one set per language.
 * Images, captions, alt texts and board paths live in src/data/traction-peek.json.
 * Server render and no-JS readers get the first step with every step listed; with motion
 * allowed the steps advance while the figure is on screen, and stop on any choice.
 */

export type PeekStep = { id: string; rail: string; note: string; path: string; src: string; width: number; height: number; alt: string; text: string };
export type PeekSet = { label: string; railLabel: string; host: string; stage: { width: number; height: number }; steps: PeekStep[] };
export const peekSets: Record<ArticleLanguage, PeekSet> = peek;

const BEAT = 5200;

export function TractionPeek({ lang = 'en' }: { lang?: ArticleLanguage }) {
  const { label, railLabel, host, stage, steps } = peekSets[lang];
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const [chosen, setChosen] = useState(false);
  const [visible, setVisible] = useState(false);
  const [still, setStill] = useState(true);

  useEffect(() => {
    const query = matchMedia('(prefers-reduced-motion: reduce)');
    const read = () => setStill(query.matches);
    read();
    query.addEventListener('change', read);
    const section = root.current;
    const watcher = section && 'IntersectionObserver' in window ? new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.4 }) : null;
    if (section && watcher) watcher.observe(section);
    return () => { query.removeEventListener('change', read); watcher?.disconnect(); };
  }, []);

  const playing = visible && !chosen && !still;
  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => setActive((current) => (current + 1) % steps.length), BEAT);
    return () => clearInterval(timer);
  }, [playing, steps.length]);

  const step = steps[active];
  if (!step) return null;
  return <section ref={root} lang={lang} data-visual="traction-peek" data-step={step.id} data-playing={playing || undefined} aria-label={label} style={{ '--peek-steps': steps.length } as CSSProperties}>
    <ol data-peek-rail="" role="tablist" aria-label={railLabel}>
      {steps.map((item, index) => <li key={item.id} data-state={index < active ? 'done' : index === active ? 'now' : 'next'}>
        <button type="button" role="tab" aria-selected={index === active} aria-controls="peek-shot" onClick={() => { setActive(index); setChosen(true); }}>
          <span data-mark="" aria-hidden="true">{index < active ? '✓' : ''}</span>
          <strong>{item.rail}</strong>
          <small>{item.note}</small>
        </button>
      </li>)}
    </ol>

    <div data-peek-window="" id="peek-shot" role="tabpanel">
      <div data-peek-bar="" aria-hidden="true"><i /><i /><i /><span>{host}{step.path}</span></div>
      <div data-peek-stage="" style={{ aspectRatio: `${stage.width} / ${stage.height}` }}>
        {steps.map((item, index) => <img key={item.id} src={item.src} width={item.width} height={item.height} alt={index === active ? item.alt : ''} aria-hidden={index === active ? undefined : true}
          data-shot={item.id} data-on={index === active || undefined} loading={index === 0 ? 'eager' : 'lazy'} decoding="async" />)}
      </div>
    </div>

    <p data-peek-text="" aria-live="polite"><span>{String(active + 1).padStart(2, '0')} / {String(steps.length).padStart(2, '0')}</span>{step.text}</p>
  </section>;
}
