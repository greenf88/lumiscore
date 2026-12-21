// Resumable offline research register. No approval, database writes or downloads.
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { publicCatalogIndex, reviewCandidate } from './catalog400-review-register.mjs';
import { attachReviewedEditionSources } from './catalog400-edition-sources.mjs';
const root = 'outputs/catalog-400-20261130/';
const cache = 'C:/Users/rickg/Documents/Codex/2026-09-18/ga-x20/work/lumiscore-nl-expansion-scale-20261102/.research-cache/nl-scale-20261102/';
const read = path => JSON.parse(fs.readFileSync(path, 'utf8'));
const old = read(root + 'candidate-register.json');
if (old.approvedNL || old.approvedEN || old.candidates.some(c => c.approved || c.hostedAccepted)) throw Error('Approved acceptance exists; reconcile review evidence before rebuilding');
const catalog = read(root + 'production-public-catalog.json');
const index = publicCatalogIndex(catalog.works);
const workSources = new Map(read(root + 'offline-work-sources.json').rows.map(x => [x.key, x]));
const authors = new Map(read(cache + 'authors-extract.json').records.map(x => [x.record.key, x.record]));
const selection = read(root + 'source-selection.json');
const enEditions = read(root + 'offline-en-edition-sources.json').works;
// Open proposal identities are conservative collision signals, never approval.
const proposalsRaw = read(root + 'open-pr-snapshot.json');
const proposalItems = Array.isArray(proposalsRaw) ? proposalsRaw : proposalsRaw.items ?? proposalsRaw.prs;
if (!Array.isArray(proposalItems) || !proposalItems.length) throw Error('Missing open proposal snapshot; never assume no overlap');
const proposals = proposalItems.map(p => {
  const text = JSON.stringify(p);
  return { number: p.number ?? p.pr_number, workKeys: [...new Set(text.match(/OL\d+W/g) ?? [])], isbns: [...new Set(text.match(/97[89]\d{10}/g) ?? [])] };
});
const combined = new Map(old.candidates.map(c => [c.candidateId, { source: c.source, proposedGroup: c.proposedGroup }]));
for (const [workKey, editions] of Object.entries(enEditions)) {
  const source = workSources.get(workKey);
  if (!source) continue;
  const work = source.record;
  const authorFacts = (work.authors ?? []).map(a => authors.get(a.author?.key)).filter(Boolean).map(a => ({ key: a.key, name: a.name, aliases: a.alternate_names ?? [] }));
  const candidate = {
    candidateId: 'ol:' + workKey.split('/').at(-1), title: work.title,
    originalTitle: work.title, author: authorFacts.map(a => a.name).join(' / '),
    sourceWorkKeys: [workKey], sourceAuthorFacts: authorFacts,
    unresolvedAuthorKeys: (work.authors ?? []).map(a => a.author?.key).filter(k => !authors.has(k)),
    editionCandidates: editions.map(e => ({ record: e.record, source: { url: 'https://archive.org/download/ol_dump_2026-09-30/ol_dump_editions_2026-09-30.txt.gz', recordSha256: e.recordSha256, revision: e.revision, modified: e.modified } })),
    sourceWork: { url: 'https://openlibrary.org' + workKey, recordSha256: source.recordSha256, revision: source.revision, modified: source.modified },
    selectionSignal: selection.en.find(e => e.key === workKey)?.signal ?? null,
  };
  if (!combined.has(candidate.candidateId)) combined.set(candidate.candidateId, { source: candidate, proposedGroup: 'en' });
  else {
    const previous = combined.get(candidate.candidateId);
    previous.alternativeGroup = 'en';
    previous.source.editionCandidates = [...(previous.source.editionCandidates ?? []), ...candidate.editionCandidates];
    previous.source.sourceAuthorFacts = [...(previous.source.sourceAuthorFacts ?? []), ...authorFacts];
  }
}
const additionsPath='catalog/catalog-400-20261130/supplemental-edition-sources.json';
if(fs.existsSync(additionsPath))attachReviewedEditionSources(combined,read(additionsPath).books);
for (const c of combined.values()) {
  if (!c.source) continue;
  c.source.editionCandidates = [...new Map((c.source.editionCandidates ?? []).map(e => [e.record?.key ?? JSON.stringify(e), e])).values()];
  c.source.sourceAuthorFacts = [...new Map((c.source.sourceAuthorFacts ?? []).map(a => [a.key, a])).values()];
}
const rows = [...combined.values()].map(c => {
  if (!c.source) throw Error('Missing source dossier; never silently discard');
  return { ...reviewCandidate(c.source, index, proposals), ...c };
});
const counts = {};
for (const c of rows) counts[c.decision] = (counts[c.decision] ?? 0) + 1;
const output = { target: { nl: 200, en: 200 }, updatedAt: new Date().toISOString(), baseline: old.baseline, counts, approvedNL: 0, approvedEN: 0, candidates: rows };
fs.writeFileSync(root + 'candidate-register.json', JSON.stringify(output, null, 2));
const eligible = rows.filter(c => c.decision === 'unmatched_requires_substantive_review' && c.facts.isbns.length && c.facts.authorKeys.length);
const excerpt = eligible.map(c => {
  const key = '/works/' + c.facts.workKeys[0];
  const w = workSources.get(key)?.record;
  const description = typeof w?.description === 'string' ? w.description : w?.description?.value ?? '';
  return { candidateId: c.candidateId, proposedGroup: c.proposedGroup, title: c.title, author: c.author, isbns: c.facts.isbns, descriptionWords: description.trim().split(/\s+/).filter(Boolean).length, descriptionSourceSha256: createHash('sha256').update(description).digest('hex'), subjects: w?.subjects ?? [], requires: ['substantive_identity_review', 'edition_corroboration', 'original_summary', 'cover_identity_and_bytes', 'hosted_acceptance'] };
});
fs.writeFileSync(root + 'substantive-review-queue.json', JSON.stringify(excerpt, null, 2));
console.log(JSON.stringify({ total: rows.length, counts, queue: excerpt.length, queueByGroup: { nl: excerpt.filter(c => c.proposedGroup === 'nl').length, en: excerpt.filter(c => c.proposedGroup === 'en').length }, approvedNL: 0, approvedEN: 0 }));
