import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {reviewedSourceCoverId,reviewedEditionField} from './catalog400-dossier-contract.mjs';
import {applyBoundReview,reviewFingerprint} from './catalog400-acceptance-binding.mjs';
const read=name=>JSON.parse(readFileSync(new URL('../catalog/catalog-400-20261130/'+name,import.meta.url)));
const facts=read('primary-edition-facts.json').books;
test('a proven ebook cover mismatch cannot return as the paperback default',()=>{
 const b=facts.find(b=>b.candidateId==='ol:OL2130608W');
 assert.equal(b.isbn13,'9789064812866');assert.equal(b.preferredCoverId,null);
 assert.equal(reviewedSourceCoverId({covers:[15169602]},b),null);
 assert.ok(b.coverReviewHold.includes('9789054528852'));
 assert.equal(reviewedEditionField(b,'editionPublished','1997'),null);
});
test('reviewed Feist replacement cannot inherit the disputed earlier ISBN binding',()=>{
 const b=facts.find(b=>b.candidateId==='ol:OL554694W');
 const change=read('edition-review-batch9-20261210.json').changes.find(c=>c.candidateId===b.candidateId);
 assert.equal(change.before.edition.isbn13,'9789089680891');assert.ok(change.before.editionHold);
 assert.equal(b.isbn13,'9789022546413');assert.equal(b.editionSourceId,'OL43007853M');
 assert.equal(reviewedEditionField(b,'format','paperback'),'hardcover');
 assert.equal(reviewedEditionField(b,'editionPublished','2009-02-01'),'2006');
 assert.equal(b.seriesEvidence.catalogBinding.isbn13,b.isbn13);
 assert.throws(()=>reviewedSourceCoverId({covers:[15167238]},b),/exact selected edition/);
 assert.equal(change.evidence.hostedAccepted,false);
});
test('reviewed Sedaris hardcover does not inherit large-print or unconfirmed paperback proof',()=>{
 const change=read('EDITIECONTROLE-070.json').changes.find(b=>b.candidateId==='ol:OL2693090W');
 assert.equal(change.before.isbn13,'9780316024594');assert.equal(change.after.isbn13,'9780316154680');
 const b=facts.find(b=>b.candidateId===change.candidateId);
 const next=read('edition-review-batch10-20261210.json').changes.find(x=>x.candidateId===b.candidateId);
 assert.equal(next.before.edition.isbn13,'9780316154680');assert.ok(next.before.cover.reviewHold);
 assert.equal(b.editionSourceId,'OL16480629M');assert.equal(b.isbn13,'9780316143479');assert.equal(b.format,'hardcover');
 assert.equal(b.preferredCoverId,8345798);assert.equal(next.evidence.hostedAccepted,false);
 assert.throws(()=>reviewedSourceCoverId({covers:[8491053,8345377]},b),/exact selected edition/);
});
test('source-confirmed main-series position cannot silently become wider-universe ordering',()=>{
 const f=facts.find(b=>b.candidateId==='ol:OL554691W');
 const book={candidateId:f.candidateId,edition:{isbn13:f.isbn13},series:f.seriesEvidence};
 const review={candidateId:f.candidateId,fingerprint:reviewFingerprint(book),seriesDecision:'reviewed_additive_collection_membership',seriesEvidence:[f.seriesEvidence.source]};
 assert.equal(book.series.name,'Krondors Sons');assert.equal(book.series.position,2);
 assert.equal(book.series.catalogBinding.publicationOrder,null);
 assert.equal(applyBoundReview(book,review).seriesReviewed,true);
 const changed={...book,series:{...book.series,position:5}};
 assert.notEqual(applyBoundReview(changed,{...review,fingerprint:reviewFingerprint(changed)}).seriesReviewed,true);
});
test('readable source artwork and small response bodies do not erase unresolved exact-edition or resolution holds',()=>{
 const proof=read('COVERCONTROLE-025.json');
 assert.equal(proof.rows.length,10);
 for(const r of proof.rows){assert.ok(r.decoded&&r.responseBodyBytes>0&&r.responseBodyBytes<=300000);assert.equal(r.hostedAccepted,false);}
 for(const id of ['ol:OL2693090W','ol:OL554719W','ol:OL554742W'])assert.ok(proof.rows.filter(r=>r.candidateId===id).every(r=>!r.sourceQualityAccepted));
});
