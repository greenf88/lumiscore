import { createHash } from 'node:crypto';
import { reviewedWorkType } from './nl-scale-work-type.mjs';
import { safePublicSource } from '../lib/books/stored-presentation.ts';

// Review tooling only. A later source/edition/text correction invalidates the
// earlier acceptance; an OL identifier or a successful HTTP status is not enough.
export function reviewFingerprint(book) {
  return createHash('sha256').update(JSON.stringify({
    candidateId: book.candidateId, group: book.group, title: book.title,
    originalTitle: book.originalTitle, author: book.author,
    ...(book.aliases?.length ? { aliases: book.aliases } : {}),
    ...(book.libraryIdentityContext ? { libraryIdentityContext: book.libraryIdentityContext } : {}),
    firstPublicationYear: book.firstPublicationYear ?? undefined,
    edition: book.edition, category: book.category, series: book.series,
    text: book.description?.text, source: book.description?.sourceUrl,
    cover: book.cover?.sourceUrl,
  })).digest('hex');
}

export function applyBoundReview(book, review) {
  if (!review || review.candidateId !== book.candidateId || review.fingerprint !== reviewFingerprint(book)) return book;
  const result = { ...book };
  const libraryReview = review.identity?.libraryReview;
  const signals = book.unresolvedLibraryIdentitySignals ?? [];
  const context = book.libraryIdentityContext;
  // Only an explicitly reviewed title-only homonym may be dismissed here.
  // Same-author/ISBN matches and missing public records remain unresolved.
  if (libraryReview?.decision === 'distinct_work' && libraryReview.reason?.trim()
    && libraryReview.evidence?.length && libraryReview.evidence.every(safePublicSource)
    && signals.length && context?.works?.length && context.works.every(Boolean)
    && JSON.stringify(context.signals) === JSON.stringify(signals)
    && signals.every(s => Array.isArray(s.matchedWorkIds) && s.matchedWorkIds.length === 0
      && s.titleOnlyWorkIds?.length && s.titleOnlyWorkIds.every(id => context.works.some(w => w.id === id)))) {
    result.libraryIdentityReviewDecision = 'distinct_work';
  }
  if (review.identity?.decision === 'distinct_new_work' && !book.knownProductionMatch && !book.unresolvedWorkIdentity && !book.identitySignals?.currentCatalogWorkIds?.length) {
    result.identityReviewedNew = true;
    result.reviewedWorkIdentity = review.identity.workIdentity;
  }
  if (review.descriptionReviewed === true) result.description = { ...book.description, reviewed: true };
  if (review.seriesDecision === 'no_series_relationship_to_import' && !book.series) result.seriesReviewed = true;
  if (review.seriesDecision === 'publisher_collection_not_story_series'
    && book.series?.relationship === 'publisher_collection_not_proven_continuous_story'
    && book.series.position === null && review.seriesEvidence?.length
    && review.seriesEvidence.every(safePublicSource)) result.seriesReviewed = true;
  // Bibliographic form and source attribution are explicit human decisions,
  // independent of a provider's genre or a usable HTTPS URL. Reuse DB types.
  const form = review.publication?.form;
  if (form?.reviewed === true && form.evidence?.length && form.evidence.every(safePublicSource)) {
    try {
      const value = reviewedWorkType(form.workType);
      if (!book.category?.startsWith('nonfiction_') || value === null || value === 'collection') {
        result.workType = value;
        result.workTypeReviewed = true;
      }
    } catch { /* An unknown form remains a review blocker. */ }
  }
  const source = review.publication?.source;
  const roleMatchesType = source?.type === 'official_publisher' && source.role === 'publisher'
    || source?.type === 'official_catalog' && ['author_catalog', 'library_catalog', 'bibliographic_registry'].includes(source.role);
  if (source?.reviewed === true && source.url === book.description?.sourceUrl
    && safePublicSource(source.url) && source.name?.trim() && roleMatchesType) {
    result.description = { ...result.description, sourceAttributionReviewed: true,
      sourceType: source.type, sourceName: source.name, sourceRole: source.role };
  }
  return result;
}

export function bindHostedProof(book, proof) {
  if (!proof || proof.fingerprint !== reviewFingerprint(book) || proof.candidateId !== book.candidateId
    || proof.project !== 'hlvujbrmfdlrfxdjwsmb' || proof.isbn !== book.edition?.isbn13
    || proof.locale !== book.group || !Number.isSafeInteger(proof.testWorkId)
    || !/^[a-f0-9]{40}$/.test(proof.commit ?? '') || !proof.previewDeployment
    || !proof.artifacts?.length || proof.artifacts.some(a => !/^[a-f0-9]{64}$/.test(a.sha256 ?? ''))) return null;
  const evidence = { ...proof.checks, actualCandidateId: book.candidateId, commit: proof.commit,
    previewDeployment: proof.previewDeployment, testWorkId: proof.testWorkId,
    artifacts: proof.artifacts, measuredAt: proof.measuredAt };
  // A local transaction rollback/restore must never become hosted restoration.
  evidence.committedRestore = proof.restore?.environment === 'hosted_test'
    && proof.restore.project === proof.project && proof.restore.batch === proof.batch
    && proof.restore.committed === true && proof.restore.baselineMatched === true
    && /^[a-f0-9]{64}$/.test(proof.restore.firstReceiptSha256 ?? '')
    && proof.restore.firstReceiptSha256 === proof.firstReceiptSha256;
  evidence.existingDataPreserved = evidence.committedRestore && proof.restore.existingDataPreserved === true;
  const covers = evidence.coverResponses ?? [];
  evidence.allOfferedCoverVariantsChecked = covers.length === 8
    && new Set(covers.map(c => c.variant)).size === 8
    && ['64', '96', '160', '256', '384', '640', 'direct-reviewed-card-M', 'direct-reviewed-card-2x-L-and-original-fallback']
      .every(variant => covers.some(c => c.variant === variant))
    && covers.every(c => c.actualCandidateId === book.candidateId && c.isbn === book.edition.isbn13
      && c.testWorkId === proof.testWorkId && c.decoded === true && c.visualEditionMatch === true
      && Number.isInteger(c.responseBodyBytes) && c.responseBodyBytes > 0 && c.responseBodyBytes <= 300000
      && /^[a-f0-9]{64}$/.test(c.sha256 ?? ''));
  return evidence;
}
