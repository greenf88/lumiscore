import test from 'node:test';
import assert from 'node:assert/strict';
import { publicCatalogIndex, reviewCandidate, candidateFacts, equivalentIsbn, authorCorpusForReview } from './catalog400-review-register.mjs';

test('author review context preserves Japanese names and rejects empty-name matches', () => {
  const works = [{ id: 1, author_name: 'Irvine Welsh' }, { id: 2, author_name: 'Other Writer' },
    { id: 3, author_name: null }, { id: 4, author_name: '村上春樹', author_open_library_id: 'OL382524A' },
    { id: 5, author_name: '村上龍' }];
  assert.deepEqual(authorCorpusForReview(works, { names: ['Irvine Welsh'] }).map(w => w.id), [1]);
  assert.deepEqual(authorCorpusForReview(works, { names: ['村上春樹'] }).map(w => w.id), [4]);
  assert.deepEqual(authorCorpusForReview(works, { names: ['Haruki Murakami'], sourceKeys: ['/authors/OL382524A'] }).map(w => w.id), [4]);
  assert.deepEqual(authorCorpusForReview(works, { names: [null, '', '?!'], sourceKeys: ['', 'not-an-author'] }), []);
  assert.deepEqual(authorCorpusForReview([{ id: 6, author_name: 'Sándor Márai' }], { names: ['Sandor Marai'] }).map(w => w.id), [6]);
});

const work = { id: 1, title: 'Original title', author_name: 'A. Writer', author_open_library_id: 'OL1A', open_library_id: 'OL1W', aliases: ['An old alias'], editions: [{ title: 'Vertaald boek', isbn_13: '9789023484912', isbn_10: null }] };
const index = () => publicCatalogIndex([work]);

test('a later published title prevents counting a renamed edition as another Work', () => {
  const result = reviewCandidate({ candidateId: 'ol:OL999W', title: 'Earlier title', author: 'A. Writer', aliases: ['An old alias'] }, index());
  assert.deepEqual(result.matchedWorkIds, [1]);
  assert.deepEqual(result.matchReasons.titleAuthor, [1]);
  assert.equal(result.approved, false);
});

test('nested dump edition ISBN and translated titles cannot become a new Work', () => {
  const result = reviewCandidate({ candidateId: 'ol:OL999W', title: 'Another spelling', sourceAuthorFacts: [{ key: '/authors/OL1A', name: 'A Writer' }], editionCandidates: [{ record: { title: 'Vertaald boek', isbn_13: ['978-90-234-8491-2'] } }] }, index());
  assert.deepEqual(result.matchedWorkIds, [1]);
  assert.deepEqual(result.matchReasons.isbn, [1]);
  assert.deepEqual(result.matchReasons.titleAuthor, [1]);
  assert.equal(result.approved, false);
});

test('source aliases and primary authority survive composite/incorrect candidate author labels', () => {
  const result = reviewCandidate({ title: 'An old alias', author: 'Wrong combined label / A Writer', sourceAuthorFacts: [{ key: '/authors/OL1A', name: 'A Writer' }] }, index());
  assert.deepEqual(result.matchedWorkIds, [1]);
});

test('same title with an unconfirmed different author is a conflict, never automatic approval', () => {
  const result = reviewCandidate({ title: 'Original title', author: 'Different Writer' }, index());
  assert.equal(result.decision, 'title_collision_requires_review');
  assert.equal(result.approved, false);
});

test('open proposals remain separate and prevent silently importing the same identity', () => {
  const result = reviewCandidate({ candidateId: 'ol:OL777W', title: 'New title' }, index(), [{ number: 38, workKeys: ['OL777W'], isbns: [] }]);
  assert.deepEqual(result.openProposalNumbers, [38]);
  assert.equal(result.decision, 'open_proposal_overlap');
  assert.equal(result.assignedGroup, null);
});

test('unmatched is not proved new; malformed ISBN never establishes identity', () => {
  const candidate = { title: 'Unverified book', editionCandidates: [{ record: { isbn_13: ['9789023484913'] } }] };
  assert.deepEqual(candidateFacts(candidate).isbns, []);
  const result = reviewCandidate(candidate, index());
  assert.equal(result.decision, 'unmatched_requires_substantive_review');
  assert.equal(result.approved, false);
  assert.equal(result.hostedAccepted, false);
});

test('duplicate Work rows fail snapshot preparation instead of silently dropping data', () => {
  assert.throws(() => publicCatalogIndex([work, work]), /Duplicate Work/);
});

test('ISBN-10 and 978 ISBN-13 identify the same edition in either direction', () => {
  assert.equal(equivalentIsbn('9023484916'), '9789023484912');
  assert.deepEqual(reviewCandidate({ editionCandidates: [{ isbn10: '9023484916' }] }, index()).matchReasons.isbn, [1]);
  const oldIndex = publicCatalogIndex([{ ...work, editions: [{ isbn_10: '9023484916' }] }]);
  assert.deepEqual(reviewCandidate({ editionCandidates: [{ isbn13: '9789023484912' }] }, oldIndex).matchReasons.isbn, [1]);
  assert.deepEqual(reviewCandidate({ editionCandidates: [{ isbn10: '9023484916' }] }, publicCatalogIndex([]), [{ number: 99, isbns: ['9789023484912'] }]).openProposalNumbers, [99]);
});

test('979 identifiers stay distinct and invalid checksums never become valid by conversion', () => {
  assert.equal(equivalentIsbn('9791090636071'), '9791090636071');
  assert.equal(equivalentIsbn('9023484917'), null);
});

test('Narziss en/und/& Goldmund from the same author triggers a review, not a second approved Work', () => {
  const catalog = publicCatalogIndex([{id:4838,title:'Narziss und Goldmund',author_name:'Hermann Hesse',editions:[{title:'Narziss & Goldmund'}]}]);
  const result = reviewCandidate({title:'Narziss en Goldmund',author:'Hermann Hesse'}, catalog);
  assert.deepEqual(result.matchReasons.titleVariantAdvisories, [4838]);
  assert.deepEqual(result.matchedWorkIds, []); // An advisory is not an adjudicated merge.
  assert.equal(result.approved, false);
  assert.deepEqual(reviewCandidate({title:'Narziss en Goldmund',author:'Another Writer'}, catalog).matchReasons.titleVariantAdvisories, []);
});

test('title advisories preserve volume numbers rather than collapsing a series', () => {
  const catalog = publicCatalogIndex([{id:1131,title:'De Griezelbus 7',author_name:'Paul van Loon'}]);
  assert.deepEqual(reviewCandidate({title:'De Griezelbus 2',author:'Paul van Loon'}, catalog).matchReasons.titleVariantAdvisories, []);
});
