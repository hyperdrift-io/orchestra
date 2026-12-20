import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync, symlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { spawnSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { check as runCheck, inventory, seal as runSeal, verifyBuild as runVerifyBuild, sha256 } from './check-article-indexing.mjs';

const now = Date.parse('2026-12-03T12:00:00Z');
const options = (root, value = {}) => ({ trustedBaselineSha256: sha256(readFileSync(join(root, 'indexing/baseline.json'))), ...value });
const check = (root, value) => runCheck(root, options(root, value));
const seal = (root, value) => runSeal(root, options(root, value));
const verifyBuild = (root, value) => runVerifyBuild(root, options(root, value));
function fixture(t) {
  const root = mkdtempSync(join(tmpdir(), 'article-indexing-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const write = (file, value) => { mkdirSync(dirname(join(root, file)), { recursive: true }); writeFileSync(join(root, file), typeof value === 'string' ? value : JSON.stringify(value)); };
  const row = { slug: 'example', title: 'Useful answer', publishedAt: '2026-12-01T09:00:00Z', heroImage: { src: '/art.jpg' } };
  write('src/data/articles.json', [row]); write('content/articles/example.md', '# Useful answer\n\n![Evidence](/evidence.png)');
  write('src/lib/template.ts', 'export const canonical = "https://hyperdrift.io";');
  write('public/art.jpg', 'hero'); write('public/evidence.png', 'proof'); write('public/fonts/face.woff2', 'font');
  write('indexing/baseline.json', { schema_version: 1, entries: [] });
  write('.next/required-server-files.json', { config: { env: { ARTICLE_PREVIEW: 'false' } } });
  write('package.json', { scripts: { build: 'next build' } }); write('.next/BUILD_ID', 'test-build'); write('.next/server/page.js', 'compiled page');
  const page = ({ text = 'Useful answer for founders', author = 'Yann VR', robots = 'index, follow' } = {}) => write('.next/server/app/articles/example.html',
    `<!DOCTYPE html><html lang="en"><head><title>Useful answer — Hyperdrift</title><link rel="canonical" href="https://hyperdrift.io/articles/example"/>
<meta name="robots" content="${robots}"/><meta property="og:image" content="https://hyperdrift.io/articles/example/opengraph-image?v=abc"/>
<script type="application/ld+json">{"@type":"Article","author":{"name":"${author}"}}</script><script src="/_next/static/chunks/${Math.random()}.js"></script></head>
<body><nav>Site navigation</nav><article id="article"><h1>Useful answer</h1><p>${text}</p><img src="/evidence.png" alt="Evidence" width="10" height="10"/><a href="/articles">All</a></article></body></html>`);
  page();
  write('.next/server/app/articles/example.meta', { headers: { 'x-nextjs-prerender': '1' } });
  write('.next/server/app/articles/example/opengraph-image.body', 'card');
  write('.next/server/app/robots.txt.body', 'User-Agent: *\nAllow: /\nDisallow: /api\n');
  write('.next/server/app/sitemap.xml.body', '<urlset><url><loc>https://hyperdrift.io/articles/example</loc></url></urlset>');
  write('.next/routes-manifest.json', { headers: [] });
  const receipt = () => {
    const article = inventory(root, { render: true }).articles[0];
    return { schema_version: 1, url: article.url, content_sha256: article.content_sha256, render_sha256: article.render_sha256, checked_at: '2026-12-03T11:00:00Z', verdict: 'ready',
      checks: Object.fromEntries(['technical', 'semantic', 'visual', 'sources', 'discovery'].map(key => [key, { status: 'pass', evidence: `Observed ${key}` }])),
      brief: Object.fromEntries(['reader_question', 'contribution', 'discovery_routes', 'growth_contribution', 'next_step', 'owner', 'follow_up'].map(key => [key, `Specific ${key}`])) };
  };
  const approve = () => write('indexing/receipts.json', { schema_version: 1, receipts: [receipt()] });
  return { root, write, row, page, receipt, approve };
}
const rendered = (root, value) => check(root, { now, render: true, ...value });
test('all dated articles need review, including future schedules; null drafts do not', t => {
  const f = fixture(t);
  assert.equal(check(f.root, { now }).findings.length, 1);
  f.write('src/data/articles.json', [{ ...f.row, publishedAt: '2027-01-01T09:00:00Z' }]);
  assert.equal(check(f.root, { now }).findings.length, 1);
  f.approve(); assert.deepEqual(check(f.root, { now }).findings, []);
  f.write('src/data/articles.json', [{ ...f.row, publishedAt: null }]);
  assert.deepEqual(check(f.root, { now }).findings, []);
  assert.equal(inventory(f.root, { render: true }).articles[0].render_sha256, null);
});
test('before the build a receipt binds the exact body, metadata and asset bytes, not shared source', t => {
  const f = fixture(t);
  const mutations = [
    () => f.write('content/articles/example.md', 'changed body\n![Evidence](/evidence.png)'),
    () => f.write('src/data/articles.json', [{ ...f.row, title: 'Changed metadata' }]),
    () => f.write('public/art.jpg', 'changed hero'),
    () => f.write('public/evidence.png', 'changed proof'),
  ];
  for (const mutate of mutations) { f.approve(); assert.deepEqual(check(f.root, { now }).findings, []); mutate(); assert.match(check(f.root, { now }).findings[0], /missing or stale/); }
  f.approve();
  for (const shared of [() => f.write('src/lib/template.ts', '// a comment\nexport const canonical = "https://hyperdrift.io";'), () => f.write('public/fonts/face.woff2', 'changed font'), () => f.write('package.json', { scripts: { build: 'next build' }, dependencies: { next: '15.5.29' } })]) {
    shared(); assert.deepEqual(check(f.root, { now }).findings, []); assert.deepEqual(rendered(f.root).findings, []);
  }
});
test('after the build a receipt binds the rendered page, share image and discovery facts', t => {
  const f = fixture(t);
  const mutations = [
    () => f.page({ text: 'Useful answer for every founder' }),
    () => f.page({ author: 'Hyperdrift' }),
    () => f.page({ robots: 'noindex, follow' }),
    () => f.write('.next/server/app/robots.txt.body', 'User-Agent: *\nAllow: /\nDisallow: /articles/\n'),
    () => f.write('.next/server/app/robots.txt.body', 'User-Agent: *\nAllow: /\n\nUser-Agent: Googlebot\nDisallow: /articles/example$\n'),
    () => f.write('.next/server/app/sitemap.xml.body', '<urlset></urlset>'),
    () => f.write('.next/server/app/articles/example.meta', { headers: { 'x-robots-tag': 'noindex' } }),
    () => f.write('.next/routes-manifest.json', { headers: [{ source: '/articles/:slug', regex: '^/articles(?:/([^/]+?))(?:/)?$', headers: [{ key: 'X-Robots-Tag', value: 'noindex' }] }] }),
    () => f.write('.next/server/app/articles/example/opengraph-image.body', 'swapped card'),
  ];
  for (const mutate of mutations) {
    f.page(); f.write('.next/server/app/robots.txt.body', 'User-Agent: *\nAllow: /\nDisallow: /api\n');
    f.write('.next/server/app/sitemap.xml.body', '<urlset><url><loc>https://hyperdrift.io/articles/example</loc></url></urlset>');
    f.write('.next/server/app/articles/example.meta', { headers: {} }); f.write('.next/routes-manifest.json', { headers: [] });
    f.write('.next/server/app/articles/example/opengraph-image.body', 'card');
    f.approve(); assert.deepEqual(rendered(f.root).findings, []);
    mutate();
    assert.deepEqual(check(f.root, { now }).findings, []);
    assert.match(rendered(f.root).findings[0], /differ from the reviewed render/);
    assert.throws(() => seal(f.root, { now }), /differ from the reviewed render/);
  }
});
test('a fresh build with new chunk names but the same render keeps its receipt', t => {
  const f = fixture(t); f.approve();
  const first = inventory(f.root, { render: true }).articles[0].render_sha256;
  f.page(); f.write('.next/BUILD_ID', 'another-build');
  assert.equal(inventory(f.root, { render: true }).articles[0].render_sha256, first);
  assert.deepEqual(rendered(f.root).findings, []);
});
test('a dated article without its prerendered page or share image stops the seal', t => {
  const f = fixture(t); f.approve();
  rmSync(join(f.root, '.next/server/app/articles/example/opengraph-image.body'));
  assert.throws(() => seal(f.root, { now }), /share image \/articles\/example\/opengraph-image is not prerendered/);
  assert.throws(() => inventory(f.root, { render: true }), /not prerendered/);
  f.write('.next/server/app/articles/example/opengraph-image.body', 'card');
  rmSync(join(f.root, '.next/server/app/articles/example.html'));
  assert.throws(() => seal(f.root, { now }), /example: rendered page .* is not prerendered/);
});
test('only verified exact existing public fingerprints are grandfathered', t => {
  const f = fixture(t), article = inventory(f.root, { render: true }).articles[0];
  f.write('indexing/baseline.json', { schema_version: 1, entries: [{ url: article.url, content_sha256: article.content_sha256, render_sha256: article.render_sha256, observed_at: '2026-12-02T09:00:00Z', evidence: 'Live canonical returned 200; source revision verified', source_revision: 'abc123' }] });
  assert.equal(check(f.root, { now }).coverage[0].status, 'existing_public');
  assert.equal(rendered(f.root).coverage[0].status, 'existing_public');
  f.page({ text: 'A render the baseline never saw' });
  assert.match(rendered(f.root).findings[0], /differ from the reviewed render/);
  f.page();
  f.write('src/data/articles.json', []);
  assert.match(check(f.root, { now }).findings[0], /previously public article absent/);
  f.write('src/data/articles.json', [{ ...f.row, publishedAt: null }]);
  assert.match(check(f.root, { now }).findings[0], /no longer public/);
  f.write('src/data/articles.json', [{ ...f.row, publishedAt: '2027-01-01T09:00:00Z' }]);
  const future = { ...inventory(f.root).articles[0], render_sha256: article.render_sha256 };
  f.write('indexing/baseline.json', { schema_version: 1, entries: [{ ...future, observed_at: '2026-12-02T09:00:00Z', evidence: 'Date alone is insufficient', source_revision: 'abc123' }] });
  assert.match(check(f.root, { now }).findings[0], /no longer public/);
});
test('incomplete review or growth brief cannot authorise a release', t => {
  const f = fixture(t);
  for (const key of ['technical', 'semantic', 'visual', 'discovery']) {
    const receipt = f.receipt(); receipt.checks[key].status = 'not_applicable';
    f.write('indexing/receipts.json', { schema_version: 1, receipts: [receipt] }); assert.equal(check(f.root, { now }).findings.length, 1);
  }
  const receipt = f.receipt(); receipt.checks.sources.status = 'not_applicable';
  f.write('indexing/receipts.json', { schema_version: 1, receipts: [receipt] }); assert.deepEqual(check(f.root, { now }).findings, []);
  delete receipt.brief.next_step;
  f.write('indexing/receipts.json', { schema_version: 1, receipts: [receipt] }); assert.equal(check(f.root, { now }).findings.length, 1);
});
test('production activation checks sealed source, receipts and built output', t => {
  const f = fixture(t); f.approve(); seal(f.root, { now }); verifyBuild(f.root, { now });
  f.write('.next/cache/temporary', 'cache is excluded'); verifyBuild(f.root, { now });
  f.write('.next/server/page.js', 'unreviewed built output'); assert.throws(() => verifyBuild(f.root, { now }), /Built output differs/);
  seal(f.root, { now });
  const receipt = f.receipt(); receipt.checks.technical.evidence = 'different evidence';
  f.write('indexing/receipts.json', { schema_version: 1, receipts: [receipt] }); assert.throws(() => verifyBuild(f.root, { now }), /review changed after/);
});
test('a preview seal cannot activate, even when reviews later pass', t => {
  const f = fixture(t); f.approve(); seal(f.root, { preview: true, now });
  assert.throws(() => verifyBuild(f.root, { now }), /Preview/);
});
test('missing article, invalid date, duplicate slug and escaping assets fail closed', t => {
  const f = fixture(t); f.approve(); rmSync(join(f.root, 'content/articles/example.md'));
  assert.match(check(f.root, { now }).findings[0], /missing article/);
  f.write('src/data/articles.json', [{ ...f.row, publishedAt: '2026' }]); assert.match(check(f.root, { now }).findings[0], /invalid publication date/);
  f.write('src/data/articles.json', [f.row, f.row]); assert.throws(() => inventory(f.root), /duplicate/);
  f.write('src/data/articles.json', [{ ...f.row, heroImage: { src: '/../outside' } }]); assert.throws(() => inventory(f.root), /Unsafe source/);
  f.write('src/data/articles.json', [f.row]); rmSync(join(f.root, 'public/art.jpg')); symlinkSync('/etc/hosts', join(f.root, 'public/art.jpg'));
  assert.throws(() => inventory(f.root), /leaves site/);
});

test('the CLI refuses review builds on the release builder and preview artifacts at activation', t => {
  const f = fixture(t);
  f.write('scripts/check-article-indexing.mjs', readFileSync(new URL('./check-article-indexing.mjs', import.meta.url), 'utf8'));
  const command = ['scripts/check-article-indexing.mjs'];
  const env = { ...process.env, ARTICLE_PREVIEW: 'true', HD_RELEASE_BUILD: '1', NEXT_PUBLIC_BASE_URL: 'https://hyperdrift.io' };
  const refused = spawnSync(process.execPath, command, { cwd: f.root, env, encoding: 'utf8' });
  assert.notEqual(refused.status, 0); assert.match(refused.stderr, /release build cannot enable ARTICLE_PREVIEW/);
  env.HD_RELEASE_BUILD = '';
  const preview = spawnSync(process.execPath, [...command, '--seal'], { cwd: f.root, env, encoding: 'utf8' });
  assert.equal(preview.status, 0, preview.stderr);
  const receipt = f.receipt(); receipt.checked_at = '2026-01-01T00:00:00Z';
  f.write('indexing/receipts.json', { schema_version: 1, receipts: [receipt] }); env.ARTICLE_PREVIEW = '';
  const activation = spawnSync(process.execPath, [...command, '--verify-build'], { cwd: f.root, env, encoding: 'utf8' });
  assert.notEqual(activation.status, 0); assert.match(activation.stderr, /Preview/);
});

test('a release cannot add its own grandfathered article to the trusted baseline', t => {
  const f = fixture(t), trustedBaselineSha256 = sha256(readFileSync(join(f.root, 'indexing/baseline.json')));
  const article = inventory(f.root, { render: true }).articles[0];
  f.write('indexing/baseline.json', { schema_version: 1, entries: [{ ...article, observed_at: '2026-12-02T09:00:00Z', evidence: 'Self-declared observation', source_revision: 'abc123' }] });
  assert.match(runCheck(f.root, { now, trustedBaselineSha256 }).findings[0], /differs from the trusted release policy/);
  assert.throws(() => runSeal(f.root, { now, trustedBaselineSha256 }), /trusted release policy/);
});
test('a render amendment requires a new external pin and preserves existing-public status', t => {
  const f = fixture(t), article = inventory(f.root, { render: true }).articles[0];
  const entry = { url: article.url, content_sha256: article.content_sha256, render_sha256: article.render_sha256,
    observed_at: '2026-12-02T09:00:00Z', source_revision: 'installed', evidence: 'Verified existing public page' };
  f.write('indexing/baseline.json', { schema_version: 1, entries: [entry] });
  const originalPin = sha256(readFileSync(join(f.root, 'indexing/baseline.json')));
  seal(f.root, { now });
  f.page({ text: 'An approved ending under the field' });
  assert.match(runCheck(f.root, { now, render: true, trustedBaselineSha256: originalPin }).findings[0], /differ from the reviewed render/);
  const changed = inventory(f.root, { render: true }).articles[0];
  f.write('indexing/baseline.json', { schema_version: 1, entries: [{ ...entry, render_sha256: changed.render_sha256 }],
    maintenance: [{ previous_render_sha256: entry.render_sha256, evidence: 'Exact source and rendered comparison with live checked' }] });
  assert.match(runCheck(f.root, { now, trustedBaselineSha256: originalPin }).findings[0], /trusted release policy/);
  const result = rendered(f.root);
  assert.deepEqual(result.findings, []);
  assert.deepEqual(result.coverage, [{ url: article.url, status: 'existing_public' }]);
  assert.deepEqual(result.receipts.receipts, []);
  assert.throws(() => verifyBuild(f.root, { now }), /review changed after the build/);
  seal(f.root, { now });
  verifyBuild(f.root, { now });
  f.write('content/articles/example.md', 'Changed content after maintenance');
  assert.match(check(f.root, { now }).findings[0], /review missing or stale/);
});
test('unsetting the preview flag and resealing preserves the compiled preview hold', t => {
  const f = fixture(t); f.approve();
  f.write('.next/required-server-files.json', { config: { env: { ARTICLE_PREVIEW: 'true' } } });
  seal(f.root, { preview: true, now });
  assert.equal(seal(f.root, { preview: false, now }).preview, true);
  assert.throws(() => verifyBuild(f.root, { now }), /Preview build configuration/);
  f.write('.next/required-server-files.json', { config: { env: {} } });
  assert.throws(() => seal(f.root, { now }), /missing from the actual build/);
});
