import { safePublicSource } from '../lib/books/stored-presentation.ts';

// Research is retained when a candidate is excluded. Replacement is an explicit
// selection decision, never permission to bypass the normal acceptance checks.
export function activeResearchDrafts(drafts, exclusions = []) {
  const byId = new Map(drafts.map(book => [book.candidateId, book]));
  if (byId.size !== drafts.length) throw Error('Duplicate research candidate');
  const excluded = new Set();
  const replacements = new Set();
  for (const decision of exclusions) {
    const old = byId.get(decision.candidateId);
    const replacement = byId.get(decision.replacementCandidateId);
    if (!old || !replacement || old.candidateId === replacement.candidateId
      || old.group !== replacement.group || excluded.has(old.candidateId)
      || replacements.has(replacement.candidateId)
      || !['existing_work', 'identity_uncertain', 'existing_collection_overlap', 'cohort_duplicate', 'edition_or_cover_unverified'].includes(decision.reasonCode)
      || !decision.reason?.trim() || !decision.evidence?.length
      || !decision.evidence.every(safePublicSource)) throw Error('Invalid reviewed selection replacement');
    if (decision.reasonCode === 'cohort_duplicate') {
      const retained = byId.get(decision.retainedCandidateId);
      if (!retained || retained.group !== old.group
        || [old.candidateId, replacement.candidateId].includes(retained.candidateId)
        || exclusions.some(item => item.candidateId === retained.candidateId)) {
        throw Error('Duplicate selection replacement must preserve its reviewed counterpart');
      }
    }
    if (decision.reasonCode === 'edition_or_cover_unverified'
      && (!Array.isArray(decision.unresolvedGates) || !decision.unresolvedGates.length
        || decision.unresolvedGates.some(g => !['unresolved_cover_quality', 'edition_corroboration', 'unresolved_edition_source_conflict'].includes(g))
        || !/^[a-f0-9]{64}$/.test(decision.excludedReviewFingerprint ?? '')
        || !decision.reviewedAt)) {
      throw Error('Edition/cover replacement requires a dated fingerprint-bound unresolved review');
    }
    excluded.add(old.candidateId);
    replacements.add(replacement.candidateId);
  }
  if ([...replacements].some(id => excluded.has(id))) throw Error('Chained selection replacements are not supported');
  return drafts.filter(book => !excluded.has(book.candidateId));
}
