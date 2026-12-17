/** Article series: the name each part carries in its breadcrumb and JSON-LD, and the hub that lists the parts. */
export const articleSeries = {
  'ui-accessibility': { name: 'The future of UI and accessibility', href: '/articles/ui-accessibility' },
  'grow-your-app': { name: 'How to grow your app', href: '/articles/grow-your-app' },
  'local-ai': { name: 'Local AI', href: '/articles/local-ai' },
} as const;

export type ArticleSeriesId = keyof typeof articleSeries;
