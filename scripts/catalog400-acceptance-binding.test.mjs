import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { applyBoundReview, bindHostedProof, reviewFingerprint } from './catalog400-acceptance-binding.mjs';
import { releaseBlockers } from './catalog400-dossier-contract.mjs';

const book = { candidateId: 'ol:OL1843720W', group: 'en', title: 'The Joy Luck Club', author: 'Amy Tan',
  edition: { isbn13: '9780143124849', language: 'eng' }, description: { text: 'Original narrative', sourceUrl: 'https://openlibrary.org/works/OL1843720W' }, cover: { sourceUrl: 'https://covers.openlibrary.org/b/id/1-L.jpg' } };

test('a sourced homonym decision binds to the exact public records compared and retains raw signals', () => {
  const signals = [{ title: 'Power Play', matchedWorkIds: [], titleOnlyWorkIds: [3650, 9146] }];
  const b = { ...book, unresolvedLibraryIdentitySignals: signals, libraryIdentityContext: { signals,
    works: [{ id: 3650, author_name: 'Kate William' }, { id: 9146, author_name: 'Penny Jordan' }] } };
  const review = { candidateId: b.candidateId, fingerprint: reviewFingerprint(b), identity: { libraryReview: {
    decision: 'distinct_work', reason: 'Different authors and narratives, not the Danielle Steel novel.',
    evidence: ['https://rozet.nl/catalogus/1511151/'],
  } } };
  const result = applyBoundReview(b, review);
  assert.equal(result.libraryIdentityReviewDecision, 'distinct_work');
  assert.deepEqual(result.unresolvedLibraryIdentitySignals, signals);
  assert.ok(!releaseBlockers(result).includes('library_identity_review'));
  const changed = structuredClone(b); changed.libraryIdentityContext.works[0].author_name = 'Danielle Steel';
  assert.equal(applyBoundReview(changed, review).libraryIdentityReviewDecision, undefined);
  assert.ok(releaseBlockers(applyBoundReview(changed, review)).includes('library_identity_review'));
});

test('homonym review cannot dismiss same-author matches, missing records or unsourced decisions', () => {
  const signals = [{ title: 'Power Play', matchedWorkIds: [], titleOnlyWorkIds: [3650] }];
  const base = { ...book, unresolvedLibraryIdentitySignals: signals, libraryIdentityContext: { signals,
    works: [{ id: 3650, author_name: 'Kate William' }] } };
  for (const kind of ['same-author', 'missing-record', 'other-record', 'missing-evidence', 'missing-reason']) {
    const b = structuredClone(base);
    const identity = { libraryReview: { decision: 'distinct_work', reason: 'Different authors verified', evidence: ['https://rozet.nl/catalogus/1511151/'] } };
    if (kind === 'same-author') b.unresolvedLibraryIdentitySignals[0].matchedWorkIds = [3650];
    if (kind === 'missing-record') b.libraryIdentityContext.works = [null];
    if (kind === 'other-record') b.libraryIdentityContext.works[0].id = 9999;
    if (kind === 'missing-evidence') identity.libraryReview.evidence = [];
    if (kind === 'missing-reason') identity.libraryReview.reason = '';
    const review = { candidateId: b.candidateId, fingerprint: reviewFingerprint(b), identity };
    assert.ok(releaseBlockers(applyBoundReview(b, review)).includes('library_identity_review'), kind);
  }
});

test('a reviewed ISBN registry is attributed as a catalogue, never as the publisher', () => {
  const b = { ...book, description: { ...book.description, sourceUrl: 'https://metadata.isbn.nl/232998/gekaapt.html' } };
  const review = { candidateId: b.candidateId, fingerprint: reviewFingerprint(b), publication: { source: {
    reviewed: true, url: b.description.sourceUrl, name: 'Bureau ISBN', role: 'bibliographic_registry', type: 'official_catalog',
  } } };
  assert.equal(applyBoundReview(b, review).description.sourceAttributionReviewed, true);
  review.publication.source.type = 'official_publisher';
  assert.notEqual(applyBoundReview(b, review).description.sourceAttributionReviewed, true);
});
function proof() {
  return { candidateId: book.candidateId, fingerprint: reviewFingerprint(book), project: 'hlvujbrmfdlrfxdjwsmb',
    batch: 'owned-test-batch', isbn: book.edition.isbn13, locale: 'en', testWorkId: 8800351,
    commit: 'a'.repeat(40), previewDeployment: 'https://example.vercel.app', firstReceiptSha256: 'b'.repeat(64),
    artifacts: [{ path: 'receipt.json', sha256: 'b'.repeat(64) }],
    checks: { committedRestore: true, existingDataPreserved: true, coverResponses:
      ['64', '96', '160', '256', '384', '640', 'direct-reviewed-card-M', 'direct-reviewed-card-2x-L-and-original-fallback'].map(variant => ({
        actualCandidateId: book.candidateId, testWorkId: 8800351, isbn: book.edition.isbn13, variant,
        presentation: variant.startsWith('direct') ? 'card' : 'detail', decoded: true, visualEditionMatch: true,
        responseBodyBytes: 12000, sha256: 'c'.repeat(64),
      })) } };
}

test('a publisher collection requires explicit evidence and cannot approve a numbered story series', () => {
  const b = { ...book, series: { name: 'Publisher collection', relationship: 'publisher_collection_not_proven_continuous_story', position: null } };
  const review = { candidateId: b.candidateId, fingerprint: reviewFingerprint(b), seriesDecision: 'publisher_collection_not_story_series', seriesEvidence: ['https://example.com/publisher-catalog.pdf'] };
  assert.equal(applyBoundReview(b, review).seriesReviewed, true);
  assert.notEqual(applyBoundReview(b, { ...review, seriesEvidence: [] }).seriesReviewed, true);
  const numbered = { ...b, series: { ...b.series, position: 2 } };
  assert.notEqual(applyBoundReview(numbered, { ...review, fingerprint: reviewFingerprint(numbered) }).seriesReviewed, true);
  const story = { ...b, series: { name: 'Continuous story', position: null } };
  assert.notEqual(applyBoundReview(story, { ...review, fingerprint: reviewFingerprint(story) }).seriesReviewed, true);
});
test('changed synopsis, source, cover, edition or author invalidates earlier hosted acceptance', () => {
  const p = proof(); assert.ok(bindHostedProof(book, p));
  for (const changed of [
    { ...book, author: 'Wrong author' }, { ...book, edition: { ...book.edition, isbn13: '9780143038092' } },
    { ...book, firstPublicationYear: 1989 },
    { ...book, aliases: ['Another published title'] },
    { ...book, description: { ...book.description, text: 'Changed narrative' } },
    { ...book, description: { ...book.description, sourceUrl: 'https://openlibrary.org/works/OL1W' } },
    { ...book, cover: { sourceUrl: 'https://covers.openlibrary.org/b/id/2-L.jpg' } },
  ]) assert.equal(bindHostedProof(changed, p), null);
});
test('production receipt, wrong book, wrong locale or missing artifact hash cannot become test acceptance', () => {
  for (const change of [{ project: 'qvplwejffhjvxaypmjut' }, { candidateId: 'ol:OL1W' }, { locale: 'nl' }, { isbn: '9780143038092' }, { artifacts: [{ path: 'missing.json' }] }]) {
    assert.equal(bindHostedProof(book, { ...proof(), ...change }), null);
  }
});
test('a local committed restore and a successful replay are not a hosted committed restore', () => {
  const p = proof();
  p.restore = { environment: 'local_only', project: p.project, batch: p.batch, committed: true, baselineMatched: true, existingDataPreserved: true, firstReceiptSha256: p.firstReceiptSha256 };
  let bound = bindHostedProof(book, p);
  assert.equal(bound.committedRestore, false); assert.equal(bound.existingDataPreserved, false);
  assert.ok(releaseBlockers({ ...book, hostedEvidence: bound }).includes('import_and_restore'));
  p.restore.environment = 'hosted_test';
  bound = bindHostedProof(book, p); assert.equal(bound.committedRestore, true);
  p.restore.firstReceiptSha256 = 'd'.repeat(64); assert.equal(bindHostedProof(book, p).committedRestore, false);
});
test('the actual 2x/original fallback cannot be omitted from measured cover variants', () => {
  const p = proof(); assert.equal(bindHostedProof(book, p).allOfferedCoverVariantsChecked, true);
  p.checks.coverResponses.pop(); assert.equal(bindHostedProof(book, p).allOfferedCoverVariantsChecked, false);
});
test('one oversized, undecoded, misbound or duplicate cover prevents cover acceptance', () => {
  for (const change of [{ responseBodyBytes: 300001 }, { decoded: false }, { isbn: '9780143038092' }, { testWorkId: 123 }, { variant: '96' }]) {
    const p = proof(); Object.assign(p.checks.coverResponses[0], change);
    assert.equal(bindHostedProof(book, p).allOfferedCoverVariantsChecked, false);
  }
});
test('a manual new-Work decision is invalidated by corrected metadata or a new catalogue collision', () => {
  const review = { candidateId: book.candidateId, fingerprint: reviewFingerprint(book), identity: { decision: 'distinct_new_work', workIdentity: 'amy-tan::the-joy-luck-club' }, descriptionReviewed: true, seriesDecision: 'no_series_relationship_to_import' };
  assert.equal(applyBoundReview(book, review).identityReviewedNew, true);
  assert.notEqual(applyBoundReview({ ...book, title: 'New title' }, review).identityReviewedNew, true);
  assert.notEqual(applyBoundReview({ ...book, knownProductionMatch: true }, review).identityReviewedNew, true);
  assert.notEqual(applyBoundReview({ ...book, unresolvedWorkIdentity: 'May be an existing revised Work' }, review).identityReviewedNew, true);
  assert.notEqual(applyBoundReview({ ...book, identitySignals: { currentCatalogWorkIds: [17] } }, review).identityReviewedNew, true);
});
test('known sequence evidence cannot be waived with a no-series declaration', () => {
  const sequenced = { ...book, series: { name: 'Rizzoli & Isles', position: null, conflict: '13 versus 14' } };
  const review = { candidateId: book.candidateId, fingerprint: reviewFingerprint(sequenced), seriesDecision: 'no_series_relationship_to_import' };
  assert.notEqual(applyBoundReview(sequenced, review).seriesReviewed, true);
});
test('a retail synopsis cannot be relabelled as a publisher merely because its URL is usable', () => {
  const retail = { ...book, description: { ...book.description, sourceUrl: 'https://www.bol.com/nl/nl/p/book/123/' } };
  const review = { candidateId: book.candidateId, fingerprint: reviewFingerprint(retail), publication: {
    source: { reviewed: true, url: retail.description.sourceUrl, name: 'bol', type: 'official_publisher', role: 'retailer' },
  } };
  assert.notEqual(applyBoundReview(retail, review).description.sourceAttributionReviewed, true);
  assert.ok(releaseBlockers(applyBoundReview(retail, review)).includes('source_attribution_review'));
  review.publication.source = { ...review.publication.source, url: 'https://www.publisher.example/books/book', role: 'publisher' };
  assert.notEqual(applyBoundReview(retail, review).description.sourceAttributionReviewed, true);
});
test('reviewed source and bibliographic form bind to the unchanged real dossier without inventing a novel', () => {
  const nonfiction = { ...book, category: 'nonfiction_history' };
  const review = { candidateId: book.candidateId, fingerprint: reviewFingerprint(nonfiction), publication: {
    form: { reviewed: true, workType: null, evidence: ['https://www.publisher.example/book/history'] },
    source: { reviewed: true, url: book.description.sourceUrl, name: 'Open Library', type: 'official_catalog', role: 'library_catalog' },
  } };
  let bound = applyBoundReview(nonfiction, review);
  assert.equal(bound.workTypeReviewed, true); assert.equal(bound.workType, null);
  assert.equal(bound.description.sourceAttributionReviewed, true);
  review.publication.form.workType = 'novel';
  assert.notEqual(applyBoundReview(nonfiction, review).workTypeReviewed, true);
  review.publication.form.workType = 'collection';
  assert.equal(applyBoundReview(nonfiction, review).workType, 'collection');
  delete review.publication.form.workType;
  assert.notEqual(applyBoundReview(nonfiction, review).workTypeReviewed, true);
  assert.notEqual(applyBoundReview({ ...nonfiction, author: 'Changed author' }, review).workTypeReviewed, true);
});
test('three previously hosted narratives explicitly preserve their verified publisher source', () => {
  const books = JSON.parse(readFileSync(new URL('../catalog/catalog-400-20261130/editorial-en-texts.json', import.meta.url))).books;
  const expected = {
    'ol:OL20783698W': 'https://www.penguinrandomhouse.com/books/600633/on-earth-were-briefly-gorgeous-by-ocean-vuong/9780525562023/',
    'ol:OL1843720W': 'https://www.penguinrandomhouse.com/books/300526/the-joy-luck-club-by-amy-tan/9780143124849/',
    'ol:OL20734329W': 'https://www.penguin.co.uk/books/317635/beach-read-by-henry-emily/9780241989524',
  };
  for (const [id, source] of Object.entries(expected)) assert.equal(books.find(b => b.candidateId === id).sourceUrl, source);
});
