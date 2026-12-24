import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { reviewedSourceCoverId } from './catalog400-dossier-contract.mjs';
const read=name=>JSON.parse(readFileSync(new URL('../catalog/catalog-400-20261130/'+name,import.meta.url)));
const facts=read('primary-edition-facts.json').books;

test('reviewed Untethered Soul edition selects its readable source, not the same-size thumbnail',()=>{
 const fact=facts.find(b=>b.candidateId==='ol:OL15845722W');
 assert.equal(fact.isbn13,'9781572245372');
 assert.equal(reviewedSourceCoverId({covers:[6974779,6751590,2923829]},fact),2923829);
 assert.ok(!fact.coverReviewHold);
 const review=read('COVERCONTROLE-056.json');
 const variants=review.rows.filter(r=>r.coverId===2923829);
 assert.deepEqual(variants.map(r=>r.variant),['M','L']);
 assert.ok(variants.every(r=>r.decoded&&r.visibleBookIdentityConsistent&&r.sourceQualityAccepted&&r.responseBodyBytes<=300000));
 assert.ok(variants[1].naturalWidth>variants[0].naturalWidth);
 assert.ok(variants[1].naturalHeight>=500);
 assert.ok(variants.every(r=>r.hostedAccepted===false&&r.exactPrintingAccepted===false));
 assert.throws(()=>reviewedSourceCoverId({covers:[6974779]},fact),/exact selected edition/);
});

test('a successfully decoded Fenrir interior scan stays rejected as a front cover',()=>{
 const fact=facts.find(b=>b.candidateId==='ol:OL6283899W');
 assert.ok(fact.coverReviewHold);
 const rows=read('COVERCONTROLE-056.json').rows.filter(r=>r.candidateId===fact.candidateId);
 assert.equal(rows.length,2);
 assert.ok(rows.every(r=>r.decoded&&!r.frontCover&&!r.sourceQualityAccepted&&!r.hostedAccepted));
});
