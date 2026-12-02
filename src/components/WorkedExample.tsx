'use client';

import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { trackEvent } from '@/lib/analytics';
import { tour, type TourChapter } from '@/data/traction-tour';
import { howItWorksHref } from '@/data/traction-features';
import { TractionJobClip } from '@/components/TractionJobClip';

/**
 * The growth hub's worked example: one of our apps, renamed Yourapp, through the six jobs. Each job ends on a note of
 * what happened (`JobNote`). On a wide screen a recording beside the answers follows the reader: the chapter of the film
 * (`@/data/traction-tour`) for the job crossing the middle of the screen, muted and looped, or for Results, which the film
 * doesn't show yet, the page's labelled illustration. It plays only while in view and the button pauses it; a note's link
 * starts its chapter again. Reduced motion: the chapter's frame and words wait for the visitor. On a narrow screen there
 * is no recording beside the text: a note's link opens its chapter under it and plays it, reduced motion included.
 */

export type JobId = TourChapter['id'] | 'results';
const order: JobId[] = ['read', 'customers', 'email', 'plan', 'market', 'results'];
const chapters = tour.chapters;
const ends = Object.fromEntries(chapters.map((chapter, index) => [chapter.id, chapters[index + 1]?.start ?? tour.close])) as Record<TourChapter['id'], number>;
const chapterOf = (id: JobId) => chapters.find((chapter) => chapter.id === id);
const seconds = (chapter: TourChapter) => Math.round(ends[chapter.id] - chapter.start);

const Shared = createContext<{ wide: boolean; show: (id: JobId) => void; sketch: ReactNode }>({ wide: false, show: () => {}, sketch: null });

function useReducedMotion() {
  const [calm, setCalm] = useState(false);
  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setCalm(query.matches);
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);
  return calm;
}

function useWide() {
  const [wide, setWide] = useState(false);
  useEffect(() => {
    const query = window.matchMedia('(min-width: 1100px)');
    const update = () => setWide(query.matches);
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);
  return wide;
}

export function WorkedExample({ sketch, children }: { sketch: ReactNode; children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const wide = useWide();
  const [active, setActive] = useState<JobId>('read');
  const [cue, setCue] = useState(0);

  // The job crossing the middle of the screen is the one the recording shows.
  useEffect(() => {
    const node = root.current;
    if (!wide || !node || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) if (entry.isIntersecting) setActive(entry.target.getAttribute('data-job') as JobId);
    }, { rootMargin: '-45% 0px -45% 0px' });
    node.querySelectorAll('[data-job]').forEach((job) => observer.observe(job));
    return () => observer.disconnect();
  }, [wide]);

  useEffect(() => {
    root.current?.querySelectorAll('[data-job]').forEach((job) => job.toggleAttribute('data-active', wide && job.getAttribute('data-job') === active));
  }, [active, wide]);

  const shared = useMemo(() => ({ wide, sketch, show: (id: JobId) => { setActive(id); setCue((count) => count + 1); } }), [wide, sketch]);
  return <Shared.Provider value={shared}>
    <div ref={root} data-worked-example="">
      {children}
      {wide && <Recording active={active} cue={cue} sketch={sketch} />}
    </div>
  </Shared.Provider>;
}

function Recording({ active, cue, sketch }: { active: JobId; cue: number; sketch: ReactNode }) {
  const root = useRef<HTMLElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [visible, setVisible] = useState(false);
  const [away, setAway] = useState(false);
  const [paused, setPaused] = useState<boolean | null>(null);
  const [say, setSay] = useState(-1);
  const seen = useRef(new Set<string>());
  const calm = useReducedMotion();
  const chapter = chapterOf(active);
  const stopped = paused ?? calm;
  const running = !!chapter && visible && !away && !stopped;

  useEffect(() => {
    const node = root.current;
    if (!node || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.4 });
    observer.observe(node);
    const hidden = () => setAway(document.hidden);
    document.addEventListener('visibilitychange', hidden);
    return () => { observer.disconnect(); document.removeEventListener('visibilitychange', hidden); };
  }, []);

  // A note's link plays its chapter, even with reduced motion: the visitor asked.
  useEffect(() => { if (cue) setPaused(false); }, [cue]);

  // A new job, or the same one asked for again, shows its chapter from the start.
  useEffect(() => {
    const clip = video.current;
    if (!clip || !chapter) return;
    clip.currentTime = chapter.start;
    root.current?.style.setProperty('--p', '0');
    setSay(-1);
  }, [chapter, cue]);

  useEffect(() => {
    const clip = video.current;
    if (!clip) return;
    if (!running || !chapter) { clip.pause(); return; }
    const end = ends[chapter.id];
    void clip.play().catch((error: unknown) => { if (error instanceof DOMException && error.name === 'NotAllowedError') setPaused(true); });
    if (!seen.current.has(chapter.id)) { seen.current.add(chapter.id); trackEvent('job_clip', { chapter: chapter.id, place: 'beside' }); }
    let frame = 0;
    const tick = () => {
      const t = clip.currentTime;
      if (t >= end - 0.05 || t < chapter.start - 0.5) clip.currentTime = chapter.start;
      root.current?.style.setProperty('--p', Math.max(0, Math.min(1, (t - chapter.start) / (end - chapter.start))).toFixed(4));
      setSay(chapter.says.reduce((found, line, index) => t >= line.at ? index : found, -1));
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [running, chapter, cue]);

  const action = stopped ? tour.labels.play : tour.labels.pause;
  return <aside ref={root} id="worked-recording" data-recording="" data-running={running || undefined} aria-label="The recording for the job you’re reading">
    <p>Job {order.indexOf(active) + 1} of 6 · {chapter?.name ?? 'Results'}</p>
    <figure data-job-clip="" hidden={!chapter}>
      <div data-job-picture="">
        <video ref={video} muted playsInline preload="metadata" poster={tour.poster} aria-label={chapter ? `${chapter.name}: ${chapter.title}` : undefined} onClick={() => setPaused(!stopped)}>
          <source src={tour.small} type="video/mp4" />
        </video>
        <button type="button" aria-label={action} title={action} onClick={() => setPaused(!stopped)}>
          <svg aria-hidden="true" viewBox="0 0 16 16" width="14" height="14">{stopped
            ? <path d="M4.5 2.4l9 5.6-9 5.6z" />
            : <path d="M4 2.5h2.6v11H4zM9.4 2.5H12v11H9.4z" />}</svg>
        </button>
        <i aria-hidden="true" />
      </div>
      {chapter && <>
        <p aria-live={running ? 'off' : 'polite'}>{say >= 0 ? chapter.says[say].text : chapter.line}</p>
        <small>{tour.labels[chapter.label]} · <a href={`${howItWorksHref}#${chapter.id}`}>How this step works</a></small>
      </>}
    </figure>
    {!chapter && sketch}
  </aside>;
}

/** A job's note: what happened when Traction did it, and a link to the recording. */
export function JobNote({ id, where, children }: { id: JobId; where: string; children: ReactNode }) {
  const { wide, show, sketch } = useContext(Shared);
  const [open, setOpen] = useState(false);
  const chapter = chapterOf(id);
  const offer = chapter ? `Watch the ${seconds(chapter)} seconds` : 'See the sketch';
  const inline = open && !wide;
  return <>
    <p data-job-note=""><b>{where}</b> {children}{' '}
      <button type="button" aria-label={`${offer}: ${chapter?.name ?? 'Results'}`} aria-expanded={wide ? undefined : inline} aria-controls={wide ? 'worked-recording' : undefined}
        onClick={() => { if (wide) show(id); else setOpen(!open); }}>{offer}</button>
    </p>
    {inline && (chapter ? <TractionJobClip id={chapter.id} /> : sketch)}
  </>;
}
