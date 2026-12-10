import type { ArticleShareLabels } from './article-experience/components';
import type { ArticleLabels } from './article-experience/model';
import { articleLabels } from './article-reading';

export type ArticleLanguage = 'en' | 'fr';

/** Reading labels for French articles; English keeps `articleLabels`. */
export const articleLabelsFr: ArticleLabels = {
  contents: 'Dans cet article', preview: 'Aperçu de la source', close: 'Fermer l’aperçu', openOriginal: 'Ouvrir l’original (nouvel onglet)',
  frameHint: 'Si la page ne s’affiche pas, utilisez Ouvrir l’original ci-dessus.', paragraphLink: 'Copier le lien vers ce paragraphe',
  sectionLink: 'Copier le lien vers cette section', copied: 'Lien copié.', manualCopy: 'Sélectionnez et copiez ce lien.', linkField: 'Lien de l’article',
};
export const readingLabels = (lang: ArticleLanguage) => lang === 'fr' ? articleLabelsFr : articleLabels;

export const shareLabels: Record<ArticleLanguage, ArticleShareLabels> = {
  en: { share: 'Share', heading: 'Share this article', copy: 'Copy link', more: 'More options', close: 'Close sharing',
    copied: 'Link copied.', manualCopy: 'Select and copy this link.', linkField: 'Article link' },
  fr: { share: 'Partager', heading: 'Partager cet article', copy: 'Copier le lien', more: 'Autres options', close: 'Fermer le partage',
    copied: 'Lien copié.', manualCopy: 'Sélectionnez et copiez ce lien.', linkField: 'Lien de l’article' },
};

/** The article page's own words. English matches the page as published; French serves /fr/articles/<slug>. */
export const articleText = {
  en: {
    collection: 'The AI-native organisation', series: 'The future of UI and accessibility', unpublished: 'Editorial preview · not yet published',
    exploreTraction: 'Explore Traction', by: 'By', minRead: 'min read', published: 'Published', updated: 'Updated', shareArticle: 'Share article ↓',
    onThisPage: 'On this page', share: 'Share', overview: 'Overview', workingExample: 'See the working example', recording: 'Recorded demonstration',
    whatNext: 'What next', readNext: 'Read next', allArticles: '← All field notes', completeSeries: '← The complete series',
    shareCard: 'Download card', sharePreview: 'Editorial preview. Public links will work once this article is published.',
    nudge: 'Pass it on', hide: 'Hide',
    saveVisual: 'Save the visual ↓', sources: 'Explanation and primary sources', testDetails: 'Test details', reviewed: 'Reviewed', illustrative: 'Illustrative design, not a client result.',
    supportingEvidence: 'Supporting evidence', evidenceSources: 'Evidence sources', builtBy: 'Built by Hyperdrift', seeTheWork: 'See the work.',
    openRecording: 'Open the recording', playRecording: 'Play the recorded demonstration', readDialogue: 'Read the dialogue and visual description',
    relatedArticle: 'Hyperdrift · related article', previewArticle: 'Hyperdrift · editorial preview',
  },
  fr: {
    collection: 'Articles autour de Traction', series: 'Articles autour de Traction', unpublished: 'Aperçu éditorial · pas encore publié',
    exploreTraction: 'Découvrir Traction', by: 'Par', minRead: 'min de lecture', published: 'Publié le', updated: 'Mis à jour le', shareArticle: 'Partager l’article ↓',
    onThisPage: 'Sur cette page', share: 'Partager', overview: 'Vue d’ensemble', workingExample: 'Voir l’exemple', recording: 'Démonstration enregistrée',
    whatNext: 'Et ensuite', readNext: 'À lire ensuite', allArticles: '← Tous les articles autour de Traction', completeSeries: '← Tous les articles autour de Traction',
    shareCard: 'Télécharger la carte', sharePreview: 'Aperçu éditorial. Les liens publics fonctionneront une fois l’article publié.',
    nudge: 'Faire circuler', hide: 'Masquer',
    saveVisual: 'Enregistrer le visuel ↓', sources: 'Explication et sources', testDetails: 'Détails du test', reviewed: 'Vérifié le', illustrative: 'Illustration, pas un résultat client.',
    supportingEvidence: 'Éléments à l’appui', evidenceSources: 'Sources des éléments', builtBy: 'Réalisé par Hyperdrift', seeTheWork: 'Voir le travail.',
    openRecording: 'Ouvrir l’enregistrement', playRecording: 'Lire la démonstration enregistrée', readDialogue: 'Lire le dialogue et la description visuelle',
    relatedArticle: 'Hyperdrift · article lié', previewArticle: 'Hyperdrift · aperçu éditorial',
  },
} as const satisfies Record<ArticleLanguage, Record<string, string>>;

/** The French page's way back: the reading list on /fr/traction, since French articles have no index of their own. */
export const frenchCollectionHref = '/fr/traction#reading';

export function articleDateLabel(value: string, lang: ArticleLanguage = 'en') {
  return new Date(value.length === 10 ? `${value}T00:00:00Z` : value).toLocaleDateString(lang === 'fr' ? 'fr-FR' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
}
