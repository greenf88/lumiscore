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

test('all twenty-five credit dossiers remain auditable after local role corrections without false hosted acceptance',()=>{
  assert.equal(contributors.length,25);
  const resolved=read('COAUTEURCONTROLE-053.json');
  const local=new Set([...resolved.changes,...resolved.distinctNonAuthorRoles].map(b=>b.candidateId));
  assert.equal(local.size,14);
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
