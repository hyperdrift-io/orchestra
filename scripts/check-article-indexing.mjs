#!/usr/bin/env node
/** Article discovery review at build and release. No network calls or publication. */
import { createHash } from 'node:crypto';
import { existsSync, lstatSync, readFileSync, readdirSync, realpathSync, writeFileSync } from 'node:fs';
import { dirname, extname, isAbsolute, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const origin = 'https://hyperdrift.io';
// Set only from the reviewed live baseline; infra pins this validator separately.
const TRUSTED_BASELINE_SHA256 = '1c410e45f153de004d00bba2083fd6b6fdd1b09e590507b09c60be861e223743';
const requiredChecks = ['technical', 'semantic', 'visual', 'sources', 'discovery'];
const briefKeys = ['reader_question', 'contribution', 'discovery_routes', 'growth_contribution', 'next_step', 'owner', 'follow_up'];
const hex = /^[a-f0-9]{64}$/;
export const sha256 = value => createHash('sha256').update(value).digest('hex');
const codePointOrder = (a, b) => {
  const aa = Array.from(a, c => c.codePointAt(0)), bb = Array.from(b, c => c.codePointAt(0));
  for (let i = 0; i < Math.min(aa.length, bb.length); i++) if (aa[i] !== bb[i]) return aa[i] - bb[i];
  return aa.length - bb.length;
};
export function canonical(value) {
  if (Array.isArray(value)) return `[${value.map(canonical).join(',')}]`;
  if (value && typeof value === 'object') return `{${Object.keys(value).sort(codePointOrder).map(key => `${JSON.stringify(key)}:${canonical(value[key])}`).join(',')}}`;
  return JSON.stringify(value);
}
const digest = value => sha256(canonical(value));
const nonempty = value => typeof value === 'string' && Boolean(value.trim());
function safePath(root, path) {
  if (isAbsolute(path) || path.split('/').includes('..')) throw new Error(`Unsafe source path: ${path}`);
  const target = resolve(root, path);
  const actual = existsSync(target) ? realpathSync(target) : target;
  const rel = relative(root, actual);
  if (rel.startsWith(`..${sep}`) || rel === '..' || isAbsolute(rel)) throw new Error(`Source path leaves site: ${path}`);
  return target;
}
function walk(root, directory) {
  const at = safePath(root, directory);
  if (!existsSync(at)) return [];
  return readdirSync(at).sort().flatMap(name => {
    const path = `${directory}/${name}`, target = safePath(root, path), stat = lstatSync(target);
    if (stat.isDirectory()) return walk(root, path);
    if (stat.isFile() || stat.isSymbolicLink()) return [path];
    throw new Error(`Unsupported source file: ${path}`);
  });
}
function fileMap(root, paths) {
  return Object.fromEntries([...new Set(paths)].sort().map(path => {
    const target = safePath(root, path);
    return [path, existsSync(target) ? sha256(readFileSync(target)) : null];
  }));
}
function strings(value) {
  if (typeof value === 'string') return [value];
  if (Array.isArray(value)) return value.flatMap(strings);
  if (value && typeof value === 'object') return Object.values(value).flatMap(strings);
  return [];
}
function localAsset(root, value) {
  if (!value.startsWith('/') || value.startsWith('//')) return [];
  // Preserve the path spelling used by the Python inventory; do not normalise traversal.
  const path = `public${value.split(/[?#]/, 1)[0]}`;
  const target = safePath(root, path);
  return existsSync(target) && !lstatSync(target).isDirectory() ? [path] : [];
}
// Each catalogue serves its articles under its own prefix; its entries are content, not shared templates.
const catalogues = [['src/data/articles.json', 'articles', 'content/articles'], ['src/data/articles.fr.json', 'fr/articles', 'content/articles/fr']];
export function inventory(siteRoot) {
  const root = realpathSync(siteRoot);
  const extensions = new Set(['.ts', '.tsx', '.js', '.jsx', '.css', '.json']);
  const templates = ['src', 'app', 'components', 'lib'].flatMap(dir => walk(root, dir))
    .filter(path => extensions.has(extname(path)) && !catalogues.some(([file]) => file === path));
  templates.push(...readdirSync(root).filter(path => /^(?:next|astro)\.config\./.test(path) || ['package.json', 'package-lock.json'].includes(path)));
  for (const path of ['public/robots.txt', 'public/llms.txt']) if (existsSync(safePath(root, path))) templates.push(path);
  templates.push(...walk(root, 'public/fonts'));
  for (const path of ['public/assets/hyperdrift-logo.svg', 'public/brand/traction/lockup-share.png', 'public/brand/traction/og-dark.jpg']) if (existsSync(safePath(root, path))) templates.push(path);
  const template_files = fileMap(root, templates), template_sha256 = digest(template_files);
  const urls = new Set(), english = new Set();
  const articles = catalogues.flatMap(([file, prefix, content], index) => {
    // The English catalogue is required; a translated catalogue joins when it exists.
    if (index > 0 && !existsSync(safePath(root, file))) return [];
    const catalogue = JSON.parse(readFileSync(safePath(root, file), 'utf8'));
    if (!Array.isArray(catalogue)) throw new Error(`Article catalogue must be an array: ${file}`);
    return catalogue.map(metadata => {
    const slug = metadata.slug, url = `${origin}/${prefix}/${slug}`;
    if (typeof slug !== 'string' || !/^[a-zA-Z0-9][a-zA-Z0-9_-]*$/.test(slug) || urls.has(url)) throw new Error(`Invalid or duplicate article slug: ${slug}`);
    if (index === 0) english.add(slug);
    else if (!english.has(metadata.translationOf)) throw new Error(`Translation of an unknown article: ${prefix}/${slug}`);
    urls.add(url);
    const bodyPath = `${content}/${slug}.md`, bodyFile = safePath(root, bodyPath);
    const body = existsSync(bodyFile) ? readFileSync(bodyFile, 'utf8') : '';
    const bodyAssets = [...body.matchAll(/(?:\]\(|[\s(="'])(\/[^/\s)<>"']+)/g)].map(match => match[1]);
    const paths = [bodyPath, ...[...strings(metadata), ...bodyAssets].flatMap(value => localAsset(root, value))];
    const material = { metadata, files: fileMap(root, paths) };
    return { slug, url, published_at: metadata.publishedAt, material, content_sha256: digest(material), template_sha256 };
    });
  });
  return { schema_version: 1, destination: 'hyperdrift', origin, template_files, template_sha256, articles };
}
function registry(root, file, field) {
  const path = safePath(root, file);
  if (!existsSync(path)) return { schema_version: 1, [field]: [] };
  const value = JSON.parse(readFileSync(path, 'utf8'));
  if (value.schema_version !== 1 || !Array.isArray(value[field])) throw new Error(`Invalid ${file}`);
  return value;
}
function matches(record, article) {
  return record.url === article.url && record.content_sha256 === article.content_sha256 && record.template_sha256 === article.template_sha256;
}
function reviewed(record, article, now) {
  return matches(record, article) && record.schema_version === 1 && record.verdict === 'ready'
    && nonempty(record.checked_at) && Number.isFinite(Date.parse(record.checked_at)) && Date.parse(record.checked_at) <= now
    && requiredChecks.every(key => {
      const check = record.checks?.[key];
      return check && nonempty(check.evidence) && (check.status === 'pass' || (key === 'sources' && check.status === 'not_applicable'));
    }) && briefKeys.every(key => nonempty(record.brief?.[key]));
}
function grandfathered(record, article, now) {
  const observed = Date.parse(record.observed_at);
  return matches(record, article) && nonempty(record.source_revision) && nonempty(record.evidence)
    && Number.isFinite(observed) && observed <= now && Date.parse(article.published_at) <= observed;
}
export function check(siteRoot, { now = Date.now(), trustedBaselineSha256 = TRUSTED_BASELINE_SHA256 } = {}) {
  const root = realpathSync(siteRoot), manifest = inventory(root);
  const receipts = registry(root, 'indexing/receipts.json', 'receipts');
  const baseline = registry(root, 'indexing/baseline.json', 'entries');
  const findings = [], coverage = [];
  const baselinePath = safePath(root, 'indexing/baseline.json');
  if (!hex.test(trustedBaselineSha256) || !existsSync(baselinePath) || sha256(readFileSync(baselinePath)) !== trustedBaselineSha256) {
    findings.push('Existing-public baseline differs from the trusted release policy; an authorised amendment requires the validator and infra pin to change');
  }
  const catalogueUrls = new Map(manifest.articles.map(article => [article.url, article]));
  for (const entry of baseline.entries) {
    const article = catalogueUrls.get(entry.url);
    if (!article) findings.push(`${entry.url}: previously public article absent; an authorised retirement or migration needs a baseline amendment`);
    else if (!article.published_at || !Number.isFinite(Date.parse(article.published_at)) || Date.parse(article.published_at) > now) findings.push(`${entry.url}: previously public article is no longer public; an authorised withdrawal needs a baseline amendment`);
  }
  for (const article of manifest.articles) {
    if (article.published_at === null) continue;
    if (typeof article.published_at !== 'string' || !/^\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2}))?$/.test(article.published_at) || !Number.isFinite(Date.parse(article.published_at))) {
      findings.push(`${article.slug}: invalid publication date`); continue;
    }
    if (Object.values(article.material.files).some(value => !hex.test(value ?? ''))) {
      findings.push(`${article.slug}: missing article body or asset`); continue;
    }
    if (receipts.receipts.some(record => reviewed(record, article, now))) coverage.push({ url: article.url, status: 'reviewed' });
    else if (baseline.entries.some(record => grandfathered(record, article, now))) coverage.push({ url: article.url, status: 'existing_public' });
    else findings.push(`${article.slug}: indexing review missing or stale (content, metadata, assets or templates changed)`);
  }
  return { manifest, receipts, baseline, coverage, findings, source_sha256: digest({ manifest, receipts, baseline }) };
}
function outputFiles(siteRoot) {
  const root = realpathSync(siteRoot);
  const paths = walk(root, '.next').filter(path => !path.startsWith('.next/cache/'));
  if (!paths.includes('.next/BUILD_ID')) throw new Error('Production build is missing .next/BUILD_ID');
  return fileMap(root, paths);
}
function builtAsPreview(siteRoot) {
  const root = realpathSync(siteRoot);
  const path = safePath(root, '.next/required-server-files.json');
  if (!existsSync(path)) throw new Error('Build configuration marker is missing; rebuild with the current article guard');
  const value = JSON.parse(readFileSync(path, 'utf8')).config?.env?.ARTICLE_PREVIEW;
  if (value !== 'true' && value !== 'false') throw new Error('Article preview setting is missing from the actual build configuration');
  return value === 'true';
}
export function seal(siteRoot, { preview = false, now = Date.now(), trustedBaselineSha256 = TRUSTED_BASELINE_SHA256 } = {}) {
  // Read the setting Next compiled, not only the environment of this later command.
  preview = builtAsPreview(siteRoot) || preview;
  const result = check(siteRoot, { now, trustedBaselineSha256 });
  if (!preview && result.findings.length) throw new Error(result.findings.join('\n'));
  const record = { schema_version: 1, preview, source_sha256: result.source_sha256, output_files: outputFiles(siteRoot), created_at: new Date(now).toISOString() };
  writeFileSync(resolve(siteRoot, '.hd-indexing-build.json'), `${JSON.stringify(record, null, 2)}\n`);
  return record;
}
export function verifyBuild(siteRoot, { now = Date.now(), trustedBaselineSha256 = TRUSTED_BASELINE_SHA256 } = {}) {
  if (builtAsPreview(siteRoot)) throw new Error('Preview build configuration cannot be released; rebuild in production mode');
  const record = JSON.parse(readFileSync(resolve(siteRoot, '.hd-indexing-build.json'), 'utf8'));
  if (record.schema_version !== 1 || record.preview !== false) throw new Error('Preview or unrecognised indexing build record cannot be released');
  const result = check(siteRoot, { now, trustedBaselineSha256 });
  if (result.findings.length) throw new Error(result.findings.join('\n'));
  if (record.source_sha256 !== result.source_sha256) throw new Error('Article source or review changed after the build');
  if (canonical(record.output_files) !== canonical(outputFiles(siteRoot))) throw new Error('Built output differs from the reviewed build');
  return result;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const args = process.argv.slice(2);
    if (args.some(value => !['--seal', '--verify-build', '--manifest'].includes(value)) || args.length > 1) throw new Error('Usage: node scripts/check-article-indexing.mjs [--seal|--verify-build|--manifest]');
    const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
    if (args[0] === '--manifest') console.log(JSON.stringify(inventory(root), null, 2));
    else {
      const preview = process.env.ARTICLE_PREVIEW === 'true';
      if (preview && process.env.HD_RELEASE_BUILD === '1') throw new Error('A release build cannot enable ARTICLE_PREVIEW');
      if (process.env.NEXT_PUBLIC_BASE_URL && process.env.NEXT_PUBLIC_BASE_URL.replace(/\/$/, '') !== origin) throw new Error('Article canonical origin does not match the build origin');
      if (args[0] === '--verify-build') verifyBuild(root);
      else if (args[0] === '--seal') seal(root, { preview });
      else {
        const result = check(root);
        if (!preview && result.findings.length) throw new Error(result.findings.join('\n'));
      }
      console.log(preview && args[0] !== '--verify-build' ? 'Article preview checked; release requires current indexing receipts.' : 'Article indexing checks passed.');
    }
  } catch (error) { console.error(`Article indexing blocked: ${error.message}`); process.exitCode = 1; }
}
