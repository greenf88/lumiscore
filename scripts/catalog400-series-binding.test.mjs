import test from 'node:test';
import assert from 'node:assert/strict';
import {applyBoundReview,reviewFingerprint} from './catalog400-acceptance-binding.mjs';
const source='https://www.crydee.com/raymond-feist/book-series';
const book={candidateId:'ol:OL554692W',edition:{isbn13:'9789029070867'},series:{name:'The Serpentwar Saga',position:1,source,catalogBinding:{reviewed:true,candidateId:'ol:OL554692W',isbn13:'9789029070867',sourceName:'The Serpentwar Saga',collectionType:'series',slug:'serpentwar-saga',sequenceNumber:1,publicationOrder:null,orderMeaning:'source_numbered_main_series',reason:'Official series list identifies the first main volume; no inferred chronology.',evidence:[source]}}};
const review=b=>({candidateId:b.candidateId,fingerprint:reviewFingerprint(b),seriesDecision:'reviewed_additive_collection_membership',seriesEvidence:[source]});
test('confirmed numbered series binding can be prepared without approving presentation or restore',()=>{
 const r=applyBoundReview(book,review(book));assert.equal(r.seriesReviewed,true);assert.equal(r.approved,undefined);assert.equal(r.hostedEvidence,undefined);
});
test('changed identity, ISBN, numbering, semantics, source or missing review cannot clear series gate',()=>{
 for(const change of [{reviewed:false},{candidateId:'ol:OL554694W'},{isbn13:'9789089680891'},{sourceName:'Other series'},{collectionType:'author_collection'},{slug:'unsafe/path'},{sequenceNumber:2},{publicationOrder:1},{orderMeaning:'inferred_chronology'},{reason:''},{evidence:[]},{evidence:['https://example.com/']}]){
  const b={...book,series:{...book.series,catalogBinding:{...book.series.catalogBinding,...change}}};assert.notEqual(applyBoundReview(b,review(b)).seriesReviewed,true,JSON.stringify(change));
 }
 for(const change of [{position:null},{conflict:'Different source order'},{source:'http://localhost/private'}]){
  const b={...book,series:{...book.series,...change}};assert.notEqual(applyBoundReview(b,review(b)).seriesReviewed,true);
 }
 assert.notEqual(applyBoundReview(book,{...review(book),seriesEvidence:[]}).seriesReviewed,true);
});
test('a later relationship correction invalidates earlier evidence fingerprint',()=>{
 const changed={...book,series:{...book.series,catalogBinding:{...book.series.catalogBinding,slug:'another-series'}}};
 assert.notEqual(reviewFingerprint(book),reviewFingerprint(changed));
 assert.notEqual(applyBoundReview(changed,review(book)).seriesReviewed,true);
});

test('a source-reviewed shared universe preserves null sequence instead of inventing a volume',()=>{
 const b={...book,series:{...book.series,position:null,relationship:'shared_universe',publicationOrder:2,
  catalogBinding:{...book.series.catalogBinding,collectionType:'universe',sequenceNumber:null,publicationOrder:2,orderMeaning:'source_shared_universe'}}};
 assert.equal(applyBoundReview(b,review(b)).seriesReviewed,true);
 const unordered={...b,series:{...b.series,publicationOrder:null,catalogBinding:{...b.series.catalogBinding,publicationOrder:null}}};
 assert.equal(applyBoundReview(unordered,review(unordered)).seriesReviewed,true);
 for(const change of [{sequenceNumber:1},{collectionType:'series'},{publicationOrder:3},{orderMeaning:'inferred_chronology'}]){
  const invalid={...b,series:{...b.series,catalogBinding:{...b.series.catalogBinding,...change}}};
  assert.notEqual(applyBoundReview(invalid,review(invalid)).seriesReviewed,true);
 }
 const unknown={...b,series:{...b.series,relationship:'possible_same_author'}};
 assert.notEqual(applyBoundReview(unknown,review(unknown)).seriesReviewed,true);
});
