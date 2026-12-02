import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
const read=name=>JSON.parse(readFileSync(new URL('../catalog/catalog-400-20261130/'+name,import.meta.url)));
const cohort=read('ACCEPTATIE-STATUS.json').books;
const contributors=read('contributor-review.json').books;
const sample=read('test-sample-003-selection.json');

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
    assert.equal(b.isbn13,cohort.find(c=>c.candidateId===b.candidateId).isbn13);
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
