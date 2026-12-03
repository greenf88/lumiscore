// Exact known library resources only; no global graph scan and no data writes.
import fs from 'node:fs';
import { createHash } from 'node:crypto';
const root = 'outputs/catalog-400-20261130/';
const cache = root + 'kb-details/';
fs.mkdirSync(cache, { recursive: true });
const rows = JSON.parse(fs.readFileSync(root + 'kb-edition-corroboration.json', 'utf8')).records;
const nodes = [...new Set(rows.flatMap(row => Object.entries(row.properties).filter(([key]) => /schema.org\/(author|contributor|publication|translationOfWork|genre)$/.test(key)).flatMap(([, values]) => values.filter(v => v.type === 'uri').map(v => v.value))))].sort();
if (nodes.some(value => !/^https?:\/\/data\.bibliotheken\.nl\//.test(value))) throw Error('Unexpected external graph node');
const limit = Number(process.env.CATALOG400_KB_BATCHES ?? '0');
if (!Number.isSafeInteger(limit) || limit < 0 || limit > 40) throw Error('Bounded 0..40 batches required');
let fetched = 0, seen = 0;
const result = [];
for (let start = 0; start < nodes.length; start += 50) {
  const chunk = nodes.slice(start, start + 50);
  const query = 'SELECT ?node ?p ?value WHERE { VALUES ?node { ' + chunk.map(n => '<' + n + '>').join(' ') + ' } GRAPH ?graph { ?node ?p ?value } } LIMIT 9000';
  const path = cache + 'details-' + createHash('sha256').update(query).digest('hex') + '.json';
  if (fs.existsSync(path)) {
    const r = JSON.parse(fs.readFileSync(path, 'utf8'));
    if (r.error) throw Error('Prior source error; inspect before explicit retry');
    result.push({ path, ...r }); seen += chunk.length; continue;
  }
  if (fetched >= limit) continue;
  const record = { endpoint: 'https://data.bibliotheken.nl/sparql', checkedAt: new Date().toISOString(), query, status: null, error: null, nodes: chunk };
  fetched++;
  try {
    const url = new URL(record.endpoint); url.searchParams.set('query', query);
    const response = await fetch(url, { redirect: 'error', headers: { Accept: 'application/sparql-results+json', 'User-Agent': 'LumiScore-catalogue-review/20261130' }, signal: AbortSignal.timeout(40_000) });
    record.status = response.status;
    if (!response.ok) throw Error('HTTP ' + response.status);
    let size = 0; const chunks = [];
    for await (const data of response.body) { size += data.length; if (size > 4_000_000) throw Error('Body exceeds 4MB'); chunks.push(data); }
    const body = Buffer.concat(chunks);
    record.bytes = size; record.sha256 = createHash('sha256').update(body).digest('hex');
    record.data = JSON.parse(body.toString('utf8'));
    if (!Array.isArray(record.data.results?.bindings) || record.data.results.bindings.length >= 9000) throw Error('Unexpected or truncated data');
  } catch (e) { record.error = e.name + ': ' + e.message; }
  fs.writeFileSync(path, JSON.stringify(record, null, 2));
  if (record.error) throw Error(record.error + '; no automatic retry');
  result.push({ path, ...record }); seen += chunk.length;
  console.log(JSON.stringify({ fetched, seen, totalNodes: nodes.length, rows: record.data.results.bindings.length }));
  await new Promise(resolve => setTimeout(resolve, 1250));
}
fs.writeFileSync(root + 'kb-details-manifest.json', JSON.stringify({ checkedAt: new Date().toISOString(), totalNodes: nodes.length, examinedNodes: seen, fetched, complete: seen === nodes.length, sources: result.map(r => ({ path: r.path, status: r.status, checkedAt: r.checkedAt, sha256: r.sha256, nodes: r.nodes.length, rows: r.data.results.bindings.length })) }, null, 2));
console.log(JSON.stringify({ fetched, seen, totalNodes: nodes.length, complete: seen === nodes.length }));
