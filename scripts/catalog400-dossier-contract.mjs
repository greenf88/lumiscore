import { validIsbn } from './catalog-selection-core.mjs';
import { equivalentIsbn, publicCatalogIndex, reviewCandidate } from './catalog400-review-register.mjs';
import model from '../lib/catalog/categories.json' with { type: 'json' };
import { safePublicSource } from '../lib/books/stored-presentation.ts';

export function reviewedTitleAliases(value) {
  if (value === undefined) return [];
  if (!Array.isArray(value) || value.some(title => typeof title !== 'string' || !title.trim())) {
    throw Error('Title aliases must be reviewed non-empty strings');
  }
  return [...new Set(value.map(title => title.trim()))];
}

export function editionIsbns(record, preferredIsbn = null) {
  // Provider fields can be wrong: Beach Read has a 13-digit ISBN in isbn_10.
  const all = [...new Set([...(record.isbn_13 ?? []), ...(record.isbn_10 ?? [])].map(v => String(v).replace(/[\s-]/g, '').toUpperCase()).filter(validIsbn))];
  const wanted = preferredIsbn == null ? null : equivalentIsbn(preferredIsbn);
  // An exact reviewed ISBN may occur after another ISBN in a merged record.
  // If it is absent or invalid, do not silently select a different edition.
  const isbn13 = preferredIsbn != null
    ? (wanted && all.some(v => equivalentIsbn(v) === wanted) ? wanted : null)
    : all.find(v => v.length === 13) ?? all.map(equivalentIsbn).find(Boolean) ?? null;
  // An upstream record may merge multiple editions. Never pair a valid ISBN-10
  // from one edition with another edition's ISBN-13.
  return { isbn13, isbn10: all.find(v => v.length === 10 && equivalentIsbn(v) === isbn13) ?? null };
}

export function reviewedEditionField(evidence, field, fallback) {
  // Explicit null means researched but not reliably established. A provider's
  // reprint date must not fill it back in through a nullish fallback.
  return evidence && Object.hasOwn(evidence, field) ? evidence[field] : fallback;
}

export function reviewedFirstPublicationYear(evidence) {
  // An edition date is never evidence for the original Work year.
  const year = evidence?.firstPublicationYear;
  return Number.isInteger(year) && year >= 1 && year <= 2026
    && safePublicSource(evidence.firstPublicationSource) ? year : null;
}

export function descriptionSource(text) {
  // An exact-ISBN catalogue can corroborate an edition without containing the
  // narrative used to write its synopsis. Do not relabel it as that source.
  // Keep an explicit invalid URL visible to the existing release blocker.
  return text.sourceUrl ?? text.additionalSources?.find(url => safePublicSource(url))
    ?? 'https://openlibrary.org/works/' + text.candidateId.slice(3);
}

export function reviewedSourceCoverId(record, evidence) {
  if (evidence && Object.hasOwn(evidence, 'preferredCoverId')) {
    const selected = evidence.preferredCoverId;
    if (selected === null) return null;
    if (!Number.isSafeInteger(selected) || selected <= 0 || !record.covers?.includes(selected)) throw Error('Reviewed cover must belong to the exact selected edition');
    return selected;
  }
  return record.covers?.find(id => Number.isSafeInteger(id) && id > 0) ?? null;
}

export function releaseBlockers(book) {
  const missing = [];
  if (!book.candidateId || !['nl', 'en'].includes(book.group)) missing.push('identity');
  if (!book.identityReviewedNew || book.knownProductionMatch) missing.push('new_work_review');
  if (book.unresolvedWorkIdentity) missing.push('unresolved_work_identity');
  if (book.unresolvedLibraryIdentitySignals?.length && book.libraryIdentityReviewDecision !== 'distinct_work') missing.push('library_identity_review');
  if (book.unresolvedTitleVariantSignals?.length && book.titleVariantReviewDecision !== 'distinct_work') missing.push('title_variant_review');
  if (!book.reviewedWorkIdentity) missing.push('reviewed_work_identity');
  if (!book.authorReviewed || !book.author) missing.push('author_roles');
  if (!book.workTypeReviewed) missing.push('bibliographic_form_review');
  if (!book.edition?.isbn13 || !validIsbn(book.edition.isbn13)) missing.push('edition_isbn');
  if (book.edition?.language !== (book.group === 'nl' ? 'dut' : 'eng')) missing.push('edition_language');
  if (!book.edition?.independentlyCorroborated) missing.push('edition_corroboration');
  if (book.edition?.sourceConflictUnresolved) missing.push('unresolved_edition_source_conflict');
  if (book.cover?.reviewHold) missing.push('unresolved_cover_quality');
  if (!book.description?.text?.trim() || book.description.language !== book.group || !book.description.sourceUrl || !book.description.reviewed) missing.push('reviewed_description');
  if (!safePublicSource(book.description?.sourceUrl)) missing.push('supported_public_source');
  if (!book.description?.sourceAttributionReviewed) missing.push('source_attribution_review');
  if (!book.category || !model.categories.some(c => c.id === book.category) || !book.categoryReviewed) missing.push('category');
  if (book.seriesReviewed !== true) missing.push('series_review');
  const evidence = book.hostedEvidence;
  if (!evidence || evidence.actualCandidateId !== book.candidateId || !evidence.commit || !evidence.previewDeployment) missing.push('actual_book_hosted_evidence');
  if (!evidence?.searchTitle || !evidence.searchAuthor || !evidence.searchIsbn) missing.push('search');
  if (!evidence?.descriptionInOriginalHtml || !evidence.descriptionAfterReload || !evidence.sourceVisible) missing.push('visible_description_source');
  if (!evidence?.emptyScoreCorrect) missing.push('empty_score');
  if (!evidence?.canonicalInValidHead || !evidence.robotsCorrect || !evidence.hreflangCorrect || !evidence.sitemapCorrect || !evidence.breadcrumbsCorrect || !evidence.bookSchemaCorrect) missing.push('seo_and_breadcrumbs');
  const covers = evidence?.coverResponses;
  if (!Array.isArray(covers) || !covers.length || !covers.some(c => c.presentation === 'card') || !covers.some(c => c.presentation === 'detail') || covers.some(c => c.actualCandidateId !== book.candidateId || !c.decoded || !c.visualEditionMatch || !Number.isInteger(c.responseBodyBytes) || c.responseBodyBytes < 1 || c.responseBodyBytes > 300_000) || !evidence.allOfferedCoverVariantsChecked) missing.push('actual_browser_cover_variants');
  if (!evidence?.importReadback || !evidence.replayZero || !evidence.committedRestore || !evidence.existingDataPreserved) missing.push('import_and_restore');
  return missing;
}

export function assertReleaseCohort(books) {
  if (books.length !== 400 || new Set(books.map(b => b.candidateId)).size !== 400) throw Error('Exactly 400 distinct reviewed Works required');
  if (books.filter(b => b.group === 'nl').length !== 200 || books.filter(b => b.group === 'en').length !== 200) throw Error('Exactly 200 NL and 200 other EN Works required');
  assertDistinctReviewedWorks(books);
  const isbn = new Set();
  for (const book of books) {
    const blockers = releaseBlockers(book);
    if (blockers.length) throw Error(book.candidateId + ': ' + blockers.join(', '));
    const value = equivalentIsbn(book.edition.isbn13);
    if (isbn.has(value)) throw Error('Edition ISBN occurs in more than one proposed Work');
    isbn.add(value);
  }
  return true;
}

export function assertDistinctReviewedWorks(books) {
  const identities = new Set();
  for (const book of books) {
    if (!book.reviewedWorkIdentity) throw Error('Reviewed Work identity missing');
    if (identities.has(book.reviewedWorkIdentity)) throw Error('Same Work appears through different editions or provider IDs');
    identities.add(book.reviewedWorkIdentity);
  }
  if (cohortIdentityCollisions(books).length) throw Error('Proposed Works share an ISBN or title/author identity; review before import');
}

// Reuse the catalog matcher across the proposed cohort, not just production.
// Different provider Work IDs or free-form review labels cannot establish that
// two editions are different books. These are review signals, never auto-merges.
export function cohortIdentityCollisions(books) {
  const index = publicCatalogIndex(books.map((book, i) => ({
    id: i + 1, open_library_id: book.candidateId?.replace(/^ol:/, ''),
    title: book.title, aliases: [book.originalTitle, ...(book.aliases ?? [])].filter(Boolean),
    author_name: book.author, author_open_library_id: book.authorSourceAuthorities?.[0],
    editions: [{ title: book.edition?.title, isbn_13: book.edition?.isbn13, isbn_10: book.edition?.isbn10 }],
  })));
  const pairs = new Map();
  books.forEach((book, i) => {
    const result = reviewCandidate({
      candidateId: book.candidateId, title: book.title, originalTitle: book.originalTitle,
      aliases: book.aliases, author: book.author,
      sourceAuthorFacts: (book.authorSourceAuthorities ?? []).map(key => ({ key, name: book.author })),
      editionCandidates: [{ record: { title: book.edition?.title,
        isbn_13: [book.edition?.isbn13].filter(Boolean), isbn_10: [book.edition?.isbn10].filter(Boolean) } }],
    }, index);
    for (const id of result.matchedWorkIds.filter(id => id !== i + 1)) {
      const positions = [i, id - 1].sort((a, b) => a - b), key = positions.join(':');
      const reasons = ['source', 'isbn', 'titleAuthor'].filter(reason => result.matchReasons[reason].includes(id));
      const previous = pairs.get(key);
      pairs.set(key, { candidates: positions.map(p => books[p].candidateId),
        reasons: [...new Set([...(previous?.reasons ?? []), ...reasons])] });
    }
  });
  return [...pairs.values()];
}
