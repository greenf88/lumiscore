// Preparation policy, not a second runtime series resolver. A confirmed book
// number does not prove that a series has ended at the highest known volume.
import { safePublicSource } from '../lib/books/stored-presentation.ts';

/** A collection description and a volume's membership can cite different
 * sources. Each volume must still bind to its own reviewed evidence. */
export function reviewedMembershipSource(collection, candidateId, binding) {
  if (!collection?.candidateIds?.includes(candidateId)) return null;
  const source = collection.membershipSources
    ? collection.membershipSources[candidateId] : collection.source;
  return safePublicSource(source) && binding?.evidence?.includes(source) ? source : null;
}
export function compatibleReviewedSeriesExtent(total, position, collectionType = 'series') {
  if (collectionType === 'universe') return total === null && position === null;
  if (collectionType !== 'series') return false;
  return Number.isSafeInteger(position) && position > 0
    && (total === null || Number.isSafeInteger(total) && total >= position);
}

export function assertDistinctTestSelection(selection, target, batch, count) {
  if (selection?.target !== target || selection?.batch !== batch
    || !Array.isArray(selection.books) || selection.books.length !== count
    || selection.books.some(book => !/^ol:OL\d+W$/.test(book?.candidateId ?? ''))
    || new Set(selection.books.map(book => book.candidateId)).size !== count) {
    throw new Error('Exact distinct reviewed test scope required');
  }
}
