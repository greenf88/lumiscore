import test from 'node:test';
import assert from 'node:assert/strict';
import { activeResearchDrafts } from './catalog400-selection.mjs';

const drafts = [
  { candidateId: 'old', group: 'nl', text: 'Preserved research' },
  { candidateId: 'new', group: 'nl', approved: false },
  { candidateId: 'other', group: 'en' },
];
const decision = { candidateId: 'old', replacementCandidateId: 'new', reasonCode: 'existing_work', reason: 'Existing translated Work confirmed.', evidence: ['https://example.com/book'] };

test('exclusion preserves source research and does not approve the replacement', () => {
  const snapshot = structuredClone(drafts);
  assert.deepEqual(activeResearchDrafts(drafts, [decision]).map(b => b.candidateId), ['new', 'other']);
  assert.deepEqual(drafts, snapshot);
  assert.equal(activeResearchDrafts(drafts, [decision])[0].approved, false);
});

for (const [name, patch] of [
  ['missing evidence', { evidence: [] }],
  ['unsafe source', { evidence: ['javascript:alert(1)'] }],
  ['unknown candidate', { candidateId: 'unknown' }],
  ['unknown replacement', { replacementCandidateId: 'unknown' }],
  ['same candidate', { replacementCandidateId: 'old' }],
  ['different language cohort', { replacementCandidateId: 'other' }],
  ['unsupported decision', { reasonCode: 'skip_checks' }],
]) test(name, () => assert.throws(() => activeResearchDrafts(drafts, [{ ...decision, ...patch }])));

test('duplicate and chained decisions fail closed', () => {
  assert.throws(() => activeResearchDrafts(drafts, [decision, decision]));
  assert.throws(() => activeResearchDrafts([...drafts, { candidateId: 'last', group: 'nl' }], [decision, { ...decision, candidateId: 'new', replacementCandidateId: 'last' }]));
  assert.throws(() => activeResearchDrafts([...drafts, drafts[0]], []));
});

test('an unresolved edition or cover can be replaced without weakening replacement acceptance', () => {
  const replacement = { ...decision, reasonCode: 'edition_or_cover_unverified',
    excludedReviewFingerprint: 'a'.repeat(64), reviewedAt: '2026-12-10',
    unresolvedGates: ['unresolved_cover_quality'] };
  const before = structuredClone(drafts);
  const result = activeResearchDrafts(drafts, [replacement]);
  assert.deepEqual(result.map(b => b.candidateId), ['new', 'other']);
  assert.equal(result[0].approved, false);
  assert.deepEqual(drafts, before);
  for (const patch of [{ unresolvedGates: [] }, { unresolvedGates: ['search'] },
    { excludedReviewFingerprint: undefined }, { reviewedAt: undefined }]) {
    assert.throws(() => activeResearchDrafts(drafts, [{ ...replacement, ...patch }]), /fingerprint-bound/);
  }
});

test('a cohort duplicate can be replaced only while its separate reviewed counterpart is retained', () => {
  const all = [...drafts, { candidateId: 'retained', group: 'nl' }];
  const replacement = { ...decision, reasonCode: 'cohort_duplicate', retainedCandidateId: 'retained' };
  assert.deepEqual(activeResearchDrafts(all, [replacement]).map(b => b.candidateId), ['new', 'other', 'retained']);
  for (const id of [undefined, 'unknown', 'old', 'new', 'other']) {
    assert.throws(() => activeResearchDrafts(all, [{ ...replacement, retainedCandidateId: id }]), /counterpart/);
  }
  assert.throws(() => activeResearchDrafts([...all, { candidateId: 'last', group: 'nl' }], [replacement,
    { ...decision, candidateId: 'retained', replacementCandidateId: 'last' },
  ]), /counterpart/);
});
