// Secondary identity triage using known library title/translation relationships.
// Every hit remains a review case. No Work is created, merged or approved.
import fs from 'node:fs';
import { publicCatalogIndex, reviewCandidate } from './catalog400-review-register.mjs';
const root = 'outputs/catalog-400-20261130/';
const read = path => JSON.parse(fs.readFileSync(path, 'utf8'));
const catalog = publicCatalogIndex(read(root + 'production-public-catalog.json').works);
const candidates = new Map(read(root + 'candidate-register.json').candidates.map(c => [c.candidateId, c]));
const nlContexts = read(root + 'kb-review-context.json').candidates;
const enContexts = fs.existsSync(root + 'loc-review-context.json') ? read(root + 'loc-review-context.json').books.map(book => ({
  candidateId: book.candidateId, editions: book.editions.map(e => ({ book: e.sourceUrl, titles: e.titles, originalWork: e.originalTitleStatements.map(title => ({ names: [title], labels: [], id: e.sourceUrl })) })),
})) : [];
const contexts = [...nlContexts, ...enContexts];
const findings = [];
for (const context of contexts) {
  const candidate = candidates.get(context.candidateId);
  if (!candidate) throw Error('Library context without candidate');
  const hints = context.editions.flatMap(e => [
    ...e.titles.map(title => ({ title, role: 'edition_title', source: e.book })),
    ...e.originalWork.flatMap(w => [...w.names, ...w.labels.filter(label => label.includes('. - ')).map(label => label.split('. - ')[0])].map(title => ({ title, role: 'translation_parent_title', source: w.id }))),
  ]);
  const matches = hints.map(hint => {
    const result = reviewCandidate({ ...candidate.source, originalTitle: hint.title }, catalog);
    return { ...hint, matchedWorkIds: result.matchedWorkIds, titleOnlyWorkIds: result.matchReasons.titleOnly };
  }).filter(m => m.matchedWorkIds.length || m.titleOnlyWorkIds.length);
  if (matches.length) findings.push({ candidateId: candidate.candidateId, group: candidate.proposedGroup, title: candidate.title, originalDecision: candidate.decision, decision: 'additional_library_identity_signal_requires_review', matches, approved: false });
}
const output = { checkedAt: new Date().toISOString(), scope: 'Complete cached KB NL and LC EN candidate contexts, using the existing central identity matcher. Missing evidence is unknown, not absence.', reviewedContexts: contexts.length, nlContexts: nlContexts.length, enContexts: enContexts.length, contextsWithLibraryRecords: contexts.filter(c => c.editions.length).length, withSignals: findings.length, findings, productionWrites: 0 };
fs.writeFileSync(root + 'library-identity-findings.json', JSON.stringify(output, null, 2));
console.log(JSON.stringify({ withAdditionalSignals: findings.length, examples: findings.slice(0, 7).map(f => ({ title: f.title, matches: [...new Set(f.matches.flatMap(m => [...m.matchedWorkIds, ...m.titleOnlyWorkIds]))] })) }));
