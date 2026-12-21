// Reuse existing original editorial work; never invent missing content or dates.
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { descriptionSource, editionIsbns, releaseBlockers, reviewedEditionField, reviewedSourceCoverId, reviewedFirstPublicationYear, reviewedTitleAliases } from './catalog400-dossier-contract.mjs';
import { singleEditionLanguage } from '../lib/catalog/import-integrity.ts';
import { publicCatalogIndex, reviewCandidate } from './catalog400-review-register.mjs';
import { applyBoundReview, bindHostedProof } from './catalog400-acceptance-binding.mjs';
import { activeResearchDrafts } from './catalog400-selection.mjs';
import { reviewedAuthorSource } from './catalog400-author-identity.mjs';
import { reviewedEditionLanguage } from './catalog400-edition-sources.mjs';
const root = 'outputs/catalog-400-20261130/';
const read = path => JSON.parse(fs.readFileSync(path, 'utf8'));
const hash = value => createHash('sha256').update(value).digest('hex');
const candidates = new Map(read(root + 'candidate-register.json').candidates.map(c => [c.candidateId, c]));
const facts = new Map(read('catalog/catalog-400-20261130/primary-edition-facts.json').books.map(b => [b.candidateId, b]));
const kb = new Map(read(root + 'kb-review-context.json').candidates.map(c => [c.candidateId, c]));
const lc = fs.existsSync(root + 'loc-review-context.json') ? new Map(read(root + 'loc-review-context.json').books.map(c => [c.candidateId, c])) : new Map();
const libraryIdentity = new Map(read(root + 'library-identity-findings.json').findings.map(c => [c.candidateId, c]));
const publicWorks = read(root + 'production-public-catalog.json').works;
const catalogIndex = publicCatalogIndex(publicWorks);
const decisionsPath = 'catalog/catalog-400-20261130/review-decisions.json';
const decisions = new Map((fs.existsSync(decisionsPath) ? read(decisionsPath).books : []).map(b => [b.candidateId, b]));
const hostedPath = root + 'bound-hosted-evidence.json';
const hosted = new Map((fs.existsSync(hostedPath) ? read(hostedPath).books : []).map(b => [b.candidateId, b]));
const old = read(root + 'reusable-editorial-drafts.json').entries.filter(e => e.contentStatus === 'reviewed_original_draft' && e.text);
const texts = [...old.map(e => ({ ...e, group: 'nl', draftSource: e.sourceFile, draftSourceSha256: hash(fs.readFileSync(e.sourceFile)), draftDate: '2026-11-02' })),
  ...read('catalog/catalog-400-20261130/editorial-nl-originals.json').books.map(e => ({ ...e, group: 'nl', draftSource: 'catalog/catalog-400-20261130/editorial-nl-originals.json', draftSourceSha256: hash(fs.readFileSync('catalog/catalog-400-20261130/editorial-nl-originals.json')), draftDate: e.draftDate ?? '2026-11-30' })),
  ...read('catalog/catalog-400-20261130/editorial-en-texts.json').books.map(e => ({ ...e, group: 'en', draftSource: 'catalog/catalog-400-20261130/editorial-en-texts.json', draftSourceSha256: hash(fs.readFileSync('catalog/catalog-400-20261130/editorial-en-texts.json')), draftDate: e.draftDate ?? '2026-11-30' }))];
if (new Set(texts.map(e => e.candidateId)).size !== texts.length) throw Error('A Work cannot enter both language cohorts');
// Prefer the later source/role-reviewed NL dossiers over their earlier drafts.
// This reconciles one Work, rather than counting a second description as a book.
const byId = new Map(texts.map(text => [text.candidateId, text]));
for (const b of read('catalog/catalog-400-20261130/editorial-dossiers.json').books) byId.set(b.candidateId, {
  ...b, author: b.author.name, text: b.description.text, sourceUrl: b.description.sourceUrl,
  additionalSources: b.sources.map(source => source.url), group: 'nl',
  draftSource: 'catalog/catalog-400-20261130/editorial-dossiers.json',
  draftSourceSha256: hash(fs.readFileSync('catalog/catalog-400-20261130/editorial-dossiers.json')), draftDate: b.reviewDate,
});
const exclusionsPath = 'catalog/catalog-400-20261130/selection-exclusions.json';
const selection = activeResearchDrafts([...byId.values()], fs.existsSync(exclusionsPath) ? read(exclusionsPath).exclusions : []);
const books = selection.map(text => {
  const aliases = reviewedTitleAliases(text.aliases);
  const c = candidates.get(text.candidateId);
  if (!c || c.decision !== 'unmatched_requires_substantive_review') throw Error('Editorial source needs current identity reconciliation');
  const fact = facts.get(c.candidateId);
  const identitySource = reviewedAuthorSource(c.source, fact);
  const expectedIsbn = fact?.isbn13 ?? text.edition?.isbn13 ?? text.isbn13;
  const chosen = c.source.editionCandidates.find(e => reviewedEditionLanguage(e.record, fact) === singleEditionLanguage([text.group]) && (!expectedIsbn || editionIsbns(e.record, expectedIsbn).isbn13 === expectedIsbn) && (!fact?.editionSourceId || e.record.key?.split('/').at(-1) === fact.editionSourceId));
  if (!chosen) throw Error('No matching exact edition in assigned group: ' + c.candidateId);
  const record = chosen.record;
  const coverId = reviewedSourceCoverId(record, fact);
  const isbn = editionIsbns(record, expectedIsbn);
  const corroboratingRecords = (kb.get(c.candidateId)?.editions ?? []).filter(e => e.isbn13 === isbn.isbn13);
  const languages = [...new Set(corroboratingRecords.flatMap(e => e.languages))];
  const lcRecords = (lc.get(c.candidateId)?.editions ?? []).filter(e => e.isbn13 === isbn.isbn13);
  const lcLanguages = [...new Set(lcRecords.map(e => singleEditionLanguage([e.language ?? ''])).filter(Boolean))];
  const expectedLanguage = singleEditionLanguage([text.group]);
  const sourceLanguageConflict = (languages.length > 0 && !languages.includes(text.group)) || (lcLanguages.length > 0 && !lcLanguages.includes(expectedLanguage));
  // Repeat matching with source-reviewed spellings, contributors and exact ISBN.
  // A correction must not bypass the original register's duplicate guards.
  const correctedIdentity = reviewCandidate({ ...identitySource,
    title: fact?.title ?? text.title ?? record.title,
    author: fact?.author ?? text.author ?? c.author,
    originalTitle: text.originalTitle ?? c.title,
    aliases,
    editionCandidates: [...c.source.editionCandidates, { record: { title: fact?.title ?? text.title ?? record.title, isbn_13: isbn.isbn13 ? [isbn.isbn13] : [] } }],
  }, catalogIndex);
  const librarySignals = libraryIdentity.get(c.candidateId)?.matches ?? [];
  const libraryWorkIds = [...new Set(librarySignals.flatMap(s => [...s.matchedWorkIds, ...s.titleOnlyWorkIds]))];
  const book = {
    candidateId: c.candidateId, group: text.group,
    title: fact?.title ?? text.title ?? record.title, originalTitle: text.originalTitle ?? c.title,
    ...(aliases.length ? { aliases } : {}),
    author: fact?.author ?? text.author ?? c.author,
    authorSourceAuthorities: fact?.primaryAuthorAuthority
      ? [...new Set(identitySource.sourceAuthorFacts.map(a => a.key.split('/').at(-1)))] : c.facts.authorKeys,
    authorReviewed: !!fact && !text.authorRoleHold, identityReviewedNew: false, reviewedWorkIdentity: null,
    unresolvedWorkIdentity: text.identityHold ?? fact?.identityHold ?? null,
    reviewNotes: [text.authorRoleHold, text.identityHold, text.sourceNote, fact?.editionIdentityHold].filter(Boolean),
    knownProductionMatch: correctedIdentity.matchedWorkIds.length > 0,
    identitySignals: { currentCatalogWorkIds: [...new Set([...c.matchedWorkIds, ...correctedIdentity.matchedWorkIds])], openProposalNumbers: c.openProposalNumbers, afterSourceCorrections: correctedIdentity },
    unresolvedLibraryIdentitySignals: librarySignals,
    ...(librarySignals.length ? { libraryIdentityContext: {
      signals: librarySignals,
      // Public identity data binds the manual homonym decision to the records
      // actually compared. A later author/title/edition correction reopens it.
      works: libraryWorkIds.map(id => publicWorks.find(w => w.id === id) ?? null),
    } } : {}),
    unresolvedTitleVariantSignals: [...new Set([...(c.matchReasons.titleVariantAdvisories ?? []), ...correctedIdentity.matchReasons.titleVariantAdvisories])],
    firstPublicationYear: reviewedFirstPublicationYear(fact),
    yearPolicy: 'Do not copy an OL Work first_publish_date or an edition date as the first Work year without independent review.',
    edition: { sourceId: record.key?.split('/').at(-1), ...isbn, title: fact?.title ?? text.title ?? record.title, language: text.group === 'nl' ? 'dut' : 'eng', publisher: fact?.publisher ?? text.edition?.publisher ?? record.publishers?.[0] ?? null, format: reviewedEditionField(fact, 'format', text.edition?.format ?? record.physical_format ?? null), editionPublished: reviewedEditionField(fact, 'editionPublished', text.edition?.publicationYear ? String(text.edition.publicationYear) : record.publish_date ?? null), independentlyCorroborated: !!fact && !!fact.format, sourceRecordSha256: chosen.source?.recordSha256 ?? null, ...((record.languages??[]).length===0 && fact?.languageReview ? { languageReviewSha256: hash(JSON.stringify(fact.languageReview)) } : {}), sourceConflictUnresolved: sourceLanguageConflict || !!fact?.editionIdentityHold },
    bibliographicCorroboration: { independentEditionEvidence: fact ?? null, kbRecords: corroboratingRecords.map(e => e.book), kbLanguages: languages, lcRecords, lcLanguages, sourceLanguageConflict },
    category: fact?.category ?? text.category ?? null, categoryReviewed: !!fact?.category,
    series: fact?.seriesEvidence ?? null, seriesReviewed: false,
    description: { language: text.group, text: text.text, sourceUrl: descriptionSource(text), reviewed: false, editorialDraftReviewed: true, draftDate: text.draftDate, reusedFrom: text.draftSource, reusedFileSha256: text.draftSourceSha256 },
    sources: [...new Set([descriptionSource(text), ...(text.additionalSources ?? []), ...(fact ? [fact.source, fact.corroboratingSource].filter(Boolean) : []), 'https://openlibrary.org/books/' + record.key.split('/').at(-1)])],
    cover: { sourceUrl: coverId ? `https://covers.openlibrary.org/b/id/${coverId}-L.jpg?default=false` : null, choiceNote: fact?.coverChoiceNote ?? null, reviewHold: fact?.coverReviewHold ?? null, sourceIdentityNotYetBrowserAccepted: true },
    hostedEvidence: null, approved: false,
  };
  const reviewed = applyBoundReview(book, decisions.get(book.candidateId));
  reviewed.hostedEvidence = bindHostedProof(reviewed, hosted.get(book.candidateId));
  const blockers = releaseBlockers(reviewed);
  return { ...reviewed, approved: blockers.length === 0, releaseBlockers: blockers };
});
const result = { at: new Date().toISOString(), status: 'editorial_work_in_progress_not_release_ready', counts: { nlOriginalDrafts: books.filter(b => b.group === 'nl').length, enOriginalDrafts: books.filter(b => b.group === 'en').length, approvedNL: books.filter(b => b.group === 'nl' && b.approved).length, approvedEN: books.filter(b => b.group === 'en' && b.approved).length }, books };
fs.writeFileSync(root + 'dossiers-review.json', JSON.stringify(result, null, 2));
console.log(JSON.stringify(result.counts));
