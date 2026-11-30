// Join already cached bibliographic relationships for human review. No fetches.
import fs from 'node:fs';
import { equivalentIsbn } from './catalog400-review-register.mjs';
const root = 'outputs/catalog-400-20261130/';
const read = path => JSON.parse(fs.readFileSync(path, 'utf8'));
const corpus = read(root + 'kb-edition-corroboration.json');
const nodes = new Map();
for (const file of fs.readdirSync(root + 'kb-details/')) {
  const source = read(root + 'kb-details/' + file);
  if (source.error || source.status !== 200) continue;
  for (const row of source.data.results.bindings) {
    const key = row.node?.value;
    if (!key || !row.p?.value || !row.value) continue;
    if (!nodes.has(key)) nodes.set(key, {});
    const node = nodes.get(key);
    if (!node[row.p.value]) node[row.p.value] = [];
    if (!node[row.p.value].some(v => v.value === row.value.value)) node[row.p.value].push(row.value);
  }
}
const values = (object, property) => (object?.[property] ?? []).map(v => v.value);
const schema = 'http://schema.org/';
const label = 'http://www.w3.org/2000/01/rdf-schema#label';
const related = (row, predicate) => values(row.properties, schema + predicate).map(id => ({
  id, names: values(nodes.get(id), schema + 'name'), labels: values(nodes.get(id), label),
  types: values(nodes.get(id), 'http://www.w3.org/1999/02/22-rdf-syntax-ns#type'),
  languages: values(nodes.get(id), schema + 'inLanguage'),
  authorities: values(nodes.get(id), schema + 'sameAs'),
}));
const candidates = read(root + 'candidate-register.json').candidates;
const output = candidates.filter(c => c.proposedGroup === 'nl' && c.decision === 'unmatched_requires_substantive_review' && c.facts.authorKeys.length && c.facts.isbns.length).map(c => {
  const isbns = new Set(c.facts.isbns.map(equivalentIsbn));
  return {
    candidateId: c.candidateId, title: c.title, sourceAuthorLabel: c.author,
    state: 'bibliographic_relationships_require_role_and_identity_review',
    editions: corpus.records.filter(r => isbns.has(r.isbn13)).map(row => ({
      isbn13: row.isbn13, book: row.book,
      titles: values(row.properties, schema + 'name'),
      statementsOfResponsibility: values(row.properties, label),
      languages: values(row.properties, schema + 'inLanguage'),
      years: values(row.properties, 'http://purl.org/dc/terms#issued'),
      authorRelationships: related(row, 'author'),
      contributorRelationships: related(row, 'contributor'),
      originalWork: related(row, 'translationOfWork'),
      genres: related(row, 'genre'),
      publication: values(row.properties, schema + 'publication').map(id => ({ id, fields: nodes.get(id) ?? null })),
      receipts: row.receipts,
    })),
    // A graph creator link alone does not prove author/translator responsibility.
    approved: false, hostedAccepted: false,
  };
});
fs.writeFileSync(root + 'kb-review-context.json', JSON.stringify({ checkedAt: new Date().toISOString(), candidates: output }, null, 2));
console.log(JSON.stringify({ candidates: output.length, withEditionEvidence: output.filter(c => c.editions.length).length, libraryNodes: nodes.size, approved: 0 }));
