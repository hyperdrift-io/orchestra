'use client';

import { useState, type CSSProperties } from 'react';

/*
 * Hydra's Sentinel retrieval benchmark, 30 November 2026: 365 chunks, 41 labelled questions, the same
 * Jina v4 vectors in every store. One row per store, one dot per score on a shared MRR axis, with Hydra's
 * original setup as a fixed reference line. Dots, not bars: the axis starts at 0.5, and a bar would
 * exaggerate the gaps. Figures from Hydra's docs/bench/results.json at commit 527fb7e.
 */

type Store = 'pgvector' | 'pinecone' | 'weaviate' | 'chroma';
type Score = { mrr: number; first: number; ms: number };
type Mode = { id: string; label: string; scores: Record<Store, Score>; title: string; text: string };

const QUESTIONS = 41;
const BASELINE = 0.811;
const AXIS = { min: 0.5, max: 1 };
const ticks = [0.5, 0.6, 0.7, 0.8, 0.9, 1];

const stores: readonly { id: Store; name: string; note: string }[] = [
  { id: 'pgvector', name: 'pgvector', note: 'Postgres, local' },
  { id: 'pinecone', name: 'Pinecone', note: 'us-east-1, from London' },
  { id: 'weaviate', name: 'Weaviate', note: 'embedded, local' },
  { id: 'chroma', name: 'Chroma', note: 'local, our BM25 for hybrid' },
];

const modes: readonly Mode[] = [
  {
    id: 'dense-filters', label: 'Vectors + filters',
    scores: { pgvector: { mrr: 0.947, first: 37, ms: 0.7 }, pinecone: { mrr: 0.947, first: 37, ms: 110 }, weaviate: { mrr: 0.947, first: 37, ms: 0.6 }, chroma: { mrr: 0.947, first: 37, ms: 0.8 } },
    title: 'The same score on every store.',
    text: 'Unfiltered pgvector scored 0.785. With filters, all four stores scored 0.947 and put the same four answers in second or third place.',
  },
  {
    id: 'hybrid-filters', label: 'Hybrid + filters',
    scores: { pgvector: { mrr: 0.915, first: 34, ms: 0.9 }, pinecone: { mrr: 1, first: 41, ms: 367 }, weaviate: { mrr: 0.988, first: 40, ms: 0.5 }, chroma: { mrr: 1, first: 41, ms: 0.9 } },
    title: 'Hybrid search improved three stores.',
    text: 'Pinecone, with two indexes, and Chroma, with BM25 we wrote, ranked every answer first. Weaviate ranked 40 of 41 first in one native query. On pgvector, adding Postgres full-text ranking lowered MRR from 0.947 to 0.915.',
  },
  {
    id: 'hybrid-open', label: 'Hybrid, no filters',
    scores: { pgvector: { mrr: 0.581, first: 19, ms: 2.4 }, pinecone: { mrr: 0.789, first: 28, ms: 371 }, weaviate: { mrr: 0.753, first: 28, ms: 0.9 }, chroma: { mrr: 0.743, first: 27, ms: 1.2 } },
    title: 'Worse than where we started.',
    text: 'Without filters, keyword matches on “USDC” or “Aave” pulled in the wrong pool and old votes. Every store fell below Hydra’s original 0.811.',
  },
];

/** Position on the axis as a 0–1 fraction; the CSS insets it by the dot's radius so 1.0 stays on the track. */
const at = (value: number) => (value - AXIS.min) / (AXIS.max - AXIS.min);
const x = (value: number) => ({ '--x': at(value) }) as CSSProperties;
const ms = (value: number) => (value >= 10 ? `${Math.round(value)} ms` : `${value} ms`);

/** Four vector stores on Sentinel's 41 questions, in three retrieval modes. */
export function RetrievalBench() {
  const [modeId, setModeId] = useState('hybrid-filters');
  const mode = modes.find((entry) => entry.id === modeId) ?? modes[1];
  return <section data-visual="retrieval-bench" aria-label="Retrieval scores for pgvector, Pinecone, Weaviate and Chroma on Hydra's 41 questions">
    <header><p>HYDRA RETRIEVAL BENCHMARK / 30 NOVEMBER 2026</p><h3>Four stores, <em>one set of questions</em></h3><p>Mean reciprocal rank on 41 labelled questions: 1.0 means the right answer always came first. The dashed line is Hydra’s original setup. Pick a retrieval mode.</p></header>
    <nav aria-label="Retrieval mode">{modes.map((entry) => <button key={entry.id} type="button" aria-pressed={entry.id === mode.id} onClick={() => setModeId(entry.id)}>{entry.label}</button>)}</nav>
    <div data-plot="" style={{ '--baseline': at(BASELINE) } as CSSProperties}>
      <ol>{stores.map((store) => {
        const score = mode.scores[store.id];
        return <li key={store.id} data-store={store.id} data-chosen={store.id === 'weaviate' || undefined} title={`${store.name}: MRR ${score.mrr.toFixed(3)}, ${score.first} of ${QUESTIONS} first, median ${ms(score.ms)}`}>
          <p><strong>{store.name}</strong><small>{store.note}</small></p>
          <div data-track="" aria-hidden="true"><i style={x(score.mrr)} /></div>
          <dl>
            <div><dt>MRR</dt><dd data-mrr="">{score.mrr.toFixed(3)}</dd></div>
            <div><dt>First</dt><dd>{score.first}<span> of {QUESTIONS}</span></dd></div>
            <div><dt>Median</dt><dd>{ms(score.ms)}</dd></div>
          </dl>
        </li>;
      })}</ol>
      <div data-axis="" aria-hidden="true">{ticks.map((tick) => <span key={tick} style={x(tick)}>{tick.toFixed(1)}</span>)}<b>Hydra before · {BASELINE}</b></div>
    </div>
    <p data-outcome="" role="status"><strong>{mode.title}</strong>{mode.text}</p>
    <footer>Same 365 chunks and Jina v4 vectors in every store · Pinecone latency includes the Atlantic · Weaviate is Hydra’s default store</footer>
  </section>;
}
