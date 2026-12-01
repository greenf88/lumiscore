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
