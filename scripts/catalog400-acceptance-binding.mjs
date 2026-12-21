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

// Review tooling only: a broad library series title can match another volume
// by the same author. Resolve it only with exact, sourced edition comparisons.
// This does not approve the series membership, import or hosted presentation.
function distinctReviewedVolume(book, review) {
  const context = book.libraryIdentityContext;
  const signals = book.unresolvedLibraryIdentitySignals;
  const volume = review?.volumeReview;
  const normalize = value => String(value ?? '').normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
  const evidence = value => Array.isArray(value) && value.length > 0 && value.every(safePublicSource);
  if (review?.decision !== 'distinct_series_volume' || !review.reason?.trim() || !evidence(review.evidence)
    || book.knownProductionMatch || book.identitySignals?.currentCatalogWorkIds?.length
    || !signals?.length || !context?.works?.length || context.works.some(w => !w)
    || JSON.stringify(context.signals) !== JSON.stringify(signals)
    || !volume || volume.seriesName !== book.series?.name
    || !Number.isSafeInteger(volume.candidatePosition) || volume.candidatePosition < 1
    || volume.candidatePosition !== book.series.position
    || volume.candidateIsbn !== book.edition?.isbn13 || !/^\d{13}$/.test(volume.candidateIsbn)
    || normalize(book.title) !== normalize(volume.seriesName + volume.candidatePosition)
    || !Array.isArray(volume.existingVolumes) || volume.existingVolumes.length !== context.works.length
    || new Set(volume.existingVolumes.map(v => v.workId)).size !== context.works.length) return false;
  const referenced = new Set(signals.flatMap(s => [...(s.matchedWorkIds ?? []), ...(s.titleOnlyWorkIds ?? [])]));
  if (!referenced.size || referenced.size !== context.works.length
    || signals.some(s => s.role !== 'edition_title')
    || context.works.some(w => !referenced.has(w.id))) return false;
  return context.works.every(w => {
    const compared = volume.existingVolumes.find(v => v.workId === w.id);
    if (!compared || compared.sourceWorkId !== w.open_library_id || w.open_library_id === book.candidateId.slice(3)
      || !book.authorSourceAuthorities?.includes(w.author_open_library_id)
      || !Number.isSafeInteger(compared.position) || compared.position < 1 || compared.position === volume.candidatePosition
      || !w.editions?.length || !Array.isArray(compared.editions) || compared.editions.length !== w.editions.length
      || new Set(compared.editions.map(e => e.id)).size !== w.editions.length) return false;
    return w.editions.every(e => {
      const checked = compared.editions.find(c => c.id === e.id);
      return checked && checked.isbn13 === e.isbn_13 && /^\d{13}$/.test(checked.isbn13)
        && checked.isbn13 !== book.edition.isbn13 && checked.title === e.title
        && normalize(e.title) === normalize(volume.seriesName + compared.position)
        && checked.sourceEditionId === e.open_library_edition_id && !!checked.sourceEditionId
        && checked.sourceEditionId !== book.edition.sourceId && evidence(checked.evidence);
    });
  });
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
  if (distinctReviewedVolume(book, libraryReview)) result.libraryIdentityReviewDecision = 'distinct_work';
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
  // An explicit source-bound DB relationship is distinct from merely noticing
  // a series title in a library record. Unknown chronology stays null.
  const series = book.series, binding = series?.catalogBinding;
  const numberedSeries = binding?.collectionType === 'series'
    && Number.isSafeInteger(series?.position) && series.position > 0
    && binding.sequenceNumber === series.position && binding.publicationOrder === null
    && binding.orderMeaning === 'source_numbered_main_series';
  // Reuse the existing universe model. Publication order is optional and is
  // never converted into a required narrative sequence or a main-series count.
  const sharedUniverse = binding?.collectionType === 'universe'
    && series?.relationship === 'shared_universe' && series.position === null
    && binding.sequenceNumber === null
    && (binding.publicationOrder === null
      || Number.isSafeInteger(binding.publicationOrder) && binding.publicationOrder > 0)
    && binding.publicationOrder === series.publicationOrder
    && binding.orderMeaning === 'source_shared_universe';
  if (review.seriesDecision === 'reviewed_additive_collection_membership'
    && binding?.reviewed === true && !series.conflict
    && safePublicSource(series.source) && binding.evidence?.includes(series.source)
    && binding.evidence.every(safePublicSource)
    && binding.candidateId === book.candidateId && binding.isbn13 === book.edition?.isbn13
    && binding.sourceName === series.name && (numberedSeries || sharedUniverse)
    && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(binding.slug ?? '')
    && binding.reason?.trim()
    && review.seriesEvidence?.includes(series.source)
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
