// Read-only bibliographic corroboration. No application cache or catalog writes.
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { equivalentIsbn } from './catalog400-review-register.mjs';
const root = 'outputs/catalog-400-20261130/';
const folder = root + 'loc-cache/';
fs.mkdirSync(folder, { recursive: true });
const read = file => JSON.parse(fs.readFileSync(file, 'utf8'));
const candidates = read(root + 'candidate-register.json').candidates.filter(c => c.proposedGroup === 'en' && c.decision === 'unmatched_requires_substantive_review' && c.facts.isbns.length && c.facts.authorKeys.length);
const draftIds = new Set(read(root + 'dossiers-review.json').books.map(b => b.candidateId));
candidates.sort((a, b) => Number(draftIds.has(b.candidateId)) - Number(draftIds.has(a.candidateId)) || a.candidateId.localeCompare(b.candidateId));
const selected = [...new Set(candidates.flatMap(c => c.source.editionCandidates.flatMap(e => [...(e.record.isbn_13 ?? []), ...(e.record.isbn_10 ?? [])]).map(equivalentIsbn)).filter(Boolean))];
const limit = Number(process.env.CATALOG400_LOC_BATCHES ?? '0');
if (!Number.isSafeInteger(limit) || limit < 0 || limit > 30) throw Error('Explicit bounded batch count 0..30 required');
const receipts = [];
let requests = 0;
for (let start = 0; start < selected.length; start += 10) {
  const isbns = selected.slice(start, start + 10);
  const endpoint = new URL('https://lx2.loc.gov/sru/lcdb');
  const query = isbns.map(isbn => 'bath.isbn=' + JSON.stringify(isbn)).join(' or ');
  for (const [key, value] of Object.entries({ version: '1.1', operation: 'searchRetrieve', query, maximumRecords: '50', recordSchema: 'marcxml' })) endpoint.searchParams.set(key, value);
  const key = createHash('sha256').update(endpoint.href).digest('hex');
  const path = folder + key + '.json';
  if (fs.existsSync(path)) {
    const receipt = read(path);
    receipts.push(receipt);
    if (receipt.error) throw Error('Stored failure needs review before retry: ' + path);
    continue;
  }
  if (requests >= limit) continue;
  const receipt = { at: new Date().toISOString(), url: endpoint.href, requestedIsbns: isbns, source: 'Library of Congress official SRU', docs: 'https://www.loc.gov/standards/z3950/lcserver.html', status: null, error: null, xmlFile: folder + key + '.xml', researchOnly: true, importApproved: false };
  requests++;
  try {
    const response = await fetch(endpoint, { redirect: 'error', headers: { Accept: 'application/xml', 'User-Agent': 'LumiScore-bibliographic-review/20261201' }, signal: AbortSignal.timeout(25_000) });
    receipt.status = response.status;
    if (!response.ok) throw Error('HTTP ' + response.status);
    let bytes = 0; const chunks = [];
    for await (const chunk of response.body) { bytes += chunk.length; if (bytes > 2_000_000) throw Error('Bibliographic response exceeds 2MB'); chunks.push(chunk); }
    const body = Buffer.concat(chunks), xml = body.toString('utf8');
    receipt.responseBodyBytes = bytes; receipt.sha256 = createHash('sha256').update(body).digest('hex');
    fs.writeFileSync(receipt.xmlFile, body);
    // XML is parsed separately using System.Xml with DTD/external resolution off.
    if (/<!DOCTYPE|<!ENTITY/i.test(xml) || /<(?:\w+:)?diagnostic\b/i.test(xml)) throw Error('Unexpected XML declaration/SRU diagnostic; unknown, not absence');
    const count = xml.match(/<(?:\w+:)?numberOfRecords>(\d+)</);
    if (!count) throw Error('Missing SRU total; unknown, not absence');
    receipt.totalRecords = Number(count[1]);
    if (receipt.totalRecords > 50) throw Error('Truncated response; split reviewed batch before use');
  } catch (error) { receipt.error = error.name + ': ' + error.message; }
  fs.writeFileSync(path, JSON.stringify(receipt, null, 2)); receipts.push(receipt);
  console.log(JSON.stringify({ requests, requested: isbns.length, status: receipt.status, records: receipt.totalRecords ?? null, error: receipt.error }));
  if (receipt.error) break;
  await new Promise(resolve => setTimeout(resolve, 1250));
}
const output = { at: new Date().toISOString(), source: 'LC SRU bibliography, not a license to reproduce synopsis/cover', status: 'corroboration_only_not_approval', candidates: candidates.length, uniqueISBNs: selected.length, queriedISBNs: new Set(receipts.filter(r => !r.error).flatMap(r => r.requestedIsbns)).size, requestsThisRun: requests, receipts };
fs.writeFileSync(root + 'loc-evidence-manifest.json', JSON.stringify(output, null, 2));
console.log(JSON.stringify({ candidates: output.candidates, uniqueISBNs: output.uniqueISBNs, queriedISBNs: output.queriedISBNs, failures: receipts.filter(r => r.error).length }));
