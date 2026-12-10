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
  const receipt = () => {
    const article = inventory(root).articles[0];
    return { schema_version: 1, url: article.url, content_sha256: article.content_sha256, template_sha256: article.template_sha256, checked_at: '2026-12-03T11:00:00Z', verdict: 'ready',
      checks: Object.fromEntries(['technical', 'semantic', 'visual', 'sources', 'discovery'].map(key => [key, { status: 'pass', evidence: `Observed ${key}` }])),
      brief: Object.fromEntries(['reader_question', 'contribution', 'discovery_routes', 'growth_contribution', 'next_step', 'owner', 'follow_up'].map(key => [key, `Specific ${key}`])) };
  };
  const approve = () => write('indexing/receipts.json', { schema_version: 1, receipts: [receipt()] });
  return { root, write, row, receipt, approve };
}
test('all dated articles need review, including future schedules; null drafts do not', t => {
  const f = fixture(t);
  assert.equal(check(f.root, { now }).findings.length, 1);
  f.write('src/data/articles.json', [{ ...f.row, publishedAt: '2027-01-01T09:00:00Z' }]);
  assert.equal(check(f.root, { now }).findings.length, 1);
  f.approve(); assert.deepEqual(check(f.root, { now }).findings, []);
  f.write('src/data/articles.json', [{ ...f.row, publishedAt: null }]);
  assert.deepEqual(check(f.root, { now }).findings, []);
});
test('a current receipt covers exact body, metadata, asset bytes and shared rendering inputs', t => {
  const f = fixture(t);
  const mutations = [
    () => f.write('content/articles/example.md', 'changed body\n![Evidence](/evidence.png)'),
    () => f.write('src/data/articles.json', [{ ...f.row, title: 'Changed metadata' }]),
    () => f.write('public/art.jpg', 'changed hero'),
    () => f.write('public/evidence.png', 'changed proof'),
    () => f.write('src/lib/template.ts', 'changed renderer'),
    () => f.write('public/fonts/face.woff2', 'changed font'),
  ];
  for (const mutate of mutations) { f.approve(); assert.deepEqual(check(f.root, { now }).findings, []); mutate(); assert.equal(check(f.root, { now }).findings.length, 1); }
});
test('only verified exact existing public fingerprints are grandfathered', t => {
  const f = fixture(t), article = inventory(f.root).articles[0];
  f.write('indexing/baseline.json', { schema_version: 1, entries: [{ url: article.url, content_sha256: article.content_sha256, template_sha256: article.template_sha256, observed_at: '2026-12-02T09:00:00Z', evidence: 'Live canonical returned 200; source revision verified', source_revision: 'abc123' }] });
  assert.equal(check(f.root, { now }).coverage[0].status, 'existing_public');
  f.write('src/data/articles.json', []);
  assert.match(check(f.root, { now }).findings[0], /previously public article absent/);
  f.write('src/data/articles.json', [{ ...f.row, publishedAt: null }]);
  assert.match(check(f.root, { now }).findings[0], /no longer public/);
  f.write('src/data/articles.json', [{ ...f.row, publishedAt: '2027-01-01T09:00:00Z' }]);
  const future = inventory(f.root).articles[0];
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
  const article = inventory(f.root).articles[0];
  f.write('indexing/baseline.json', { schema_version: 1, entries: [{ ...article, observed_at: '2026-12-02T09:00:00Z', evidence: 'Self-declared observation', source_revision: 'abc123' }] });
  assert.match(runCheck(f.root, { now, trustedBaselineSha256 }).findings[0], /differs from the trusted release policy/);
  assert.throws(() => runSeal(f.root, { now, trustedBaselineSha256 }), /trusted release policy/);
});
test('a dependency maintenance amendment requires a new external pin and preserves existing-public status', t => {
  const f = fixture(t), article = inventory(f.root).articles[0];
  const entry = { url: article.url, content_sha256: article.content_sha256, template_sha256: article.template_sha256,
    observed_at: '2026-12-02T09:00:00Z', source_revision: 'installed', evidence: 'Verified existing public page' };
  f.write('indexing/baseline.json', { schema_version: 1, entries: [entry] });
  const originalPin = sha256(readFileSync(join(f.root, 'indexing/baseline.json')));
  seal(f.root, { now });
  f.write('package.json', { scripts: { build: 'next build' }, dependencies: { next: '15.5.29' } });
  assert.match(runCheck(f.root, { now, trustedBaselineSha256: originalPin }).findings[0], /review missing or stale/);
  const changed = inventory(f.root).articles[0];
  f.write('indexing/baseline.json', { schema_version: 1, entries: [{ ...entry, template_sha256: changed.template_sha256 }],
    maintenance: [{ previous_template_sha256: entry.template_sha256, evidence: 'Exact source and rendered preservation checked' }] });
  assert.match(runCheck(f.root, { now, trustedBaselineSha256: originalPin }).findings[0], /trusted release policy/);
  const result = check(f.root, { now });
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
test('a French article is its own page at /fr/articles/<slug>, reviewed apart from the shared templates', t => {
  const f = fixture(t);
  f.approve();
  const before = inventory(f.root);
  const french = { slug: 'reponse-utile', translationOf: 'example', title: 'Une réponse utile', publishedAt: null };
  f.write('src/data/articles.fr.json', [french]); f.write('content/articles/fr/reponse-utile.md', '# Une réponse utile');
  const after = inventory(f.root);
  // The French catalogue is content: adding or editing it leaves every English review current.
  assert.equal(after.template_sha256, before.template_sha256);
  assert.ok(!Object.keys(after.template_files).includes('src/data/articles.fr.json'));
  assert.deepEqual(after.articles.map(article => article.url), ['https://hyperdrift.io/articles/example', 'https://hyperdrift.io/fr/articles/reponse-utile']);
  assert.ok(Object.keys(after.articles[1].material.files).includes('content/articles/fr/reponse-utile.md'));
  assert.deepEqual(check(f.root, { now }).findings, []);
  // Dated, it needs its own receipt like any article.
  f.write('src/data/articles.fr.json', [{ ...french, publishedAt: '2026-12-02T09:00:00Z' }]);
  assert.deepEqual(check(f.root, { now }).findings, ['reponse-utile: indexing review missing or stale (content, metadata, assets or templates changed)']);
});
test('slugs are unique per URL, and a translation names an existing English article', t => {
  const f = fixture(t);
  f.write('content/articles/fr/example.md', '# Même slug');
  f.write('src/data/articles.fr.json', [{ slug: 'example', translationOf: 'example', publishedAt: null }]);
  assert.equal(inventory(f.root).articles[1].url, 'https://hyperdrift.io/fr/articles/example');
  f.write('src/data/articles.fr.json', [{ slug: 'exemple', translationOf: 'example', publishedAt: null }, { slug: 'exemple', translationOf: 'example', publishedAt: null }]);
  assert.throws(() => inventory(f.root), /duplicate article slug: exemple/);
  f.write('src/data/articles.fr.json', [{ slug: 'exemple', translationOf: 'missing', publishedAt: null }]);
  assert.throws(() => inventory(f.root), /Translation of an unknown article: fr\/articles\/exemple/);
});
