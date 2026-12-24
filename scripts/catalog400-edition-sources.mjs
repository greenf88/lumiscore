import {createHash} from 'node:crypto';
import {editionIsbns} from './catalog400-dossier-contract.mjs';
import {singleEditionLanguage,sourceEditionRejection} from '../lib/catalog/import-integrity.ts';
import {safePublicSource} from '../lib/books/stored-presentation.ts';

// Some library records omit language entirely. Fill only that absence from an
// independently reviewed exact-ISBN source; never override conflicting/mixed
// source languages and never alter the captured provider record.
export function reviewedEditionLanguage(record, evidence) {
  const codes=(record?.languages??[]).map(l=>l.key?.split('/').at(-1)??'');
  if(codes.length) return singleEditionLanguage(codes);
  const review=evidence?.languageReview;
  if(!review || review.editionSourceId!==record?.key?.split('/').at(-1)
    || editionIsbns(record,review.isbn13).isbn13!==review.isbn13
    || !/^[a-f0-9]{64}$/.test(review.recordSha256??'')
    || review.recordSha256!==createHash('sha256').update(JSON.stringify(record)).digest('hex')
    || !['publisher','library','bookseller'].includes(review.sourceType)
    || !safePublicSource(review.sourceUrl) || !/^[a-f0-9]{64}$/.test(review.sourceBodySha256??'')
    || !review.reviewedAt || !review.reason?.trim()
    || !['eng','dut'].includes(review.language)) return null;
  return review.language;
}

// Review-input reconciliation only; no provider record is edited or published.
// Supplemental records retain their own origin/hash instead of masquerading
// as rows from the pinned Open Library dump.
export function attachReviewedEditionSources(candidates, additions) {
  for (const addition of additions) {
    const item=candidates.get(addition.candidateId), source=item?.source;
    const record=addition.record;
    if (!source || !/^ol:OL\d+W$/.test(addition.candidateId)
      || sourceEditionRejection(record,addition.candidateId.slice(3))
      || editionIsbns(record,addition.isbn13).isbn13!==addition.isbn13
      || reviewedEditionLanguage(record,addition)!==singleEditionLanguage([addition.locale])
      || !['en','nl'].includes(addition.locale)
      || !addition.reviewedAt || !addition.reason?.trim()
      || !addition.evidence?.length || !addition.evidence.every(safePublicSource)
      || addition.source?.url!=='https://openlibrary.org'+record.key+'.json'
      || addition.source?.recordSha256!==createHash('sha256').update(JSON.stringify(record)).digest('hex')) {
      throw Error('Supplemental edition requires exact source, identity, locale and reviewed evidence');
    }
    const existing=source.editionCandidates.find(e=>e.record.key===record.key);
    if (existing && JSON.stringify(existing.record)!==JSON.stringify(record)) throw Error('Existing source record drift; preserve original and review separately');
    if (!existing)source.editionCandidates.push({record,source:addition.source});
  }
  return candidates;
}
