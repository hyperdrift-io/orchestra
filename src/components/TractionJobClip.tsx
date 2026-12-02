'use client';

import { useEffect, useRef, useState } from 'react';
import { trackEvent } from '@/lib/analytics';
import { tour, type TourChapter } from '@/data/traction-tour';
import { howItWorksHref } from '@/data/traction-features';

/**
 * One job of the series hub, done by Traction: that job's own chapter of the film of the real app (`@/data/traction-tour`),
 * cut by a media fragment and looped between its start and the next chapter's. On a narrow screen the hub opens it under
 * the job's note (`WorkedExample`), so it plays only once the reader asks: muted, while most of it is in view, and pauses
 * when it leaves; the button pauses it. Reduced motion: nothing plays until the visitor asks, and the
 * chapter's first frame and words stand in. The film's narration runs under the picture, so the words read without
 * the picture, and the footage keeps its source line.
 */

const ends = Object.fromEntries(tour.chapters.map((chapter, index) => [chapter.id, tour.chapters[index + 1]?.start ?? tour.close]));

export function useReducedMotion() {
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

export function TractionJobClip({ id }: { id: TourChapter['id'] }) {
  const chapter = tour.chapters.find((item) => item.id === id)!;
  const start = chapter.start, end = ends[id];
  const root = useRef<HTMLElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [visible, setVisible] = useState(false);
  const [paused, setPaused] = useState<boolean | null>(null);
  const [say, setSay] = useState(-1);
  const seen = useRef(false);
  const calm = useReducedMotion();
  const stopped = paused ?? calm;
  const running = visible && !stopped;

  useEffect(() => {
    const node = root.current;
    if (!node || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.6 });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const clip = video.current;
    if (!clip) return;
    if (!running) { clip.pause(); return; }
    if (clip.currentTime < start || clip.currentTime >= end) clip.currentTime = start;
    void clip.play().catch((error: unknown) => { if (error instanceof DOMException && error.name === 'NotAllowedError') setPaused(true); });
    if (!seen.current) { seen.current = true; trackEvent('job_clip', { chapter: id }); }
    let frame = 0;
    const tick = () => {
      const t = clip.currentTime;
      if (t >= end - 0.05) clip.currentTime = start;
      root.current?.style.setProperty('--p', Math.max(0, Math.min(1, (t - start) / (end - start))).toFixed(4));
      setSay(chapter.says.reduce((found, line, index) => t >= line.at ? index : found, -1));
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [running, start, end, id, chapter]);

  const action = stopped ? tour.labels.play : tour.labels.pause;
  return <figure ref={root} data-job-clip="" data-running={running || undefined}>
    <div data-job-picture="">
      <video ref={video} muted playsInline preload="metadata" aria-label={`${chapter.name}: ${chapter.title}`} onClick={() => setPaused(!stopped)}>
        <source src={`${tour.small}#t=${start},${end}`} type="video/mp4" />
      </video>
      <button type="button" aria-label={action} title={action} onClick={() => setPaused(!stopped)}>
        <svg aria-hidden="true" viewBox="0 0 16 16" width="14" height="14">{stopped
          ? <path d="M4.5 2.4l9 5.6-9 5.6z" />
          : <path d="M4 2.5h2.6v11H4zM9.4 2.5H12v11H9.4z" />}</svg>
      </button>
      <i aria-hidden="true" />
    </div>
    <p aria-live={running ? 'off' : 'polite'}>{say >= 0 ? chapter.says[say].text : chapter.line}</p>
    <small>{tour.labels[chapter.label]} · <a href={`${howItWorksHref}#${id}`}>How this step works</a></small>
  </figure>;
}
