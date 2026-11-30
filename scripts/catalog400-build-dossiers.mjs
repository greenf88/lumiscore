// Reuse existing original editorial work; never invent missing content or dates.
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { editionIsbns, releaseBlockers } from './catalog400-dossier-contract.mjs';
import { singleEditionLanguage } from '../lib/catalog/import-integrity.ts';
const root = 'outputs/catalog-400-20261130/';
const read = path => JSON.parse(fs.readFileSync(path, 'utf8'));
const hash = value => createHash('sha256').update(value).digest('hex');
const candidates = new Map(read(root + 'candidate-register.json').candidates.map(c => [c.candidateId, c]));
const facts = new Map(read('catalog/catalog-400-20261130/primary-edition-facts.json').books.map(b => [b.candidateId, b]));
const old = read(root + 'reusable-editorial-drafts.json').entries.filter(e => e.contentStatus === 'reviewed_original_draft' && e.text);
const texts = [...old.map(e => ({ ...e, group: 'nl', draftSource: e.sourceFile, draftSourceSha256: hash(fs.readFileSync(e.sourceFile)), draftDate: '2026-11-02' })),
  ...read('catalog/catalog-400-20261130/editorial-nl-originals.json').books.map(e => ({ ...e, group: 'nl', draftSource: 'catalog/catalog-400-20261130/editorial-nl-originals.json', draftSourceSha256: hash(fs.readFileSync('catalog/catalog-400-20261130/editorial-nl-originals.json')), draftDate: '2026-11-30' })),
  ...read('catalog/catalog-400-20261130/editorial-en-texts.json').books.map(e => ({ ...e, group: 'en', draftSource: 'catalog/catalog-400-20261130/editorial-en-texts.json', draftSourceSha256: hash(fs.readFileSync('catalog/catalog-400-20261130/editorial-en-texts.json')), draftDate: '2026-11-30' }))];
if (new Set(texts.map(e => e.candidateId)).size !== texts.length) throw Error('A Work cannot enter both language cohorts');
const books = texts.map(text => {
  const c = candidates.get(text.candidateId);
  if (!c || c.decision !== 'unmatched_requires_substantive_review') throw Error('Editorial source needs current identity reconciliation');
  const fact = facts.get(c.candidateId);
  const chosen = c.source.editionCandidates.find(e => singleEditionLanguage((e.record.languages ?? []).map(l => l.key?.split('/').at(-1) ?? '')) === singleEditionLanguage([text.group]) && (!fact || editionIsbns(e.record).isbn13 === fact.isbn13));
  if (!chosen) throw Error('No matching exact edition in assigned group: ' + c.candidateId);
  const record = chosen.record;
  const isbn = editionIsbns(record);
  const book = {
    candidateId: c.candidateId, group: text.group,
    title: fact?.title ?? record.title, originalTitle: c.title,
    author: fact?.author ?? text.author ?? c.author,
    authorSourceAuthorities: c.facts.authorKeys,
    authorReviewed: !!fact, identityReviewedNew: false, reviewedWorkIdentity: null,
    identitySignals: { currentCatalogWorkIds: c.matchedWorkIds, openProposalNumbers: c.openProposalNumbers },
    firstPublicationYear: null,
    yearPolicy: 'Do not copy an OL Work first_publish_date or an edition date as the first Work year without independent review.',
    edition: { sourceId: record.key?.split('/').at(-1), ...isbn, title: fact?.title ?? record.title, language: text.group === 'nl' ? 'dut' : 'eng', publisher: fact?.publisher ?? record.publishers?.[0] ?? null, format: fact?.format ?? record.physical_format ?? null, editionPublished: fact?.editionPublished ?? record.publish_date ?? null, independentlyCorroborated: !!fact && !!fact.format, sourceRecordSha256: chosen.source?.recordSha256 ?? null },
    category: fact?.category ?? null, categoryReviewed: !!fact?.category,
    series: fact?.seriesEvidence ?? null, seriesReviewed: false,
    description: { language: text.group, text: text.text, sourceUrl: fact?.source ?? text.additionalSources?.[0] ?? 'https://openlibrary.org/works/' + c.candidateId.slice(3), reviewed: false, editorialDraftReviewed: true, draftDate: text.draftDate, reusedFrom: text.draftSource, reusedFileSha256: text.draftSourceSha256 },
    sources: [...new Set([...(text.additionalSources ?? []), ...(fact ? [fact.source] : []), 'https://openlibrary.org/books/' + record.key.split('/').at(-1)])],
    cover: { sourceUrl: record.covers?.[0] ? `https://covers.openlibrary.org/b/id/${record.covers[0]}-L.jpg?default=false` : null, sourceIdentityNotYetBrowserAccepted: true },
    hostedEvidence: null, approved: false,
  };
  return { ...book, releaseBlockers: releaseBlockers(book) };
});
const result = { at: new Date().toISOString(), status: 'editorial_work_in_progress_not_release_ready', counts: { nlOriginalDrafts: books.filter(b => b.group === 'nl').length, enOriginalDrafts: books.filter(b => b.group === 'en').length, approvedNL: 0, approvedEN: 0 }, books };
fs.writeFileSync(root + 'dossiers-review.json', JSON.stringify(result, null, 2));
console.log(JSON.stringify(result.counts));
