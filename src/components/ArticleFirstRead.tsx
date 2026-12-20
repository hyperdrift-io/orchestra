import Script from 'next/script';
import { startHref } from '@/data/traction-offer';
import messages from '@/site/traction/messages.json';

type Props = { id: string; title: string; invite?: string };

/**
 * The door at the end of a growth-series part or an article with `door: 'first-read'`: the reader's own app, read by Traction while they look, then the board
 * that opens on that read. Same form contract and script as the Traction tab; `article_door` keeps its clicks apart.
 */
export function ArticleFirstRead({ id, title, invite }: Props) {
  return <div data-first-read="">
    <h2 id={id}>{title}</h2>
    {invite && <p>{invite}</p>}
    <form className="app-read" data-app-read="" action={startHref()} method="get" aria-labelledby={id}>
      <div>
        <input name="app" aria-label="Your app’s address" type="text" inputMode="url" autoComplete="url" autoCapitalize="none" spellCheck={false} placeholder="yourapp.com" required minLength={4} maxLength={300} />
        <button className="btn primary" type="submit">Read my app →</button>
      </div>
    </form>
    <p className="small" data-trial-line="">{messages.trialTerms.en}</p>
    <div className="app-read-result" data-app-read-result="" data-placement="article_door" role="status" aria-live="polite" hidden />
    <Script src="/assets/traction-site-read.js?v=3" strategy="afterInteractive" />
  </div>;
}
