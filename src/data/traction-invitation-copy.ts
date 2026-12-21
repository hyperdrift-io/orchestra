/**
 * Every word of a personal invitation page and its live read, in the invitation's language. French is impersonal, as
 * Traction's own French: no tu or vous, no order to the reader. Its terms follow Traction's sign-up ("premier avis",
 * "clé d’accès", "tableau"), so the page and the board it opens read as one.
 */
import { de } from '@/lib/french';

export type InvitationLanguage = 'en' | 'fr';

const en = {
  htmlTitle: 'Your invitation to Traction',
  description: 'Your next step with Traction.',
  eyebrow: (product: string) => `Traction · for ${product}`,
  title: (firstName: string, product: string, audience?: string) => audience
    ? `${firstName}, let’s help ${product} reach ${audience}.`
    : `${firstName}, let’s find ${product}’s next users.`,
  leadLive: (product: string) => `The review looks at ${product}’s website through a new customer’s eyes. What works, where might they hesitate and what could you try first?`,
  leadRead: (product: string, on: string) => `We read ${product}’s website on ${on}. Here’s what works, what might put a customer off and what we’d try next.`,
  leadNone: (product: string) => `Traction reads ${product}’s website. You can then ask it to find potential customers and draft a first email for you to review.`,
  open: (product: string) => `Open ${product}’s board →`,
  doorWithApp: (product: string) => `Open your ${product} board with a passkey. Your seven-day trial needs no payment.`,
  doorWithoutApp: 'It opens as a trial board. Sign up with your name, website and email, then a passkey. The seven-day trial needs no payment.',
  doorReady: 'Your board opens with this read. The seven-day trial needs no payment.',
  readLabel: (product: string) => `First impression of ${product}`,
  readOn: 'Read on',
  findingLabel: { 'Strength': 'Strength', 'In the way': 'In the way', 'Next customer move': 'Next customer move' },
  nextTitle: 'What happens next',
  nextBoardWithApp: (product: string) => `Your board opens on this read of ${product}’s website. A passkey is the only step.`,
  nextBoardWithoutApp: (product: string) => `On your board, ask for a first impression of ${product}’s website.`,
  requestRead: 'Read my app →',
  nextSearch: 'You can correct the audience on your board. Confirm your email to run your trial search and see potential customers and a draft for each.',
  signed: (_product: string) => 'My invitation to you was drafted in Traction, the way your board will draft yours.',
  reply: 'Prefer to talk it through? Reply to Yann’s email.',
  continueLink: 'How Traction continues after the trial →',
  failedTitle: (host: string) => `The first read of ${host} could not be completed.`,
  checkAgain: 'Check again',
  blocked: (host: string) => `${host} didn’t let us read it just now. You can try again from your board.`,
  unfinished: 'We couldn’t finish the read just now. You can try again from your board.',
  pagesRead: (host: string) => `Pages read on ${host}`,
  reading: 'Reading',
  ready: (product: string) => `First impression of ${product} ready.`,
};

const fr: typeof en = {
  htmlTitle: 'Invitation à Traction',
  description: 'La prochaine étape avec Traction.',
  eyebrow: (product) => `Traction · pour ${product}`,
  title: (firstName, product, audience) => audience
    ? `${firstName}, et si ${product} touchait ${audience}\u00a0?`
    : `${firstName}, et si ${product} trouvait ses prochains utilisateurs\u00a0?`,
  leadLive: (product) => `Le premier avis lit le site ${de(product)} comme un nouveau client le découvre\u00a0: ce qui fonctionne, ce qui peut faire hésiter et la première piste à essayer.`,
  leadRead: (product, on) => `Nous avons lu le site ${de(product)} le ${on}. Voici ce qui fonctionne, ce qui peut freiner un client et la piste à essayer ensuite.`,
  leadNone: (product) => `Traction lit le site ${de(product)}, puis peut chercher des clients potentiels et préparer un premier e-mail à relire.`,
  open: (product) => `Ouvrir le tableau ${de(product)} →`,
  doorWithApp: (product) => `Le tableau ${de(product)} s’ouvre avec une clé d’accès. Essai de sept jours, sans paiement.`,
  doorWithoutApp: 'Le tableau s’ouvre en version d’essai. Nom, site et e-mail, puis une clé d’accès. Essai de sept jours, sans paiement.',
  doorReady: 'Le tableau s’ouvre avec ce premier avis. Essai de sept jours, sans paiement.',
  readLabel: (product) => `Premier avis sur ${product}`,
  readOn: 'Lu sur',
  findingLabel: { 'Strength': 'Point fort', 'In the way': 'Frein', 'Next customer move': 'Prochaine action commerciale' },
  nextTitle: 'La suite',
  nextBoardWithApp: (product) => `Le tableau ${de(product)} s’ouvre sur ce premier avis. Une clé d’accès suffit.`,
  nextBoardWithoutApp: (product) => `Un premier avis sur le site ${de(product)} peut être demandé depuis le tableau.`,
  requestRead: 'Obtenir un premier avis →',
  nextSearch: 'Le public visé peut être corrigé dans le tableau. La confirmation de l’adresse e-mail permet de lancer la recherche incluse dans l’essai et de recevoir un brouillon par prospect.',
  signed: (product) => `Cette invitation a été préparée dans Traction, comme le tableau préparera celles ${de(product)}.`,
  reply: 'Pour en parler directement, il suffit de répondre à l’e-mail de Yann.',
  continueLink: 'Traction après l’essai →',
  failedTitle: (host) => `Le premier avis sur ${host} n’a pas pu aboutir.`,
  checkAgain: 'Réessayer',
  blocked: (host) => `${host} n’a pas pu être lu pour le moment. Un nouvel essai est possible depuis le tableau.`,
  unfinished: 'La lecture n’a pas pu aboutir pour le moment. Un nouvel essai est possible depuis le tableau.',
  pagesRead: (host) => `Pages lues sur ${host}`,
  reading: 'Lecture en cours',
  ready: (product) => `Premier avis sur ${product} prêt.`,
};

export type InvitationWords = typeof en;
export const invitationWords = (language: InvitationLanguage = 'en'): InvitationWords => language === 'fr' ? fr : en;
