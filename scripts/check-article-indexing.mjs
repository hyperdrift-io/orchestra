#!/usr/bin/env node
/** Article discovery review at build and release. No network calls or publication. */
import { createHash } from 'node:crypto';
import { existsSync, lstatSync, readFileSync, readdirSync, realpathSync, writeFileSync } from 'node:fs';
import { dirname, extname, isAbsolute, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const origin = 'https://hyperdrift.io';
// Set only from the reviewed live baseline; infra pins this validator separately.
const TRUSTED_BASELINE_SHA256 = 'c66bb7b0ddd890444b3482f76a4024683d5ec41783eebeae90ad4fdc88d3e0c6';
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
// The rendered surface a reader, a crawler and a share card see: the 17 December 2026 comparison's fields.
const entities = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', ndash: '–', mdash: '—', hellip: '…', lsquo: '‘', rsquo: '’', ldquo: '“', rdquo: '”', middot: '·', times: '×', copy: '©' };
const decode = value => value.replace(/&(#[xX][0-9a-fA-F]+|#\d+|[a-zA-Z][a-zA-Z0-9]*);/g, (match, name) => {
  if (name[0] !== '#') return Object.hasOwn(entities, name) ? entities[name] : match;
  const code = name[1] === 'x' || name[1] === 'X' ? parseInt(name.slice(2), 16) : parseInt(name.slice(1), 10);
  return Number.isInteger(code) && code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : match;
});
const voidTags = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr']);
function* htmlTokens(html) {
  let at = 0;
  while (at < html.length) {
    const open = html.indexOf('<', at);
    if (open === -1) { yield { text: html.slice(at) }; return; }
    if (open > at) yield { text: html.slice(at, open) };
    if (html.startsWith('<!--', open)) { const end = html.indexOf('-->', open + 4); at = end === -1 ? html.length : end + 3; continue; }
    if (html[open + 1] === '!' || html[open + 1] === '?') { const end = html.indexOf('>', open); at = end === -1 ? html.length : end + 1; continue; }
    const name = /^<(\/?)([a-zA-Z][a-zA-Z0-9:-]*)/.exec(html.slice(open, open + 80));
    if (!name) { yield { text: '<' }; at = open + 1; continue; }
    let end = open + name[0].length, quote = null;
    for (; end < html.length; end++) {
      const c = html[end];
      if (quote) { if (c === quote) quote = null; } else if (c === '"' || c === "'") quote = c; else if (c === '>') break;
    }
    const tag = name[2].toLowerCase(), source = html.slice(open + name[0].length, end);
    at = end + 1;
    if (name[1]) { yield { end: tag }; continue; }
    const attrs = {};
    for (const [, key, double, single, bare] of source.matchAll(/([^\s"'>\/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g)) {
      const lower = key.toLowerCase();
      if (!Object.hasOwn(attrs, lower)) attrs[lower] = decode(double ?? single ?? bare ?? '');
    }
    yield { start: tag, attrs };
    if (tag === 'script' || tag === 'style') {
      const close = html.toLowerCase().indexOf(`</${tag}`, at), stop = close === -1 ? html.length : close;
      yield { raw: html.slice(at, stop) };
      const after = html.indexOf('>', stop);
      at = after === -1 ? html.length : after + 1;
      yield { end: tag };
    } else if (voidTags.has(tag) || /\/\s*$/.test(source)) yield { end: tag };
  }
}
export function pageSurface(html) {
  const page = { language: '', title: [], canonical: [], alternates: [], headings: [], meta: {}, jsonld: [], article_text: [], article_links: [], article_images: [] };
  let article = 0, svg = 0, title = null, heading = null, script = null;
  for (const token of htmlTokens(html)) {
    if (token.start) {
      const { start: tag, attrs } = token, rel = (attrs.rel ?? '').toLowerCase().split(/\s+/);
      if (tag === 'svg') svg++;
      if (tag === 'html') page.language = attrs.lang ?? '';
      if (tag === 'meta') {
        const key = (attrs.property || attrs.name || '').toLowerCase();
        if (['description', 'author', 'robots', 'googlebot'].includes(key) || /^(?:og|twitter|article):/.test(key)) (page.meta[key] ??= []).push(attrs.content ?? '');
      }
      if (tag === 'link' && rel.includes('canonical')) page.canonical.push(attrs.href ?? '');
      if (tag === 'link' && rel.includes('alternate') && attrs.hreflang) page.alternates.push({ hreflang: attrs.hreflang, href: attrs.href ?? '' });
      if (tag === 'title' && !svg) { title = ''; }
      if (/^h[1-6]$/.test(tag)) heading = { level: Number(tag[1]), text: '' };
      if (tag === 'script') script = (attrs.type ?? '').toLowerCase() === 'application/ld+json' ? '' : null;
      if (tag === 'article') article++;
      if (article && tag === 'a' && attrs.href) page.article_links.push(attrs.href);
      if (article && tag === 'img') page.article_images.push(Object.fromEntries(['src', 'srcset', 'alt', 'width', 'height'].map(key => [key, attrs[key] ?? null])));
    } else if (token.end) {
      const tag = token.end;
      if (tag === 'svg') svg = Math.max(0, svg - 1);
      if (tag === 'title' && title !== null) { page.title.push(title.split(/\s+/).filter(Boolean).join(' ')); title = null; }
      if (heading && tag === `h${heading.level}`) { page.headings.push({ level: heading.level, text: heading.text.split(/\s+/).filter(Boolean).join(' ') }); heading = null; }
      if (tag === 'script' && script !== null) {
        try { page.jsonld.push(JSON.parse(script)); } catch { page.jsonld.push({ invalid_jsonld: script }); }
        script = null;
      }
      if (tag === 'article') article = Math.max(0, article - 1);
    } else if (token.raw !== undefined) {
      if (script !== null) script += token.raw;
    } else {
      const text = decode(token.text);
      if (title !== null) title += text;
      if (heading) heading.text += text;
      if (article) page.article_text.push(text);
    }
  }
  page.article_text = page.article_text.join(' ').split(/\s+/).filter(Boolean).join(' ');
  return page;
}
function robotsAllow(robots, agent, path) {
  const groups = [];
  let group = null, collecting = false;
  for (const raw of robots.split(/\r?\n/)) {
    const line = raw.replace(/#.*/, '').trim(), match = /^([a-zA-Z-]+)\s*:\s*(.*)$/.exec(line);
    if (!match) continue;
    const [, field, value] = match, key = field.toLowerCase();
    if (key === 'user-agent') {
      if (!collecting) groups.push(group = { agents: [], rules: [] });
      group.agents.push(value.toLowerCase()); collecting = true;
    } else if ((key === 'allow' || key === 'disallow') && group) {
      collecting = false;
      if (value) group.rules.push({ allow: key === 'allow', value });
    } else collecting = false;
  }
  const chosen = groups.find(item => item.agents.includes(agent.toLowerCase())) ?? groups.find(item => item.agents.includes('*'));
  let best = null;
  for (const rule of chosen?.rules ?? []) {
    const anchored = rule.value.endsWith('$'), body = anchored ? rule.value.slice(0, -1) : rule.value;
    const pattern = new RegExp(`^${body.split('*').map(part => part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('.*')}${anchored ? '$' : ''}`);
    if (pattern.test(path) && (!best || rule.value.length > best.value.length || (rule.value.length === best.value.length && rule.allow))) best = rule;
  }
  return best ? best.allow : true;
}
const crawlers = ['Googlebot', 'Bingbot', 'OAI-SearchBot'];
function builtFile(root, path) {
  const target = safePath(root, path);
  return existsSync(target) && lstatSync(target).isFile() ? readFileSync(target) : null;
}
function builtShareImage(root, value) {
  const url = new URL(value, origin);
  if (url.origin !== origin) throw new Error(`Share image is not served by the site: ${value}`);
  const path = decodeURIComponent(url.pathname);
  if (path.split('/').includes('..')) throw new Error(`Unsafe share image path: ${value}`);
  const body = builtFile(root, `.next/server/app${path}.body`) ?? builtFile(root, `public${path}`);
  if (!body) throw new Error(`share image ${url.pathname} is not prerendered in .next or present in public`);
  return sha256(body);
}
/** Each dated article's rendered page, share image and discovery facts, read from the production build on disk. */
function renderSurface(root, slug, url) {
  const path = `/articles/${slug}`;
  const html = builtFile(root, `.next/server/app${path}.html`);
  if (!html) throw new Error(`${slug}: rendered page .next/server/app${path}.html is not prerendered; build after its publication time`);
  const page = pageSurface(html.toString('utf8'));
  const images = [...new Set([...(page.meta['og:image'] ?? []), ...(page.meta['twitter:image'] ?? [])])].sort();
  if (!images.length) throw new Error(`${slug}: rendered page names no share image`);
  let share_images;
  try { share_images = Object.fromEntries(images.map(image => [image, builtShareImage(root, image)])); } catch (error) { throw new Error(`${slug}: ${error.message}`); }
  const robots = builtFile(root, '.next/server/app/robots.txt.body'), sitemap = builtFile(root, '.next/server/app/sitemap.xml.body');
  if (!robots || !sitemap) throw new Error('robots.txt or sitemap.xml is not prerendered in .next');
  const meta = JSON.parse(builtFile(root, `.next/server/app${path}.meta`)?.toString('utf8') ?? '{}');
  const routes = JSON.parse(builtFile(root, '.next/routes-manifest.json')?.toString('utf8') ?? '{"headers":[]}');
  const config = JSON.parse(builtFile(root, '.next/required-server-files.json')?.toString('utf8') ?? '{}').config ?? {};
  const x_robots_tag = [
    ...Object.entries(meta.headers ?? {}).filter(([key]) => key.toLowerCase() === 'x-robots-tag').map(([, value]) => String(value)),
    ...(routes.headers ?? []).filter(rule => new RegExp(rule.regex).test(path)).flatMap(rule => rule.headers.filter(header => header.key.toLowerCase() === 'x-robots-tag').map(header => header.value)),
    ...(config.env?.MIGRATION_PREVIEW === 'true' ? ['noindex, nofollow'] : []),
  ];
  const surface = {
    page_sha256: digest(page), share_images, x_robots_tag,
    robots_allowed: Object.fromEntries(crawlers.map(agent => [agent, robotsAllow(robots.toString('utf8'), agent, path)])),
    in_sitemap: sitemap.toString('utf8').includes(`<loc>${url}</loc>`),
  };
  return { render: surface, render_sha256: digest(surface) };
}
export function inventory(siteRoot, { render = false } = {}) {
  const root = realpathSync(siteRoot);
  const extensions = new Set(['.ts', '.tsx', '.js', '.jsx', '.css', '.json']);
  const templates = ['src', 'app', 'components', 'lib'].flatMap(dir => walk(root, dir))
    .filter(path => extensions.has(extname(path)) && path !== 'src/data/articles.json');
  templates.push(...readdirSync(root).filter(path => /^(?:next|astro)\.config\./.test(path) || ['package.json', 'package-lock.json'].includes(path)));
  for (const path of ['public/robots.txt', 'public/llms.txt']) if (existsSync(safePath(root, path))) templates.push(path);
  templates.push(...walk(root, 'public/fonts'));
  for (const path of ['public/assets/hyperdrift-logo.svg', 'public/brand/traction/lockup-share.png', 'public/brand/traction/og-dark.jpg']) if (existsSync(safePath(root, path))) templates.push(path);
  const template_files = fileMap(root, templates), template_sha256 = digest(template_files);
  const catalogue = JSON.parse(readFileSync(safePath(root, 'src/data/articles.json'), 'utf8'));
  if (!Array.isArray(catalogue)) throw new Error('Article catalogue must be an array');
  const slugs = new Set();
  const articles = catalogue.map(metadata => {
    const slug = metadata.slug;
    if (typeof slug !== 'string' || !/^[a-zA-Z0-9][a-zA-Z0-9_-]*$/.test(slug) || slugs.has(slug)) throw new Error(`Invalid or duplicate article slug: ${slug}`);
    slugs.add(slug);
    const bodyPath = `content/articles/${slug}.md`, bodyFile = safePath(root, bodyPath);
    const body = existsSync(bodyFile) ? readFileSync(bodyFile, 'utf8') : '';
    const bodyAssets = [...body.matchAll(/(?:\]\(|[\s(="'])(\/[^/\s)<>"']+)/g)].map(match => match[1]);
    const paths = [bodyPath, ...[...strings(metadata), ...bodyAssets].flatMap(value => localAsset(root, value))];
    const material = { metadata, files: fileMap(root, paths) };
    const url = `${origin}/articles/${slug}`;
    // The share card and page exist only for dated articles in a production build; drafts carry no render.
    const rendered = !render ? {} : metadata.publishedAt === null || metadata.publishedAt === undefined
      ? { render_sha256: null } : renderSurface(root, slug, url);
    return { slug, url, published_at: metadata.publishedAt, material, content_sha256: digest(material), template_sha256, ...rendered };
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
// Before the build only the content can be bound; after it, the render is bound too. Shared source that renders the
// same page, card and discovery facts reopens nothing.
function matches(record, article) {
  if (record.url !== article.url || record.content_sha256 !== article.content_sha256) return false;
  return !Object.hasOwn(article, 'render_sha256') || (hex.test(record.render_sha256 ?? '') && record.render_sha256 === article.render_sha256);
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
export function check(siteRoot, { now = Date.now(), trustedBaselineSha256 = TRUSTED_BASELINE_SHA256, render = false } = {}) {
  const root = realpathSync(siteRoot), manifest = inventory(root, { render });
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
    else if (render && [...receipts.receipts, ...baseline.entries].some(record => record.url === article.url && record.content_sha256 === article.content_sha256)) findings.push(`${article.slug}: rendered page, share image or discovery facts differ from the reviewed render`);
    else findings.push(`${article.slug}: indexing review missing or stale (content, metadata or assets changed)`);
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
  const result = check(siteRoot, { now, trustedBaselineSha256, render: true });
  if (!preview && result.findings.length) throw new Error(result.findings.join('\n'));
  const record = { schema_version: 1, preview, source_sha256: result.source_sha256, output_files: outputFiles(siteRoot), created_at: new Date(now).toISOString() };
  writeFileSync(resolve(siteRoot, '.hd-indexing-build.json'), `${JSON.stringify(record, null, 2)}\n`);
  return record;
}
export function verifyBuild(siteRoot, { now = Date.now(), trustedBaselineSha256 = TRUSTED_BASELINE_SHA256 } = {}) {
  if (builtAsPreview(siteRoot)) throw new Error('Preview build configuration cannot be released; rebuild in production mode');
  const record = JSON.parse(readFileSync(resolve(siteRoot, '.hd-indexing-build.json'), 'utf8'));
  if (record.schema_version !== 1 || record.preview !== false) throw new Error('Preview or unrecognised indexing build record cannot be released');
  const result = check(siteRoot, { now, trustedBaselineSha256, render: true });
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
    if (args[0] === '--manifest') console.log(JSON.stringify(inventory(root, { render: true }), null, 2));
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
