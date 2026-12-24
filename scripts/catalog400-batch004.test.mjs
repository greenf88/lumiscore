import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {reviewedTitleAliases} from './catalog400-dossier-contract.mjs';
const read=name=>JSON.parse(readFileSync(new URL('../catalog/catalog-400-20261130/'+name,import.meta.url)));
const cohort=read('ACCEPTATIE-STATUS.json').books;
const sample=read('test-sample-004-selection.json');
const reviews=read('review-decisions.json').books;

test('forty-book follow-on batch binds to exact reviewed editions, aliases and source bodies without hosted claims',()=>{
 assert.equal(sample.target,'hlvujbrmfdlrfxdjwsmb');assert.equal(sample.books.length,40);
 assert.equal(sample.books.filter(b=>b.locale==='nl').length,16);
 assert.equal(sample.books.filter(b=>b.locale==='en').length,24);
 assert.equal(new Set(sample.books.map(b=>b.candidateId)).size,40);
 const pending=['actual_book_hosted_evidence','search','visible_description_source','empty_score','seo_and_breadcrumbs','actual_browser_cover_variants','import_and_restore'];
 for(const b of sample.books){
  const c=cohort.find(c=>c.candidateId===b.candidateId);assert.ok(c);
  assert.equal(b.isbn13,c.isbn13);assert.equal(b.locale,c.locale);
  assert.ok(c.remaining.every(reason=>pending.includes(reason)));
  assert.equal(b.fingerprint,reviews.find(r=>r.candidateId===b.candidateId).fingerprint);
  assert.deepEqual(reviewedTitleAliases(b.aliases),b.aliases??[]);
  assert.deepEqual(b.sourceCoverProof.map(p=>p.variant),['M','L']);
  assert.ok(b.sourceCoverProof.every(p=>p.bytes>0&&p.bytes<=300000&&/^[a-f0-9]{64}$/.test(p.bodySha256)));
  assert.equal(b.hostedAccepted,false);
 }
});

test('follow-on selection does not prevent restoration of earlier own fixtures or bind an ambiguous author',()=>{
 const earlier=[...read('test-sample-002-selection.json').books,...read('test-sample-003-selection.json').books];
 assert.ok(sample.books.every(b=>!earlier.some(x=>x.candidateId===b.candidateId)));
 // Two Atwood author rows and the still-restorable own Thea Beckman fixture
 // are separate test-environment issues, not proof that the Works exist on PROD.
 assert.ok(!sample.books.some(b=>['ol:OL675834W','ol:OL43397296W'].includes(b.candidateId)));
 assert.ok(sample.books.some(b=>b.candidateId==='ol:OL486625W'));
 assert.ok(sample.books.some(b=>b.candidateId==='ol:OL50456W'));
});

test('failed visual cover reviews cannot be mistaken for accepted response bodies',()=>{
 const proof=read('COVERCONTROLE-017.json');
 assert.equal(proof.counts.books,20);assert.equal(proof.counts.sourceQualityAcceptedBooks,17);
 assert.equal(proof.counts.hostedAccepted,0);
 for(const id of ['ol:OL265465W','ol:OL29230228W','ol:OL3065418W']){
  assert.ok(proof.rows.filter(r=>r.candidateId===id).every(r=>!r.sourceQualityAccepted));
  const current=cohort.find(b=>b.candidateId===id);
  if(id==='ol:OL29230228W'){
   const later=read('cover-layout-review-20261210.json').rows.find(r=>r.candidateId===id);
   assert.equal(later.status,'local_readability_observed');assert.equal(later.hostedAccepted,false);
   assert.ok(current.remaining.includes('actual_browser_cover_variants'));
   assert.equal(current.fullyAcceptedOnTest,false);
  }else {
   const excluded=read('selection-exclusions.json').exclusions.find(b=>b.candidateId===id);
   assert.equal(current,undefined);
   assert.equal(excluded.reasonCode,'edition_or_cover_unverified');
   assert.ok(excluded.unresolvedGates.includes('unresolved_cover_quality'));
   assert.ok(read('primary-edition-facts.json').books.find(b=>b.candidateId===id).coverReviewHold);
  }
 }
});

test('new source review preserves exact physical editions and unknown conflicting publication dates',()=>{
 const facts=read('primary-edition-facts.json').books;
 const daanje=facts.find(b=>b.candidateId==='ol:OL2130608W');
 assert.equal(daanje.isbn13,'9789064812866');assert.equal(daanje.format,'paperback');
 assert.equal(daanje.editionPublished,null);assert.equal(daanje.firstPublicationYear,null);
 assert.ok(daanje.editionIdentityHold);
 for(const id of ['ol:OL16820526W','ol:OL2130608W','ol:OL20247442W']){
  const source=reviews.find(b=>b.candidateId===id).publication.source;
  assert.equal(source.reviewed,true);assert.ok(!/storytel|bol\.com|publicationId=/.test(source.url));
 }
 assert.equal(facts.find(b=>b.candidateId==='ol:OL16820526W').isbn13,'9789021439129');
 assert.equal(facts.find(b=>b.candidateId==='ol:OL20247442W').isbn13,'9789044834079');
});
