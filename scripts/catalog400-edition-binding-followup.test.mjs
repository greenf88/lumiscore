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
test('contradictory Feist binding cannot be filled from the earlier provider date',()=>{
 const b=facts.find(b=>b.candidateId==='ol:OL554694W');
 assert.equal(b.isbn13,'9789089680891');assert.ok(b.editionIdentityHold);
 assert.equal(reviewedEditionField(b,'format','paperback'),null);
 assert.equal(reviewedEditionField(b,'editionPublished','2009-02-01'),null);
});
test('ordinary-paperback alternative does not reuse the large-print edition or its cover proof',()=>{
 const change=read('EDITIECONTROLE-070.json').changes.find(b=>b.candidateId==='ol:OL2693090W');
 assert.equal(change.before.isbn13,'9780316024594');assert.equal(change.after.isbn13,'9780316154680');
 const b=facts.find(b=>b.candidateId===change.candidateId);
 assert.equal(b.editionSourceId,'OL24087623M');assert.equal(b.format,'paperback');
 assert.ok(b.coverReviewHold); // Format corroboration does not approve an old cover design.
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
