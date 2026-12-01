'use client';
import { useEffect, useState, type ReactNode } from 'react';
import { TractionStartLink } from '@/components/TractionStartLink';
import type { LiveRead } from '@/lib/traction-read';

const LABELS = ['Strength', 'In the way', 'Next customer move'] as const;
const EVERY_MS = 2000;
const GIVE_UP_AFTER = 180; // six minutes: a read takes one or two

const Check = () => <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true"><path d="M2.5 6.4 5 8.7l4.5-5.4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>;

/**
 * An invited founder's first read, made while they look: their site's own name and line, each page as it is read,
 * then the three findings in place of their outlines. Once they are ready, one line of each comes before the door
 * and the findings in full after it. The page asks with its token; the address never leaves the server.
 */
export function TractionLiveRead({ token, product, host, initial, door, reviewedHref }: { token: string; product: string; host: string; initial?: LiveRead; door: ReactNode; reviewedHref?: string | undefined }) {
  const [live, setLive] = useState<LiveRead | undefined>(initial);
  const [attempt, setAttempt] = useState(0);
  const done = live?.state === 'ready' || live?.state === 'failed';

  useEffect(() => {
    if (done) return;
    let stopped = false;
    let tries = 0;
    let timer: ReturnType<typeof setTimeout>;
    const ask = async () => {
      tries += 1;
      try {
        const response = await fetch('/api/traction/read', { method: 'POST', body: token, cache: 'no-store' });
        if (response.ok) {
          const next = await response.json() as LiveRead;
          if (stopped) return;
          setLive(next);
          if (next.state === 'ready' || next.state === 'failed') return;
        }
      } catch { /* the next ask tries again */ }
      if (stopped) return;
      if (tries < GIVE_UP_AFTER) timer = setTimeout(ask, EVERY_MS);
      else setLive({ state: 'failed', reading: [] });
    };
    timer = setTimeout(ask, initial ? EVERY_MS : 0);
    return () => { stopped = true; clearTimeout(timer); };
  }, [done, initial, token, attempt]);

  const read = live?.read;
  const readyDoor = reviewedHref ? live?.digest && <div id="your-board" data-start="" data-placement="invitation_door" data-journey="contact">
    <TractionStartLink href={reviewedHref} invite={token} readDigest={live.digest}>Open {product}’s board →</TractionStartLink>
    <p>Your board opens with this read. The seven-day trial needs no payment.</p>
  </div> : door;
  if (reviewedHref && live?.state === 'failed') return <section id="read" data-live="failed">
    <p role="status">The first read of {host} could not be completed.</p>
    <button onClick={() => { setLive(undefined); setAttempt(n => n + 1); }}>Check again</button>
  </section>;
  if (live?.state === 'failed') {
    return <>{door}<section id="read" data-journey="read" data-live="failed" aria-label={`First impression of ${product}`}>
      <p data-read-note="">{live.blocked ? `${host} didn’t let us read it just now. Your board reads it again when it opens.` : 'We couldn’t finish the read just now. Your board makes it again when it opens.'}</p>
    </section></>;
  }
  return <>{read && <ol data-summary="">{read.findings.map((finding, index) => <li key={LABELS[index]}><p>{LABELS[index]}</p><p>{finding.headline}</p></li>)}</ol>}
  {readyDoor}
  <section id="read" data-journey="read" data-live={read ? 'ready' : 'reading'} aria-label={`First impression of ${product}`} aria-busy={!read}>
    {!read && <div data-reading="">
      <p data-site=""><strong>{live?.site?.title || host}</strong>{live?.site?.description && <span>{live.site.description}</span>}</p>
      <ul aria-label={`Pages read on ${host}`}>
        {(live?.reading ?? []).map((path) => <li key={path}><Check /><span>{path}</span></li>)}
        <li data-now="" aria-label="Reading"><span data-dot="" /></li>
      </ul>
    </div>}
    <ol>{LABELS.map((label, index) => {
      const finding = read?.findings[index];
      return <li key={label} data-pending={finding ? undefined : ''}>
        <p>{label}</p>
        <div>{finding ? <>
          <h2>{finding.headline}</h2>
          <p>{finding.detail}</p>
          {finding.sources.length > 0 && <p data-sources="">Read on {finding.sources.map((item, i) => <span key={item.href}>{i > 0 && ' · '}<a href={item.href} rel="noopener noreferrer" target="_blank">{item.label}</a></span>)}</p>}
        </> : <><span data-line="" /><span data-line="" data-short="" /></>}</div>
      </li>;
    })}</ol>
    <p role="status" data-sr-only="">{read ? `First impression of ${product} ready.` : ''}</p>
  </section></>;
}
