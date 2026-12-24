// Real route and components against a loopback-only catalogue fixture.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { writeFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import descriptions from '../lib/collections/reviewed-dutch-series-descriptions.json' with { type: 'json' };

const port = 3147;
const origin = 'http://127.0.0.1:' + port;
const canonicalHost = 'https://lumisco.re';
const runner = fileURLToPath(new URL('./seo-critical-local.mjs', import.meta.url));
const child = spawn(process.execPath, [runner, '--dutch-series-review', '--port=' + port], {
  stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true,
});
let log = '';
const decode = value => value.replace(/&(?:amp|quot|lt|gt|#x27|#39);/g, entity => ({
  '&amp;': '&', '&quot;': '"', '&lt;': '<', '&gt;': '>', '&#x27;': "'", '&#39;': "'",
})[entity]);
function attributes(element) {
  return Object.fromEntries([...element.matchAll(/([\w:-]+)="([^"]*)"/g)]
    .map(match => [match[1], decode(match[2])]));
}
async function request(path, timeout = 25000) {
  try {
    return await fetch(origin + path, { redirect: 'manual', signal: AbortSignal.timeout(timeout) });
  } catch (error) {
    throw new Error('Loopback request failed for ' + path + '\n' + log, { cause: error });
  }
}
async function page(path, timeout) {
  const response = await request(path, timeout);
  const raw = await response.text();
  const head = raw.match(/<head\b[^>]*>([\s\S]*?)<\/head>/i)?.[1];
  assert.ok(head, path + ' original HTML head');
  const body = raw.slice(raw.indexOf('</head>') + 7);
  const visible = decode(body.replace(/<(script|style|template)\b[^>]*>[\s\S]*?<\/\1>/gi, ''));
  const tags = type => [...head.matchAll(new RegExp('<' + type + '\\b[^>]*>', 'gi'))].map(match => attributes(match[0]));
  const nodes = [...raw.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)]
    .flatMap(match => { const data = JSON.parse(match[1]); return data['@graph'] ?? [data]; });
  return { status: response.status, visible, metadata: tags('meta'), links: tags('link'), nodes };
}
try {
  await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(Error('Local SSR timeout\n' + log)), 45000);
    for (const stream of [child.stdout, child.stderr]) stream.on('data', data => {
      log = (log + data).slice(-6000);
      if (log.includes('SYNTHETIC SEO SSR PREVIEW')) { clearTimeout(timer); resolve(); }
    });
    child.once('error', error => { clearTimeout(timer); reject(error); });
    child.once('exit', code => { clearTimeout(timer); reject(Error('Local SSR exited ' + code + '\n' + log)); });
  });
  // The first request compiles the route in the local Vite SSR runner.
  const sitemapResponse = await request('/sitemap-pages.xml', 75000);
  assert.equal(sitemapResponse.status, 200);
  const sitemap = new Set([...(await sitemapResponse.text()).matchAll(/<loc>(.*?)<\/loc>/g)].map(match => match[1]));
  const rows = [];
  for (const entry of descriptions) {
    const nl = '/nl/collection/' + entry.slug;
    const en = '/en/collection/' + entry.slug;
    const dutch = await page(nl, rows.length === 0 ? 75000 : 25000);
    assert.equal(dutch.status, 200, nl);
    assert.ok(dutch.visible.includes(entry.intro), 'Visible Dutch intro ' + nl);
    for (const source of entry.sources) assert.ok(dutch.visible.includes('href="' + source.url + '"'), 'Visible source ' + nl);
    assert.ok(dutch.visible.includes('href="/nl/book/2'), 'Catalogue book link ' + nl);
    assert.equal((dutch.visible.match(/<h1\b/g) ?? []).length, 1, nl);
    assert.deepEqual(dutch.metadata.filter(tag => tag.name === 'description').map(tag => tag.content), [entry.snippet], nl);
    assert.deepEqual(dutch.links.filter(tag => tag.rel === 'canonical').map(tag => tag.href), [canonicalHost + nl], nl);
    assert.ok(dutch.metadata.some(tag => tag.name === 'robots' && tag.content === 'index, follow'), nl);
    assert.ok(dutch.links.every(tag => !tag.hreflang), nl);
    const pageNode = dutch.nodes.find(node => node['@type'] === 'CollectionPage');
    assert.equal(pageNode?.description, entry.intro, nl);
    assert.ok(dutch.nodes.some(node => node['@type'] === 'BreadcrumbList' && node.itemListElement.at(-1)?.item === canonicalHost + nl), nl);
    const seriesNode = dutch.nodes.find(node => node['@type'] === 'BookSeries');
    assert.equal(seriesNode?.description, entry.collectionType === 'series' ? entry.intro : undefined, nl);
    assert.ok(sitemap.has(canonicalHost + nl), nl);
    const english = await page(en);
    assert.equal(english.status, 200, en);
    assert.ok(!english.visible.includes(entry.intro), en);
    assert.ok(english.metadata.some(tag => tag.name === 'robots' && tag.content === 'noindex, follow'), en);
    assert.ok(english.links.every(tag => tag.rel !== 'canonical' && !tag.hreflang), en);
    assert.ok(english.nodes.every(node => node.description !== entry.intro), en);
    assert.ok(!sitemap.has(canonicalHost + en), en);
    rows.push({ nl, en, description: true, sourceLinks: entry.sources.length, canonical: true, breadcrumbs: true,
      englishPolicyRetained: true, collectionType: entry.collectionType });
  }
  const unreviewed = await page('/nl/collection/synthetic-series');
  assert.ok(unreviewed.visible.includes('Ontdek de boeken van Synthetic series'));
  assert.ok(!unreviewed.visible.includes('Synthetic English series description.'));
  assert.ok(unreviewed.nodes.every(node => !node.description));
  const missing = await page('/nl/collection/onbekende-reeks');
  assert.equal(missing.status, 404);
  const directory = new URL('../outputs/catalog-400-20261130/dutch-series-20261221/', import.meta.url);
  await mkdir(directory, { recursive: true });
  const proof = { testedAt: new Date().toISOString(), scope: 'Loopback application SSR with synthetic catalogue and Dutch-only editions',
    rows, unreviewedFallback: true, missingRoute: true, databaseWrites: 0 };
  await writeFile(new URL('original-html-proof.json', directory), JSON.stringify(proof, null, 2) + '\n');
  console.log(JSON.stringify({ dutchPages: rows.length, englishControls: rows.length, extraControls: 2, sitemap: true, databaseWrites: 0 }));
} finally {
  child.kill('SIGTERM');
}
