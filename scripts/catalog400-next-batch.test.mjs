import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {TASTE_CONTENT_POLICY} from '../lib/taste-test/content-policy.ts';
const read=name=>JSON.parse(readFileSync(new URL('../catalog/catalog-400-20261130/'+name,import.meta.url)));
const cohort=read('ACCEPTATIE-STATUS.json').books;
const contributors=read('contributor-review.json').books;
const sample=read('test-sample-003-selection.json');

test('tenth sample keeps all verified credits and excludes the conflicting shared author',()=>{
 const next=read('test-sample-010-selection.json'),local=read('LOKALE-PROEF-010.json'),hosted=read('HOSTED-PROEF010.json');
 assert.equal(next.target,'hlvujbrmfdlrfxdjwsmb');assert.equal(next.books.length,13);
 assert.equal(next.books.filter(b=>b.locale==='nl').length,8);assert.equal(next.books.filter(b=>b.locale==='en').length,5);
 assert.equal(new Set(next.books.map(b=>b.isbn13)).size,13);
 assert.deepEqual(next.preflightAdjustments.map(b=>b.candidateId),['ol:OL16806058W']);
 for(const b of next.books){
  assert.ok(!['ol:OL9334371W','ol:OL17877260W','ol:OL17366804W','ol:OL16806058W'].includes(b.candidateId));
  assert.equal(cohort.find(c=>c.candidateId===b.candidateId).releaseApproved,false);
  assert.ok(hosted.books.some(p=>p.candidateId===b.candidateId&&p.fingerprint===b.fingerprint&&p.isbn===b.isbn13));
  assert.equal(cohort.find(c=>c.candidateId===b.candidateId).fullyAcceptedOnTest,true);
  assert.ok(b.sourceCoverProof.every(p=>p.bytes>0&&p.bytes<=300000&&/^[a-f0-9]{64}$/.test(p.bodySha256)));
  const credit=contributors.find(c=>c.candidateId===b.candidateId);if(credit)assert.equal(credit.authors.length,1);
 }
 assert.equal(local.manifest.actions,75);assert.equal(local.localProof.exactActionReadback,75);assert.equal(local.localProof.replayChanges,0);
 assert.ok(local.localProof.committedRestore&&local.localProof.repeatRestore&&local.localProof.stopsOnLaterRowChange&&local.localProof.stopsOnLaterDependency);
 assert.equal(local.localProof.hostedAccepted,false);assert.equal(local.productionWrites,0);
 assert.equal(hosted.counts.exactReadback,75);assert.equal(hosted.counts.replayChanges,0);
 assert.equal(hosted.counts.htmlChecks,39);assert.equal(hosted.counts.searchChecks,39);
 assert.equal(hosted.counts.decodedResponseBodies,104);assert.equal(hosted.counts.sitemapIntended,13);
 assert.equal(hosted.counts.sitemapOtherLocale,0);assert.ok(hosted.counts.maxResponseBodyBytes<=300000);
 assert.ok(hosted.restore.committed&&hosted.restore.baselineMatched&&hosted.restore.existingDataPreserved);
});

test('ninth sample preserves shared author conflicts and binds separate hosted restoration evidence',()=>{
  const selection=read('test-sample-009-selection.json'),proof=read('LOKALE-PROEF-009.json'),hosted=read('HOSTED-PROEF009.json');
  assert.equal(selection.target,'hlvujbrmfdlrfxdjwsmb');assert.equal(selection.books.length,3);
  assert.deepEqual(selection.books.map(b=>b.title),['De doge-ring van Venetië','Ik ben de regen','Pluto']);
  assert.equal(selection.preflightAdjustments.length,12);
  for(const entry of selection.books){
    const b=cohort.find(b=>b.candidateId===entry.candidateId);
    assert.ok(b);assert.equal(entry.isbn13,b.isbn13);assert.equal(entry.locale,'nl');
    assert.equal(b.hostedPresentationObserved,true);assert.equal(b.fullyAcceptedOnTest,true);assert.equal(b.releaseApproved,false);
    assert.ok(hosted.books.some(p=>p.candidateId===entry.candidateId&&p.fingerprint===entry.fingerprint&&p.isbn===entry.isbn13));
    assert.ok(b.remaining.every(e=>['actual_book_hosted_evidence','search','visible_description_source','empty_score','seo_and_breadcrumbs','actual_browser_cover_variants','import_and_restore'].includes(e)));
    assert.ok(entry.sourceCoverProof.every(p=>p.bytes>0&&p.bytes<=300000&&/^[a-f0-9]{64}$/.test(p.bodySha256)));
  }
  for(const held of selection.preflightAdjustments)assert.ok(!selection.books.some(b=>b.candidateId===held.candidateId));
  assert.equal(proof.manifest.actions,18);assert.equal(proof.manifest.authorsInserted,2);assert.equal(proof.manifest.existingAuthorsPreserved,1);
  assert.equal(proof.localProof.exactActionReadback,18);assert.equal(proof.localProof.replayChanges,0);
  assert.ok(proof.localProof.committedRestore&&proof.localProof.repeatRestore&&proof.localProof.stopsOnLaterRowChange&&proof.localProof.stopsOnLaterDependency);
  assert.equal(proof.localProof.hostedAccepted,false);assert.equal(proof.productionWrites,0);
  assert.equal(hosted.counts.exactReadback,18);assert.equal(hosted.counts.replayChanges,0);
  assert.equal(hosted.counts.htmlChecks,9);assert.equal(hosted.counts.searchChecks,9);
  assert.equal(hosted.counts.decodedResponseBodies,24);assert.equal(hosted.counts.maxResponseBodyBytes,60730);
  assert.ok(hosted.restore.committed&&hosted.restore.baselineMatched&&hosted.restore.existingDataPreserved);
});

test('two mixed provider records retain only their publisher-verified paperback identities and reviewed covers',()=>{
  const proof=read('EDITIECONTROLE-063.json'),facts=read('primary-edition-facts.json').books;
  assert.equal(proof.changes.length,2);assert.equal(proof.productionWrites,0);
  const expected=[['ol:OL30599825W','9789025313357','2021-05-20',13011058],['ol:OL42429981W','9789062225545','2025-07-15',15135672]];
  for(const[id,isbn,date,cover]of expected){
    const b=facts.find(x=>x.candidateId===id),change=proof.changes.find(x=>x.candidateId===id),status=cohort.find(x=>x.candidateId===id);
    assert.equal(b.isbn13,isbn);assert.equal(b.editionPublished,date);assert.equal(b.format,'paperback');assert.equal(b.preferredCoverId,cover);
    assert.ok(change.before.editionIdentityHold);assert.equal(b.editionIdentityHold,null);assert.equal(change.before.isbn13,isbn);
    assert.ok(b.editionCoverReview.publisherCoverUrl.includes(isbn));assert.equal(b.editionCoverReview.hostedAccepted,false);
    assert.deepEqual(b.editionCoverReview.sourceCoverBodies.map(x=>x.variant),['M','L']);
    assert.ok(b.editionCoverReview.sourceCoverBodies.every(x=>x.decoded&&x.visibleExactEditionMatch&&x.bytes>0&&x.bytes<=300000));
    assert.ok(read('HOSTED-PROEF010.json').books.some(p=>p.candidateId===id&&p.isbn===isbn));
    assert.equal(status.hostedPresentationObserved,true);assert.equal(status.fullyAcceptedOnTest,true);
    assert.ok(!status.remaining.includes('unresolved_edition_source_conflict'));
  }
});

test('eighth sample retains local proof and separately binds hosted acceptance with committed restoration',()=>{
  const sample=read('test-sample-008-selection.json'),proof=read('LOKALE-PROEF-008.json'),hosted=read('HOSTED-PROEF008.json');
  assert.equal(sample.target,'hlvujbrmfdlrfxdjwsmb');assert.equal(sample.books.length,14);
  assert.equal(sample.books.filter(b=>b.locale==='nl').length,12);assert.equal(sample.books.filter(b=>b.locale==='en').length,2);
  assert.equal(new Set(sample.books.map(b=>b.candidateId)).size,14);
  assert.equal(new Set(sample.books.map(b=>b.isbn13)).size,14);
  for(const entry of sample.books){
    const b=cohort.find(b=>b.candidateId===entry.candidateId);
    assert.ok(b);assert.equal(entry.isbn13,b.isbn13);assert.equal(b.hostedPresentationObserved,true);
    assert.equal(entry.hostedAccepted,false); // Historical local preparation is not upgraded into hosted evidence.
    assert.equal(b.fullyAcceptedOnTest,hosted.restore.committed&&hosted.restore.baselineMatched&&hosted.restore.existingDataPreserved);
    assert.ok(hosted.books.some(p=>p.candidateId===entry.candidateId&&p.fingerprint===entry.fingerprint&&p.isbn===entry.isbn13));
    assert.equal(b.releaseApproved,false);
    assert.ok(b.remaining.every(e=>['actual_book_hosted_evidence','search','visible_description_source','empty_score','seo_and_breadcrumbs','actual_browser_cover_variants','import_and_restore'].includes(e)));
    assert.deepEqual(entry.sourceCoverProof.map(p=>p.variant),['M','L']);
    assert.ok(entry.sourceCoverProof.every(p=>p.bytes>0&&p.bytes<=300000&&/^[a-f0-9]{64}$/.test(p.bodySha256)));
  }
  for(const held of sample.preflightAdjustments)assert.ok(!sample.books.some(b=>b.candidateId===held.candidateId));
  assert.equal(proof.localProof.exactActionReadback,76);assert.equal(proof.localProof.replayChanges,0);
  assert.ok(proof.localProof.committedRestore&&proof.localProof.repeatRestore&&proof.localProof.stopsOnLaterRowChange&&proof.localProof.stopsOnLaterDependency);
  assert.equal(proof.localProof.hostedAccepted,false);assert.equal(proof.productionWrites,0);
  assert.equal(hosted.project,'hlvujbrmfdlrfxdjwsmb');assert.equal(hosted.counts.exactReadback,76);assert.equal(hosted.counts.replayChanges,0);
  assert.equal(hosted.counts.htmlChecks,42);assert.equal(hosted.counts.searchChecks,42);assert.equal(hosted.counts.actualCardAndDetailBooks,14);
  assert.equal(hosted.counts.decodedResponseBodies,112);assert.ok(hosted.counts.maxResponseBodyBytes<=300000);
  assert.equal(hosted.counts.sitemapIntended,14);assert.equal(hosted.counts.sitemapOtherLocale,0);
  assert.ok(hosted.artifacts.some(a=>a.path.endsWith('RESTORE-SUCCESS-20261203.json')&&/^[a-f0-9]{64}$/.test(a.sha256)));
  assert.equal(hosted.restore.firstReceiptSha256,'821cc612214b8bb63d61c5d79125bc1549161e42fcb5c39dea117119be4de620');
});

test('confirmed duplicate proposals remain held even though separate provider IDs were previously reviewed',()=>{
  const review=read('IDENTITEITSCONTROLE-061.json');
  assert.equal(review.completeSelectionCompared,400);assert.equal(review.additionalNLReplacementsRequired,2);
  assert.equal(review.alreadyCommittedSampleAuthorBindings.count,154);assert.equal(review.alreadyCommittedSampleAuthorBindings.unchanged,true);
  for(const decision of review.decisions){
    const b=cohort.find(b=>b.candidateId===decision.candidateId),retained=cohort.find(b=>b.candidateId===decision.retainedCandidateId);
    if(b){assert.ok(b.remaining.includes('unresolved_work_identity'));assert.equal(b.identityReviewed,false);assert.equal(b.hostedPresentationObserved,false);}
    else {const replacement=read('selection-exclusions.json').exclusions.find(e=>e.candidateId===decision.candidateId);assert.equal(replacement.reasonCode,'cohort_duplicate');assert.equal(replacement.retainedCandidateId,retained.candidateId);}
    assert.ok(retained.hostedPresentationObserved);
  }
});

test('one duplicate proposal is replaced without discarding research or claiming hosted acceptance',()=>{
  const replacement=read('VERVANGING-061.json'),id=replacement.candidateId,b=cohort.find(b=>b.candidateId===id);
  assert.equal(id,'ol:OL33776145W');assert.equal(b.isbn13,'9789038809564');assert.equal(b.identityReviewed,true);
  assert.ok(read('HOSTED-PROEF010.json').books.some(p=>p.candidateId===id&&p.isbn===b.isbn13));
  assert.equal(b.hostedPresentationObserved,true);assert.equal(b.fullyAcceptedOnTest,true);assert.equal(b.releaseApproved,false);
  assert.equal(read('primary-edition-facts.json').books.find(f=>f.candidateId===replacement.replaces).cohortDuplicateOf,replacement.retains);
  assert.deepEqual(replacement.productionCheck.matches,[]);assert.equal(replacement.productionWrites,0);
  assert.equal(replacement.popularity.year,2020);assert.equal(replacement.popularity.currentPopularity,false);
  assert.equal(replacement.bibliography.firstWorkYear,null);
  assert.equal(replacement.sourceCoverChecks.length,2);
  assert.ok(replacement.sourceCoverChecks.every(c=>c.decoded&&c.visualTitleAuthorMatch&&c.responseBodyBytes<=300000&&!c.hostedAccepted));
  assert.deepEqual(b.remaining,[]);
});

test('second replacement retains exact food-nonfiction classification and cannot acquire hosted approval from source-cover probes',()=>{
  const replacement=read('VERVANGING-062.json'),b=cohort.find(b=>b.candidateId===replacement.candidateId);
  assert.equal(b.isbn13,'9789029586122');assert.equal(b.identityReviewed,true);assert.equal(b.hostedPresentationObserved,true);assert.equal(b.fullyAcceptedOnTest,true);
  assert.ok(read('HOSTED-PROEF010.json').books.some(p=>p.candidateId===b.candidateId&&p.isbn===b.isbn13));
  const facts=read('primary-edition-facts.json').books.find(f=>f.candidateId===b.candidateId),decision=read('review-decisions.json').books.find(r=>r.candidateId===b.candidateId);
  assert.equal(facts.format,'Paperback');assert.equal(facts.editionPublished,'2013-01-08');
  assert.equal(facts.category,TASTE_CONTENT_POLICY.cookingCategory);assert.equal(decision.publication.form.workType,null);
  assert.equal(replacement.registeredCover.decodedAndVisuallyCompared,true);assert.equal(replacement.selectionCheck.remainingCohortCollisionSignals,0);
  assert.deepEqual(replacement.productionCheck.matches,[]);assert.equal(replacement.productionWrites,0);
  assert.ok(replacement.sourceCoverChecks.every(c=>c.decoded&&c.visualTitleAuthorMatch&&c.responseBodyBytes<=300000&&!c.hostedAccepted));
  assert.deepEqual(b.remaining,[]);
});

test('next twenty-book batch contains exact cohort editions and has no editorial or role blocker',()=>{
  assert.equal(sample.target,'hlvujbrmfdlrfxdjwsmb');
  assert.equal(sample.books.length,20);
  assert.equal(new Set(sample.books.map(b=>b.candidateId)).size,20);
  assert.equal(sample.books.filter(b=>b.locale==='nl').length,15);
  assert.equal(sample.books.filter(b=>b.locale==='en').length,5);
  const allowed=['actual_book_hosted_evidence','search','visible_description_source','empty_score','seo_and_breadcrumbs','actual_browser_cover_variants','import_and_restore'];
  for(const entry of sample.books){
    const book=cohort.find(b=>b.candidateId===entry.candidateId);
    assert.ok(book);
    assert.equal(entry.isbn13,book.isbn13);
    assert.equal(entry.locale,book.locale);
    assert.ok(book.remaining.every(e=>allowed.includes(e)));
    assert.match(entry.fingerprint,/^[a-f0-9]{64}$/);
    assert.match(entry.authorSourceId,/^OL\d+A$/);
    assert.deepEqual(entry.sourceCoverProof.map(p=>p.variant),['M','L']);
    assert.ok(entry.sourceCoverProof.every(p=>p.bytes>0&&p.bytes<=300000&&/^[a-f0-9]{64}$/.test(p.bodySha256)));
    assert.equal(entry.hostedAccepted,false);
  }
  // Avoid a new reference to the still-restorable own Vuong fixture author.
  assert.ok(!sample.books.some(b=>b.candidateId==='ol:OL42394591W'));
  // Missing authority key in the shared Asimov test fixture stays unresolved.
  assert.ok(!sample.books.some(b=>b.candidateId==='ol:OL46395W'));
});

test('seventh hosted sample binds eleven exact editions while restoration remains a separate gate',()=>{
  const sample=read('test-sample-007-selection.json'),proof=read('HOSTED-PROEF007.json');
  assert.equal(sample.target,'hlvujbrmfdlrfxdjwsmb');assert.equal(sample.books.length,11);
  assert.equal(new Set(sample.books.map(b=>b.candidateId)).size,11);
  assert.equal(sample.books.filter(b=>b.locale==='nl').length,10);
  assert.equal(sample.books.filter(b=>b.locale==='en').length,1);
  assert.equal(proof.counts.exactReadback,63);assert.equal(proof.counts.replayChanges,0);
  assert.equal(proof.counts.htmlChecks,33);assert.equal(proof.counts.searchChecks,33);
  assert.equal(proof.counts.decodedResponseBodies,88);
  assert.ok(proof.counts.maxResponseBodyBytes<=300000);
  for(const entry of sample.books){
    const b=cohort.find(b=>b.candidateId===entry.candidateId);
    assert.ok(b.hostedPresentationObserved);assert.equal(b.releaseApproved,false);
    assert.ok(proof.books.some(p=>p.candidateId===entry.candidateId&&p.fingerprint===entry.fingerprint&&p.isbn===entry.isbn13));
    assert.equal(b.fullyAcceptedOnTest,proof.restore.committed&&proof.restore.baselineMatched);
  }
  for(const held of sample.preflightAdjustments)assert.ok(!sample.books.some(b=>b.candidateId===held.candidateId));
});

test('all twenty-five credit dossiers remain auditable after local role corrections without false hosted acceptance',()=>{
  assert.equal(contributors.length,25);
  const resolved=read('COAUTEURCONTROLE-053.json');
  const local=new Set([...resolved.changes,...resolved.distinctNonAuthorRoles].map(b=>b.candidateId));
  assert.equal(local.size,14);
  for(const entry of read('AUTEURCONTROLE-055.json').changes)local.add(entry.id);
  assert.equal(local.size,22);
  assert.deepEqual(contributors.filter(b=>!local.has(b.candidateId)).map(b=>b.candidateId).sort(),cohort.filter(b=>b.remaining.includes('author_roles')).map(b=>b.candidateId).sort());
  for(const b of contributors){
    const active=cohort.find(c=>c.candidateId===b.candidateId);
    if(active)assert.equal(b.isbn13,active.isbn13);
    else {
      const deferred=read('selection-exclusions.json').exclusions.find(e=>e.candidateId===b.candidateId);
      assert.equal(deferred.reasonCode,'edition_or_cover_unverified');
      assert.equal(b.isbn13,read('primary-edition-facts.json').books.find(f=>f.candidateId===b.candidateId).isbn13);
    }
    assert.equal(b.runtimeBindingAccepted,false);assert.equal(b.importApproved,false);assert.equal(b.hostedAccepted,false);
    assert.ok(b.evidence.length);
    assert.ok(b.authors.every(a=>a.role==='author'&&!a.name.includes(' / ')&&!a.authorityAccepted));
  }
});

test('known contributor traps remain explicit and cannot silently become ordinary author credits',()=>{
  const get=id=>contributors.find(b=>b.candidateId==='ol:'+id);
  assert.deepEqual(get('OL36487661W').authors,[]);
  assert.deepEqual(get('OL36487661W').otherContributors.map(c=>c.role),['editor','editor','editor']);
  assert.deepEqual(get('OL3913006W').authors.map(c=>c.name),['Benjamin Hoff']);
  assert.deepEqual(get('OL3913006W').excludeProviderAuthorities,['OL29881A']);
  assert.equal(get('OL16341254W').otherContributors.find(c=>c.name==='Siobhan Dowd').role,'original_idea');
  assert.equal(get('OL34818291W').otherContributors.find(c=>c.name==='Lieve Blancquaert').role,'photographer');
  assert.equal(get('OL514628W').otherContributors.find(c=>c.name==='Ralph Leighton').role,'compiler_collaborator');
  assert.equal(get('OL6030812W').authors.length,4);
});

test('fifth batch preserves forty distinct reviewed editions without weak covers or previous test-book reuse',()=>{
  const next=read('test-sample-005-selection.json');
  const hosted=read('HOSTED-PROEF005.json');
  assert.equal(hosted.status,'presentation_and_committed_restoration_passed');
  assert.equal(hosted.project,'hlvujbrmfdlrfxdjwsmb');
  assert.equal(hosted.counts.replayChanges,0);
  assert.equal(hosted.counts.decodedResponseBodies,320);
  assert.ok(hosted.restore.committed&&hosted.restore.baselineMatched&&hosted.restore.existingDataPreserved);
  const previous=new Set(['test-sample-002-selection.json','test-sample-003-selection.json','test-sample-004-selection.json'].flatMap(f=>read(f).books.map(b=>b.candidateId)));
  const pending=['actual_book_hosted_evidence','search','visible_description_source','empty_score','seo_and_breadcrumbs','actual_browser_cover_variants','import_and_restore'];
  assert.equal(next.target,'hlvujbrmfdlrfxdjwsmb');assert.equal(next.books.length,40);
  assert.equal(new Set(next.books.map(b=>b.candidateId)).size,40);assert.equal(new Set(next.books.map(b=>b.isbn13)).size,40);
  assert.equal(next.books.filter(b=>b.locale==='nl').length,21);assert.equal(next.books.filter(b=>b.locale==='en').length,19);
  for(const entry of next.books){
    const b=cohort.find(b=>b.candidateId===entry.candidateId);
    assert.ok(b&&!previous.has(b.candidateId));assert.equal(b.hostedPresentationObserved,true);
    assert.ok(hosted.books.some(p=>p.candidateId===entry.candidateId&&p.fingerprint===entry.fingerprint&&p.isbn===entry.isbn13&&p.locale===entry.locale));
    assert.equal(b.releaseApproved,false);
    assert.equal(entry.isbn13,b.isbn13);assert.equal(entry.locale,b.locale);
    assert.ok(b.remaining.every(e=>pending.includes(e)));assert.equal(entry.hostedAccepted,false);
    assert.deepEqual(entry.sourceCoverProof.map(p=>p.variant),['M','L']);
    assert.ok(entry.sourceCoverProof.every(p=>p.bytes>0&&p.bytes<=300000&&/^[a-f0-9]{64}$/.test(p.bodySha256)));
  }
  // The newly identified interior scan cannot enter a ready import sample.
  assert.ok(!next.books.some(b=>b.candidateId==='ol:OL6283899W'));
});

test('sixth batch preserves shared TEST authors and binds37 independent hosted reviewed books',()=>{
  const next=read('test-sample-006-selection.json');
  const hosted=read('HOSTED-PROEF006.json');
  assert.equal(hosted.status,'presentation_and_committed_restoration_passed');
  assert.equal(hosted.project,'hlvujbrmfdlrfxdjwsmb');
  assert.equal(hosted.counts.replayChanges,0);
  assert.equal(hosted.counts.decodedResponseBodies,296);
  assert.ok(hosted.restore.committed&&hosted.restore.baselineMatched&&hosted.restore.existingDataPreserved);
  const previous=new Set(['002','003','004','005'].flatMap(n=>read('test-sample-'+n+'-selection.json').books.map(b=>b.candidateId)));
  const pending=['actual_book_hosted_evidence','search','visible_description_source','empty_score','seo_and_breadcrumbs','actual_browser_cover_variants','import_and_restore'];
  assert.equal(next.target,'hlvujbrmfdlrfxdjwsmb');assert.equal(next.books.length,37);
  assert.equal(new Set(next.books.map(b=>b.candidateId)).size,37);
  assert.equal(new Set(next.books.map(b=>b.isbn13)).size,37);
  assert.equal(next.books.filter(b=>b.locale==='nl').length,26);
  assert.equal(next.books.filter(b=>b.locale==='en').length,11);
  for(const entry of next.books){
    const b=cohort.find(b=>b.candidateId===entry.candidateId);
    assert.ok(b&&!previous.has(b.candidateId));assert.ok(b.remaining.every(e=>pending.includes(e)));
    assert.equal(b.hostedPresentationObserved,true);assert.equal(entry.hostedAccepted,false);
    assert.ok(hosted.books.some(p=>p.candidateId===entry.candidateId&&p.fingerprint===entry.fingerprint&&p.isbn===entry.isbn13&&p.locale===entry.locale));
    assert.equal(entry.isbn13,b.isbn13);assert.equal(entry.locale,b.locale);
    assert.ok(next.books.filter(x=>x.authorSourceId===entry.authorSourceId).length<=2);
    assert.deepEqual(entry.sourceCoverProof.map(p=>p.variant),['M','L']);
    assert.ok(entry.sourceCoverProof.every(p=>p.bytes>0&&p.bytes<=300000&&/^[a-f0-9]{64}$/.test(p.bodySha256)));
  }
  for(const held of next.preflightAdjustments)assert.ok(!next.books.some(b=>b.candidateId===held.candidateId));
  const proof=read('LOKALE-PROEF-006.json');
  assert.equal(proof.localProof.exactActionReadback,203);assert.equal(proof.localProof.replayChanges,0);
  assert.ok(proof.localProof.committedRestore&&proof.localProof.repeatRestore&&proof.localProof.stopsOnLaterRowChange&&proof.localProof.stopsOnLaterDependency);
  assert.equal(proof.localProof.hostedAccepted,false);assert.equal(proof.productionWrites,0);
});
