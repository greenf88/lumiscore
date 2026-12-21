import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { descriptionSource, editionIsbns, releaseBlockers, assertReleaseCohort, assertDistinctReviewedWorks, cohortIdentityCollisions, reviewedEditionField, reviewedSourceCoverId, reviewedFirstPublicationYear } from './catalog400-dossier-contract.mjs';

test('different provider IDs, edition ISBNs and hand-written identity labels do not duplicate Gekaapt', () => {
  const books = [
    { candidateId: 'ol:OL43397296W', title: 'Gekaapt!', author: 'Thea Beckman', reviewedWorkIdentity: 'thea-beckman|gekaapt|standalone-work', edition: { isbn13: '9789056376932' } },
    { candidateId: 'ol:OL34874330W', title: 'Gekaapt!', author: 'Thea Beckman', reviewedWorkIdentity: 'thea-beckman::gekaapt', edition: { isbn13: '9789056375164' } },
  ];
  const before = structuredClone(books);
  assert.deepEqual(cohortIdentityCollisions(books), [{ candidates: books.map(b => b.candidateId), reasons: ['titleAuthor'] }]);
  assert.throws(() => assertDistinctReviewedWorks(books), /share an ISBN or title\/author/);
  assert.deepEqual(books, before);
});

test('cohort matching preserves original titles, aliases and ISBN equivalence without merging homonyms or separate volumes', () => {
  const book = { candidateId: 'ol:OL1W', title: 'Dutch title', originalTitle: 'Original title', author: 'A Name', reviewedWorkIdentity: 'one', edition: { isbn13: '9780306406157' } };
  const translated = { candidateId: 'ol:OL2W', title: 'Original title', author: 'A Name', reviewedWorkIdentity: 'two' };
  assert.equal(cohortIdentityCollisions([book, translated]).length, 1);
  assert.equal(cohortIdentityCollisions([book, { ...translated, author: 'Other Author', title: 'Different title', edition: { isbn10: '0306406152' } }])[0].reasons[0], 'isbn');
  assert.deepEqual(cohortIdentityCollisions([book, { ...translated, author: 'Other Author' }]), []);
  assert.deepEqual(cohortIdentityCollisions([{ ...book, title: 'Series 1', originalTitle: null }, { ...translated, title: 'Series 2' }]), []);
  assert.equal(cohortIdentityCollisions([book, { ...translated, title: 'Unrelated', aliases: ['Dutch title'] }]).length, 1);
});

test('a later Bomarzo edition is not the first Work year; independent Work evidence is required', () => {
  assert.equal(reviewedFirstPublicationYear({ editionPublished: '1972' }), null);
  assert.equal(reviewedFirstPublicationYear({ firstPublicationYear: 1968 }), null);
  assert.equal(reviewedFirstPublicationYear({ firstPublicationYear: 1968, firstPublicationSource: 'https://www.dbnl.org/tekst/goed004nede01_01/goed004nede01_01_0007.php' }), 1968);
  assert.equal(reviewedFirstPublicationYear({ firstPublicationYear: '1968', firstPublicationSource: 'https://www.dbnl.org/' }), null);
});

test('a visually rejected Sidewalk scan remains blocked despite a valid image response', () => {
  assert.ok(releaseBlockers({ cover: { reviewHold: 'Decoded but illegible scan of the selected edition' } }).includes('unresolved_cover_quality'));
});

test('clean alternate cover must come from the same exact edition, not an arbitrary replacement', () => {
  const record = { covers: [14832556, 2378898] };
  assert.equal(reviewedSourceCoverId(record, { preferredCoverId: 2378898 }), 2378898);
  assert.equal(reviewedSourceCoverId(record, {}), 14832556);
  assert.throws(() => reviewedSourceCoverId(record, { preferredCoverId: 999999 }), /exact selected edition/);
  assert.equal(reviewedSourceCoverId(record, { preferredCoverId: null }), null);
});

test('a later exact edition source does not replace the actual Bone Clocks synopsis source', () => {
  const text = JSON.parse(readFileSync(new URL('../catalog/catalog-400-20261130/editorial-en-texts.json', import.meta.url))).books.find(b => b.candidateId === 'ol:OL17078738W');
  const fact = JSON.parse(readFileSync(new URL('../catalog/catalog-400-20261130/primary-edition-facts.json', import.meta.url))).books.find(b => b.candidateId === text.candidateId);
  assert.equal(fact.isbn13,'9780340921623');
  assert.equal(fact.source,'https://www.hodder.co.uk/titles/david-mitchell-6/the-bone-clocks/9780340921623/');
  assert.equal(descriptionSource(text), 'https://www.penguinrandomhouse.com/books/208717/the-bone-clocks-by-david-mitchell/');
  assert.notEqual(descriptionSource(text), fact.source);
});

test('explicit unsupported narrative source stays blocked rather than silently substituted', () => {
  const url = 'https://penguinrandomhouseretail.com/book/?isbn=9780143124849';
  const text = { candidateId: 'ol:OL113233W', sourceUrl: url, additionalSources: ['https://openlibrary.org/works/OL113233W'] };
  assert.equal(descriptionSource(text), url);
  assert.ok(releaseBlockers({ description: { sourceUrl: descriptionSource(text) } }).includes('supported_public_source'));
});

test('a later library identity signal stays a blocker even after a preliminary new-Work review', () => {
  const book = { identityReviewedNew: true, knownProductionMatch: false, unresolvedLibraryIdentitySignals: [{ title: 'De griezelbus', matchedWorkIds: [1131] }] };
  assert.ok(releaseBlockers(book).includes('library_identity_review'));
  assert.ok(!releaseBlockers({ ...book, libraryIdentityReviewDecision: 'distinct_work' }).includes('library_identity_review'));
  assert.ok(releaseBlockers({ ...book, libraryIdentityReviewDecision: 'distinct_work' }).includes('reviewed_work_identity'));
});

test('a revised title or omnibus identity hold cannot pass through an earlier new-Work decision', () => {
  assert.ok(releaseBlockers({ identityReviewedNew: true, unresolvedWorkIdentity: 'Revised Nergens ergens edition not reconciled' }).includes('unresolved_work_identity'));
});

test('real Beach Read provider field mistake cannot leak a 13-digit value into isbn_10', () => {
  assert.deepEqual(editionIsbns({ isbn_10: ['9780241989524'], isbn_13: [] }), { isbn13: '9780241989524', isbn10: null });
  assert.deepEqual(editionIsbns({ isbn_10: ['0060391480'] }), { isbn13: '9780060391485', isbn10: '0060391480' });
  assert.deepEqual(editionIsbns({ isbn_13: ['9780241989525'] }), { isbn13: null, isbn10: null });
  assert.deepEqual(editionIsbns({ isbn_13: ['9789025313357', '9789025308445'], isbn_10: ['9025308449'] }), { isbn13: '9789025313357', isbn10: null });
});

test('real editorial concepts and upstream image probes cannot be counted as hosted accepted books', () => {
  const drafts = JSON.parse(readFileSync(new URL('../catalog/catalog-400-20261130/editorial-dossiers.json', import.meta.url))).books;
  for (const draft of drafts) {
    const blockers = releaseBlockers(draft);
    assert.ok(blockers.includes('actual_book_hosted_evidence'));
    assert.ok(blockers.includes('actual_browser_cover_variants'));
    assert.ok(blockers.includes('import_and_restore'));
  }
  assert.throws(() => assertReleaseCohort(drafts), /400 distinct/);
});

test('one variant over 300000 bytes fails even with a small Content-Length and other successful images', () => {
  const draft = { candidateId: 'ol:OL14854130W', group: 'en', hostedEvidence: { actualCandidateId: 'ol:OL14854130W', commit: 'version', previewDeployment: 'preview', allOfferedCoverVariantsChecked: true, coverResponses: [
    { actualCandidateId: 'ol:OL14854130W', presentation: 'card', decoded: true, visualEditionMatch: true, responseBodyBytes: 15_000 },
    { actualCandidateId: 'ol:OL14854130W', presentation: 'detail', decoded: true, visualEditionMatch: true, responseBodyBytes: 300_001, contentLength: 100 },
  ] } };
  assert.ok(releaseBlockers(draft).includes('actual_browser_cover_variants'));
  draft.hostedEvidence.coverResponses[1].responseBodyBytes = 300_000;
  assert.ok(!releaseBlockers(draft).includes('actual_browser_cover_variants'));
  draft.hostedEvidence.coverResponses[0].decoded = false;
  assert.ok(releaseBlockers(draft).includes('actual_browser_cover_variants'));
});

test('missing BreadcrumbList or an excluded locale cannot pass the release gate', () => {
  assert.ok(releaseBlockers({ group: 'nl', edition: { isbn13: '9780241989524', language: 'eng' } }).includes('edition_language'));
  assert.ok(releaseBlockers({ hostedEvidence: { canonicalInValidHead: true, robotsCorrect: true, hreflangCorrect: true, sitemapCorrect: true, breadcrumbsCorrect: false, bookSchemaCorrect: true } }).includes('seo_and_breadcrumbs'));
});

test('real duplicate-candidate pattern cannot count two provider Works as two books', () => {
  const identity = 'teruggevonden gesprekken met willem frederik hermans::hans van straten';
  assert.throws(() => assertDistinctReviewedWorks([
    { candidateId: 'ol:OL15267277W', group: 'nl', reviewedWorkIdentity: identity },
    { candidateId: 'ol:OL1441094W', group: 'en', reviewedWorkIdentity: identity },
  ]), /Same Work/);
  assert.throws(() => assertDistinctReviewedWorks([{ candidateId: 'ol:OL1441094W' }]), /identity missing/);
});

test('Joy Luck exact source is rejected before import when existing runtime would drop its query-bound summary', () => {
  const book = { description: { sourceUrl: 'https://www.penguinrandomhouseretail.com/book/?isbn=9780143124849' } };
  assert.ok(releaseBlockers(book).includes('supported_public_source'));
  book.description.sourceUrl = 'https://www.penguinrandomhouse.com/books/300526/the-joy-luck-club-by-amy-tan/9780143124849/';
  assert.ok(!releaseBlockers(book).includes('supported_public_source'));
  // Do not turn the ISBN-specific retail source into its unrelated generic path.
  const fact = JSON.parse(readFileSync(new URL('../catalog/catalog-400-20261130/primary-edition-facts.json', import.meta.url))).books.find(b => b.isbn13 === '9780143124849');
  assert.equal(fact.source, book.description.sourceUrl);
  assert.match(fact.corroboratingSource, /\?isbn=9780143124849$/);
});

test('a provider locale or a valid ISBN does not resolve independently conflicting edition evidence', () => {
  const book = { group: 'nl', edition: { isbn13: '9782330057961', language: 'dut', independentlyCorroborated: true, sourceConflictUnresolved: true } };
  assert.ok(releaseBlockers(book).includes('unresolved_edition_source_conflict'));
  assert.ok(!releaseBlockers(book).includes('edition_isbn'));
  assert.ok(!releaseBlockers(book).includes('edition_language'));
});

test('exact reviewed ISBN selects the right member of a merged source, or refuses it', () => {
  const source = { isbn_13: ['9789025313357', '9789025308445'], isbn_10: ['9025308449'] };
  assert.deepEqual(editionIsbns(source, '9789025308445'), { isbn13: '9789025308445', isbn10: '9025308449' });
  assert.deepEqual(editionIsbns(source, '9789025313357'), { isbn13: '9789025313357', isbn10: null });
  assert.deepEqual(editionIsbns(source, '9780241989524'), { isbn13: null, isbn10: null });
  assert.deepEqual(editionIsbns(source, '9789025308446'), { isbn13: null, isbn10: null });
});

test('independently unknown date or binding stays unknown despite a provider value', () => {
  assert.equal(reviewedEditionField({ editionPublished: null }, 'editionPublished', '2012'), null);
  assert.equal(reviewedEditionField({ format: null }, 'format', 'Hardcover'), null);
  assert.equal(reviewedEditionField({ editionPublished: '2000-03-14' }, 'editionPublished', '1999'), '2000-03-14');
  assert.equal(reviewedEditionField(null, 'editionPublished', '2012'), '2012');
});
