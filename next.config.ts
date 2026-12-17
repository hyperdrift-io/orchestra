import type { NextConfig } from 'next';

const config: NextConfig = {
  reactStrictMode: true,
  // Bake the hold into the preview artifact; dropping a runtime flag cannot enable writes.
  env: {
    MIGRATION_PREVIEW: process.env.MIGRATION_PREVIEW === 'true' ? 'true' : 'false',
    ARTICLE_PREVIEW: process.env.ARTICLE_PREVIEW === 'true' ? 'true' : 'false',
  },
  async headers() {
    return [{ source: '/traction/invitation/:token', headers: [
      { key: 'Cache-Control', value: 'private, no-store' },
      { key: 'Referrer-Policy', value: 'no-referrer' },
      { key: 'X-Robots-Tag', value: 'noindex, nofollow, noarchive' },
    ] }];
  },
  async redirects() {
    return [
      { source: '/articles/rtx-3090-windows-vs-ubuntu-blender', destination: '/articles/nvidia-blender-windows-vs-linux', permanent: true },
      { source: '/articles/used-rtx-3090-vram-test', destination: '/articles/nvidia-vram-test', permanent: true },
      { source: '/articles/rtx-3090-local-ai-windows-vs-linux', destination: '/articles/nvidia-local-ai-windows-vs-linux', permanent: true },
      // Historical MCP Maker links now reach the scoped Orchestra offer and its evidence.
      { source: '/mcp-maker', destination: '/work#work-nextrole', permanent: true },
      { source: '/services/mcp-maker', destination: '/work#work-nextrole', permanent: true },
      { source: '/articles/conversation-with-a-shared-view', destination: '/articles/the-first-officer', permanent: true },
      { source: '/articles/the-bridge', destination: '/articles/evidence-that-starts-work', permanent: true },
      { source: '/articles/expertise-agents-can-use', destination: '/articles', permanent: true },
      { source: '/articles/connect-agents-to-existing-work', destination: '/articles/webmcp-actions-on-the-page', permanent: true },
      // Orchestra OS has its own page (17 October 2026); the business loop stays at /how-it-works?view=business.
      { source: '/how-it-works', missing: [{ type: 'query', key: 'view', value: 'business' }], destination: '/traction/how-it-works', permanent: true },
      // Traction's public board was a launch-campaign page (removed 9 October 2026); /traction is the one Traction page.
      { source: '/boards/:app*', destination: '/traction', permanent: true },
    ];
  },
  async rewrites() {
    return [
      { source: '/ingest/static/:path*', destination: 'https://eu-assets.i.posthog.com/static/:path*' },
      { source: '/ingest/:path*', destination: 'https://eu.i.posthog.com/:path*' },
    ];
  },
  // The release is read-only to the app, so a revalidated page can't be written back to .next/server.
  // Keep it in Next's memory cache instead of trying the disk on every revalidation.
  experimental: { isrFlushToDisk: false },
  poweredByHeader: false,
  typedRoutes: true,
  distDir: process.env.NEXT_OUTPUT_DIR || '.next',
};

export default config;
