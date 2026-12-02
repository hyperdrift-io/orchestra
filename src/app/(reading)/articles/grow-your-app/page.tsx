import type { Metadata } from 'next/types';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { ArticleTags } from '@/components/ArticleTags';
import { ArticleFirstRead } from '@/components/ArticleFirstRead';
import { TractionJobClip } from '@/components/TractionJobClip';
import { after, howItWorksHref } from '@/data/traction-features';
import { tour } from '@/data/traction-tour';
import { visibleArticles, isArticlePreview } from '@/lib/article-catalogue';
import { collectionJsonLd } from '@/lib/articles';
import { articleSeries } from '@/lib/article-series';
import { tagsOf } from '@/lib/article-tags';
import { websiteOpenGraph } from '@/lib/share-metadata';

const title = 'How can I grow my app?';
const description = 'Make your app easy to find, understand and start using, then learn from what people do. For a small team with a web app, that’s six jobs, best run as one system.';
const url = `https://hyperdrift.io${articleSeries['grow-your-app'].href}`;

export const metadata: Metadata = {
  title, description,
  alternates: { canonical: articleSeries['grow-your-app'].href },
  robots: isArticlePreview() ? { index: false, follow: false } : undefined,
  openGraph: { ...websiteOpenGraph, title, description, url },
};

/** The six jobs follow Traction's steps (`src/data/traction-features.ts`), each with its step's id; each part of the
 * series takes one in depth. Under each answer, folded until the reader opens it, Traction does the job: its chapter of the film, or for Results, which
 * the film does not show yet, a labelled illustration of the Analytics line. */
const jobs = [
  ['read', 'Why isn’t anyone signing up?', 'Open your app as a stranger would: the home page, the first screen after sign-up, the pricing page if you have one. Note what tells them what it does, what makes them hesitate and what they’re asked to do next. Fix what’s in the way before you send anyone there.'],
  ['customers', 'How do I find my first users?', 'Describe the people who have the problem your app solves, then find a few by name, each with public evidence that they have it: a post, a job advert, a review. Keep the list short enough to explain.'],
  ['email', 'What do I say to them?', 'Write to one person about their situation, in your own words: why you’re writing to them, what your app could change for them and one easy next step. Only a reply tells you they’re interested.'],
  ['plan', 'What should I focus on?', 'Choose one outcome and a date, for example ten people using your app every week by the end of next month. Pick the few pieces of work that move it and put the rest aside until it’s done.'],
  ['market', 'How do I know if I have product-market fit?', 'Watch what people do. They come back without being prompted and tell others. Ask them how they’d feel if they could no longer use it. In Sean Ellis’s test, 40% answering “very disappointed” is a sign of fit. Read the market around you too: what competitors launch and what people ask for in public. If those signs stay weak, change who you serve or what you offer.'],
  ['results', 'How do I know what worked?', 'From the first day, record where each visitor, trial and paying customer came from, and match it to the work you did. Then you can repeat what brought customers and stop what didn’t.'],
] as const;

const results = after.find((step) => step.id === 'results')!;
/** Invented weekly visitors and three initiatives, to show the shape of Traction's Analytics line. Not a result. */
const visits = [12, 14, 13, 15, 31, 28, 26, 27, 29, 33, 47, 52, 50, 55];
const initiatives = [{ week: 4, name: 'Article' }, { week: 7, name: 'Outreach' }, { week: 10, name: 'New home page' }];

function ResultsSketch() {
  const x = (week: number) => 20 + week * (560 / (visits.length - 1));
  const y = (count: number) => 170 - count * 2.3;
  return <figure data-job-clip="" data-job-sketch="">
    <div data-job-picture="">
      <svg viewBox="0 0 600 200" role="img" aria-label="Illustration: weekly visitors rise after an article and again after a new home page; outreach leaves them flat.">
        <line x1="20" y1="170" x2="580" y2="170" data-axis="" />
        {initiatives.map((item) => <g key={item.name}><line x1={x(item.week)} y1="14" x2={x(item.week)} y2="170" data-marker="" /><text x={x(item.week) + 6} y="24">{item.name}</text></g>)}
        <polyline points={visits.map((count, week) => `${x(week)},${y(count)}`).join(' ')} data-line="" />
        {visits.map((count, week) => <circle key={week} cx={x(week)} cy={y(count)} r="4" data-point=""><title>{`Week ${week + 1}: ${count} visitors`}</title></circle>)}
        <text x="20" y="192">Weekly visitors</text>
      </svg>
    </div>
    <p>{results.text}</p>
    <small>Illustration, not a result · Analytics runs today on Traction’s own board · <a href={`${howItWorksHref}#results`}>How this step works</a></small>
  </figure>;
}

export default function GrowYourAppSeries() {
  const articles = visibleArticles().filter((article) => article.series === 'grow-your-app').sort((a, b) => (a.seriesOrder ?? 0) - (b.seriesOrder ?? 0));
  if (!articles.length) notFound();
  return <section id="articles" data-series-hub="" aria-labelledby="articles-title">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: collectionJsonLd(title, description, url, articles) }} />
    <header><p>{articleSeries['grow-your-app'].name}</p>{isArticlePreview() && <small>Editorial preview · publication pending</small>}<h1 id="articles-title">{title}</h1><p>Make it easy for the right people to find your app, understand it and start using it, then learn from what they do. For a small team with a web app, that’s six jobs: see your app as a new customer does, find people it could help, write to them, choose one goal, read your market and learn what worked. They work best as one system, where each job uses what the others learned about your customers.</p><a href={`/articles/${articles[0].slug}`}>Read why growth is the hard part →</a></header>
    <section id="jobs" aria-labelledby="jobs-title"><p>The short answers</p><h2 id="jobs-title">Six jobs that grow an app</h2><p>Each answer says what to do. Open the line under it to see how Traction does that job for you.</p><dl>
      {jobs.map(([id, question, answer]) => <div key={id} id={`job-${id}`}><dt>{question}</dt><dd><p>{answer}</p><details data-job-more=""><summary><span aria-hidden="true">{id === 'results' ? '◆' : '▶'}</span><b>{id === 'results' ? 'Or see how Traction does it' : 'Or watch Traction do it'}</b><small>{id === 'results' ? results.title : tour.chapters.find((chapter) => chapter.id === id)!.title}</small></summary>{id === 'results' ? <ResultsSketch /> : <TractionJobClip id={id} />}</details></dd></div>)}
    </dl></section>
    <section id="parts" aria-labelledby="parts-title"><p>The series</p><h2 id="parts-title">Each job in depth</h2><p>Each part takes one question and answers it with the best evidence we can find. Parts appear here as they’re published.</p></section>
    <ol>{articles.map((article) => <li key={article.slug} data-with-artwork={article.heroImage ? '' : undefined}>{article.heroImage && <Image data-index-artwork="" {...article.heroImage} alt={article.heroImage.alt} sizes="(max-width: 700px) calc(100vw - 3rem), (max-width: 1000px) 25vw, 270px" />}<div><p>Part {article.seriesOrder} · {article.topic}</p><h2><a href={`/articles/${article.slug}`}>{article.title}</a></h2><p>{article.excerpt}</p><ArticleTags tags={tagsOf(article)} /></div><a href={`/articles/${article.slug}`} aria-label={`Read ${article.title}`}>Read →</a></li>)}</ol>
    <section aria-labelledby="hub-first-read"><p>Traction is a growth team for your app. Its agents do these six jobs with you on one board, and nothing reaches a customer without your click. It starts with the first job.</p>
      <ArticleFirstRead id="hub-first-read" title="See your app as a new customer does" invite="Enter your app’s address. Traction reads its public pages now and tells you what works, what’s in the way and the move to make first." />
    </section>
    <footer><a href="/articles">← All articles</a></footer>
  </section>;
}
