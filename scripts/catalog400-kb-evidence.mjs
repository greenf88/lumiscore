// Read-only exact-ISBN library corroboration. Research cache stays in outputs/.
// No sources/ writes, no publication and no automatic identity approval.
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { equivalentIsbn } from './catalog400-review-register.mjs';
const root = 'outputs/catalog-400-20261130/';
const cache = root + 'kb-cache/';
fs.mkdirSync(cache, { recursive: true });
const endpoint = 'https://data.bibliotheken.nl/sparql';
const oldCache = 'catalog/nl-scale-20261102/sources/';
const read = path => JSON.parse(fs.readFileSync(path, 'utf8'));
const candidates = read(root + 'candidate-register.json').candidates.filter(c => c.proposedGroup === 'nl' && c.decision === 'unmatched_requires_substantive_review' && c.facts.isbns.length && c.facts.authorKeys.length);
const isbns = [...new Set(candidates.flatMap(c => c.facts.isbns.map(equivalentIsbn)).filter(Boolean))].sort();
const evidence = new Map(), queried = new Set();
let cachedResponses = 0;
function ingest(record, path) {
  if (record.status !== 200 || record.error || !Array.isArray(record.data?.results?.bindings)) return;
  const rows = record.data.results.bindings;
  if (rows.length >= 9000) return; // A truncated source cannot establish absence.
  const values = record.query?.match(/VALUES\s+\?isbn\s*\{([^}]+)\}/i)?.[1] ?? '';
  for (const value of values.match(/(?:97[89]\d{10}|\d{9}[\dX])/g) ?? []) {
    const canonical = equivalentIsbn(value);
    if (canonical) queried.add(canonical);
  }
  for (const row of rows) {
    const canonical = equivalentIsbn(row.isbn?.value);
    if (!canonical || !row.book?.value || !row.p?.value || !row.value) continue;
    const key = canonical + '|' + row.book.value;
    if (!evidence.has(key)) evidence.set(key, { isbn13: canonical, book: row.book.value, properties: {}, authorNames: [], receipts: [] });
    const e = evidence.get(key);
    const prop = row.p.value;
    if (!e.properties[prop]) e.properties[prop] = [];
    if (!e.properties[prop].some(p => JSON.stringify(p) === JSON.stringify(row.value))) e.properties[prop].push(row.value);
    if (row.authorName?.value && !e.authorNames.includes(row.authorName.value)) e.authorNames.push(row.authorName.value);
    if (!e.receipts.some(r => r.path === path)) e.receipts.push({ path, checkedAt: record.checkedAt, responseSha256: record.sha256 });
  }
  cachedResponses++;
}
for (const directory of [oldCache, cache]) for (const file of fs.readdirSync(directory).filter(f => /^kb-.*\.json$/.test(f))) ingest(read(directory + file), directory + file);
const missing = isbns.filter(value => !queried.has(value));
const requested = Number(process.env.CATALOG400_KB_BATCHES ?? '0');
if (!Number.isSafeInteger(requested) || requested < 0 || requested > 30) throw Error('Explicit bounded batch count 0..30 required');
let requests = 0;
const save = () => {
  const rows = [...evidence.values()].filter(e => isbns.includes(e.isbn13));
  const failures = fs.readdirSync(cache).filter(f => /^kb-.*\.json$/.test(f)).map(f => read(cache + f)).filter(r => r.error).map(r => ({ at: r.checkedAt, status: r.status, error: r.error }));
  const output = { checkedAt: new Date().toISOString(), endpoint, license: 'CC0 bibliographic data; source text rights remain separate', status: 'corroboration_only_not_approval', candidates: candidates.length, uniqueISBNs: isbns.length, queriedISBNs: isbns.filter(x => queried.has(x)).length, ISBNsWithRecords: new Set(rows.map(x => x.isbn13)).size, requestsThisRun: requests, cachedResponses, failures, records: rows };
  fs.writeFileSync(root + 'kb-edition-corroboration.json', JSON.stringify(output, null, 2));
  console.log(JSON.stringify({ candidates: output.candidates, uniqueISBNs: output.uniqueISBNs, queriedISBNs: output.queriedISBNs, ISBNsWithRecords: output.ISBNsWithRecords, requestsThisRun: requests, failures: failures.length }));
};
save();
for (let start = 0; start < Math.min(missing.length, requested * 30); start += 30) {
  const values = missing.slice(start, start + 30);
  const query = 'PREFIX schema: <http://schema.org/>\nSELECT ?isbn ?book ?p ?value ?authorName WHERE { GRAPH <http://data.bibliotheken.nl/nbt> { VALUES ?isbn { ' + values.map(JSON.stringify).join(' ') + ' } ?book schema:isbn ?isbn ; ?p ?value . OPTIONAL { ?book schema:author ?a . ?a schema:name ?authorName } } } LIMIT 9000';
  const path = cache + 'kb-' + createHash('sha256').update(endpoint + '\n' + query).digest('hex') + '.json';
  if (fs.existsSync(path)) throw Error('Prior response exists; inspect failure before retrying');
  const record = { source: 'KB Nederlandse Bibliografie Totaal', license: 'CC0', licenseUrl: 'https://data.bibliotheken.nl/', endpoint, query, checkedAt: new Date().toISOString(), status: null, error: null };
  requests++;
  try {
    const url = new URL(endpoint); url.searchParams.set('query', query);
    const response = await fetch(url, { headers: { Accept: 'application/sparql-results+json', 'User-Agent': 'LumiScore-catalogue-review/20261130' }, signal: AbortSignal.timeout(40_000), redirect: 'error' });
    record.status = response.status;
    record.contentType = response.headers.get('content-type');
    if (!response.ok) throw Error('HTTP ' + response.status);
    const chunks = []; let bytes = 0;
    for await (const chunk of response.body) {
      bytes += chunk.length;
      if (bytes > 4_000_000) throw Error('Source body exceeds 4MB');
      chunks.push(chunk);
    }
    const body = Buffer.concat(chunks);
    record.bytes = bytes; record.sha256 = createHash('sha256').update(body).digest('hex');
    record.data = JSON.parse(body.toString('utf8'));
    if (!Array.isArray(record.data.results?.bindings) || record.data.results.bindings.length >= 9000) throw Error('Invalid/truncated results; split before interpretation');
  } catch (error) { record.error = error.name + ': ' + error.message; }
  fs.writeFileSync(path, JSON.stringify(record, null, 2));
  if (record.error) { save(); throw Error(record.error + '; stored once, no automatic retry'); }
  ingest(record, path); save();
  if (start + 30 < Math.min(missing.length, requested * 30)) await new Promise(resolve => setTimeout(resolve, 1250));
}
