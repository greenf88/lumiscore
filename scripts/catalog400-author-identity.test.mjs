import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {reviewedAuthorSource,selectedReviewedPrimaryAuthor,assertPrimaryOnlyContributorImport,assertReviewedContributorImport,reviewedExistingTestAuthor} from './catalog400-author-identity.mjs';
import {candidateFacts,publicCatalogIndex,reviewCandidate} from './catalog400-review-register.mjs';
import {reviewedCoauthors} from '../lib/catalog/reviewed-coauthors.ts';
const read=name=>JSON.parse(readFileSync(new URL('../catalog/catalog-400-20261130/'+name,import.meta.url)));
const facts=read('primary-edition-facts.json').books;

test('all next-200 primary authorities are exact; deferred and hosted evidence stay separate',()=>{
 const next=read('test-sample-014-selection.json').books;
 const changes=read('primary-author-review-20261210.json').changes;
 assert.equal(next.length,200);assert.equal(changes.length,6);
 for(const change of changes){
  const fact=facts.find(f=>f.candidateId===change.candidateId),binding=fact.primaryAuthorAuthority;
  const raw={candidateId:fact.candidateId,sourceAuthorFacts:binding.excludedProviderAuthorities.map(id=>({key:'/authors/'+id,name:fact.author}))};
  assert.equal(selectedReviewedPrimaryAuthor(raw,fact,fact.author).key,'/authors/'+binding.sourceId);
  assert.equal(next.find(b=>b.candidateId===fact.candidateId).authorSourceId,binding.sourceId);
  assert.equal(change.hostedAccepted,false);
 }
});

test('test author reuse requires reviewed target, authority, anchor and unchanged full matching corpus',()=>{
 const rows=read('test-sample-014-author-bindings.json').records;assert.equal(rows.length,16);
 for(const review of rows){
  const args={target:review.target,batch:review.batch,book:{candidateId:review.candidateIds[0]},sourceId:review.sourceId,matches:review.matchedAuthors,corpora:review.corpusRows,review};
  assert.equal(reviewedExistingTestAuthor(args).id,review.selectedAuthor.id);
  assert.equal(reviewedExistingTestAuthor({...args,review:undefined}),null,'No implicit name-only acceptance');
  for(const changed of[
   {...args,target:'qvplwejffhjvxaypmjut'}, {...args,batch:'other'}, {...args,sourceId:'OL999999A'},
   {...args,book:{candidateId:'ol:OL999W'}}, {...args,matches:[...args.matches,{id:999,name:review.selectedAuthor.name,open_library_id:null}]},
   {...args,corpora:args.corpora.map((w,i)=>i===0?{...w,title:'Later correction'}:w)},
   {...args,review:{...review,reviewed:false}}, {...args,review:{...review,evidence:[]}},
   {...args,review:{...review,anchor:{...review.anchor,sourceRecordSha256:null}}},
   {...args,review:{...review,anchor:{...review.anchor,providerAuthors:[]}}},
  ])assert.throws(()=>reviewedExistingTestAuthor(changed),/reviewed test author/);
  if(review.authorityEquivalence)assert.throws(()=>reviewedExistingTestAuthor({...args,review:{...review,authorityEquivalence:undefined}}),/reviewed test author/);
 }
});

test('joint-author import requires the exact existing runtime and search binding for every credit',()=>{
 const reviews=read('contributor-review.json').books;
 for(const id of ['ol:OL9334371W','ol:OL17877260W','ol:OL17366804W']){
  const c=reviews.find(c=>c.candidateId===id),f=facts.find(f=>f.candidateId===id),b={candidateId:id,author:f.author,edition:{isbn13:c.isbn13}};
  assert.deepEqual(assertReviewedContributorImport(b,c).authors,c.authors.map(a=>a.name));
  for(const changed of [{...b,author:'Wrong primary'},{...b,candidateId:'ol:OL999W'},{...b,edition:{isbn13:'9780306406157'}}])assert.throws(()=>assertReviewedContributorImport(changed,c),/binding/);
  for(const changed of [{...c,authors:c.authors.slice(1)},{...c,authors:[...c.authors,{name:'Extra name',role:'author'}]},{...c,evidence:[]},{...c,preparedBinding:{...c.preparedBinding,localProjectionTested:false}},{...c,authors:c.authors.map(a=>({...a,role:'editor'}))}])assert.throws(()=>assertReviewedContributorImport(b,changed),/binding|Contributor-binding/);
 }
});
test('import preparation preserves full author credits and rejects stale edition or editor substitution',()=>{
 const reviews=read('contributor-review.json').books;
 for(const id of ['ol:OL9334371W','ol:OL17877260W','ol:OL17366804W']){
  const c=reviews.find(c=>c.candidateId===id),b={candidateId:id,edition:{isbn13:c.isbn13}};
  assert.throws(()=>assertPrimaryOnlyContributorImport(b,c),/Contributor-binding/);
 }
 for(const id of ['ol:OL3913006W','ol:OL514628W','ol:OL159642W']){
  const c=reviews.find(c=>c.candidateId===id),b={candidateId:id,edition:{isbn13:c.isbn13}};
  assert.doesNotThrow(()=>assertPrimaryOnlyContributorImport(b,c));
  assert.throws(()=>assertPrimaryOnlyContributorImport({...b,edition:{isbn13:'9780306406157'}},c),/Contributor-binding/);
  assert.throws(()=>assertPrimaryOnlyContributorImport(b,{...c,authors:[{name:'Editor',role:'editor'}]}),/Contributor-binding/);
 }
});

test('next200 joint-author preparation matches the existing byline/search registry without claiming hosted acceptance',()=>{
 const next=read('NEXT-200-REVIEW.json').books;
 const credits=read('contributor-review.json').books;
 const reconciliation=read('contributor-import-reconciliation-20261210.json');
 assert.equal(reconciliation.changes.length,6);
 for(const b of next){
  const c=credits.find(c=>c.candidateId===b.candidateId);
  assert.doesNotThrow(()=>assertReviewedContributorImport(b,c));
  if(c){assert.equal(c.hostedAccepted,false);assert.equal(c.importApproved,false);}
 }
});
test('reviewed edition author resolves a recorded romanisation or middle initial without creating a second authority',()=>{
 for(const [id,key,name,alias] of [
  ['ol:OL2625443W','OL382524A','村上春樹','Haruki Murakami'],
  ['ol:OL42908586W','OL57450A','Astrid Roemer','Astrid H. Roemer'],
 ]){
  const fact=facts.find(f=>f.candidateId===id),source={candidateId:id,sourceAuthorFacts:[{key:'/authors/'+key,name,aliases:[alias]}]},before=structuredClone(source);
  assert.notEqual(name,fact.author);
  const chosen=selectedReviewedPrimaryAuthor(source,fact,fact.author);
  assert.equal(chosen.key,'/authors/'+key);assert.equal(chosen.name,name);assert.deepEqual(source,before);
  assert.throws(()=>selectedReviewedPrimaryAuthor({...source,sourceAuthorFacts:[{...chosen,aliases:[]}]},fact,fact.author),/missing/);
  assert.throws(()=>selectedReviewedPrimaryAuthor({...source,sourceAuthorFacts:[chosen,{...chosen,key:'/authors/OL999A'}]},fact,fact.author),/Ambiguous/);
  assert.throws(()=>selectedReviewedPrimaryAuthor(source,{...fact,candidateId:'ol:OL999W'},fact.author),/review/);
  assert.throws(()=>selectedReviewedPrimaryAuthor(source,fact,'Other author'),/review/);
 }
});

test('primary-author selection rejects initials-only, partial, missing and malformed authority matches',()=>{
 const fact={candidateId:'ol:OL1W',isbn13:'9780306406157',author:'A Full Name'},source={candidateId:fact.candidateId,sourceAuthorFacts:[{key:'/authors/OL1A',name:'A Full Name',aliases:['A. F. N.']}]};
 assert.equal(selectedReviewedPrimaryAuthor(source,fact,fact.author).key,'/authors/OL1A');
 for(const author of ['Full Name','A Name','Name',''])assert.throws(()=>selectedReviewedPrimaryAuthor(source,{...fact,author},author),/missing|Missing/);
 for(const key of ['', '/works/OL1W','https://example.com/author'])assert.throws(()=>selectedReviewedPrimaryAuthor({...source,sourceAuthorFacts:[{...source.sourceAuthorFacts[0],key}]},fact,fact.author),/missing/);
 assert.throws(()=>selectedReviewedPrimaryAuthor(source,{...fact,isbn13:null},fact.author),/review/);
});
for(const id of ['ol:OL3913006W','ol:OL9334371W','ol:OL17877260W','ol:OL17366804W']){
 test(id+': explicit source-confirmed primary identity survives missing/wrong provider author and duplicate review',()=>{
  const f=facts.find(f=>f.candidateId===id),b=f.primaryAuthorAuthority;
  const input={candidateId:id,title:f.title,sourceAuthorFacts:[{key:'/authors/OL29881A',name:'A. A. Milne'}]},original=structuredClone(input);
  const result=reviewedAuthorSource(input,f);
  assert.deepEqual(input,original);assert.equal(result.sourceAuthorFacts[0].name,b.name);
  assert.equal(result.sourceAuthorFacts[0].key,'/authors/'+b.sourceId);
  assert.ok(candidateFacts(result).authorKeys.includes(b.sourceId));
  const existing={id:123,title:f.title,author_name:b.name,author_open_library_id:b.sourceId,editions:[]};
  assert.deepEqual(reviewCandidate(result,publicCatalogIndex([existing])).matchedWorkIds,[123]);
  if(id==='ol:OL3913006W'){
   assert.ok(!candidateFacts(result).authorKeys.includes('OL29881A'));
   assert.ok(!candidateFacts(result).authors.includes('a a milne'));
  }
  for(const changed of [{...f,isbn13:'9780306406157'},{...f,author:'Other person'},{...f,primaryAuthorAuthority:{...b,reviewed:false}},{...f,primaryAuthorAuthority:{...b,providerRecord:{...b.providerRecord,key:'/authors/OL999A'}}}])assert.throws(()=>reviewedAuthorSource(input,changed),/binding/);
  assert.throws(()=>reviewedAuthorSource({...input,candidateId:'ol:OL999W'},f),/binding/);
 });
}
test('ordinary provider author data is unchanged when no explicit reviewed override exists',()=>{
 const input={candidateId:'x',sourceAuthorFacts:[{key:'/authors/OL25277A',name:'Tom Clancy'}]};
 assert.equal(reviewedAuthorSource(input,{candidateId:'x'}),input);
});
test('role-specific contributors remain visible without inventing second authors',()=>{
 const texts=read('editorial-en-texts.json').books;
 for(const [id,primary,credit,isbn] of [
  ['ol:OL514628W','Richard Phillips Feynman','told to Ralph Leighton','9780553347845'],
  ['ol:OL159642W','Tom Clancy','in collaboration with Larry Bond','9780425101070'],
 ]){
  assert.equal(facts.find(f=>f.candidateId===id).author,primary);
  assert.ok(texts.find(t=>t.candidateId===id).text.includes(credit));
  assert.equal(texts.find(t=>t.candidateId===id).authorRoleHold,undefined);
  assert.deepEqual(reviewedCoauthors({author:primary,isbn13:isbn}),[]);
 }
});
test('local author review does not clear unrelated edition, cover or hosted requirements',()=>{
 const status=read('ACCEPTATIE-STATUS.json').books;
 for(const ch of read('AUTEURCONTROLE-055.json').changes){
  const b=status.find(b=>b.candidateId===ch.id);
  if(!b){
   const deferred=read('selection-exclusions.json').exclusions.find(e=>e.candidateId===ch.id);
   assert.equal(deferred.reasonCode,'edition_or_cover_unverified');
   assert.ok(facts.find(f=>f.candidateId===ch.id));
   assert.ok(read('review-decisions.json').books.some(r=>r.candidateId===ch.id));
   continue;
  }
  assert.equal(b.releaseApproved,false);assert.ok(!b.remaining.includes('author_roles'));
  if(['ol:OL3913006W','ol:OL514628W','ol:OL159642W'].includes(b.candidateId)){
   const hosted=read('HOSTED-PROEF010.json');
   assert.ok(hosted.books.some(p=>p.candidateId===b.candidateId&&p.isbn===b.isbn13));
   assert.ok(hosted.restore.committed&&hosted.restore.baselineMatched);assert.equal(b.fullyAcceptedOnTest,true);
  }else if(['ol:OL9334371W','ol:OL17877260W','ol:OL17366804W'].includes(b.candidateId)){
   const hosted=read('HOSTED-PROEF011.json');
   assert.ok(hosted.books.some(p=>p.candidateId===b.candidateId&&p.isbn===b.isbn13));
   assert.equal(b.hostedPresentationObserved,true);
   assert.equal(b.fullyAcceptedOnTest,hosted.restore.committed&&hosted.restore.baselineMatched);
   assert.equal(b.remaining.includes('import_and_restore'),!hosted.restore.committed);
  }else{assert.equal(b.hostedPresentationObserved,false);assert.ok(b.remaining.includes('import_and_restore'));}
 }
 const excluded=read('selection-exclusions.json').exclusions.find(b=>b.candidateId==='ol:OL6030812W');
 assert.equal(excluded.reasonCode,'edition_or_cover_unverified');
 assert.ok(excluded.unresolvedGates.includes('unresolved_edition_source_conflict'));
 assert.ok(facts.find(b=>b.candidateId===excluded.candidateId).editionIdentityHold);
 assert.equal(status.some(b=>b.candidateId===excluded.candidateId),false);
 // The later, independent edition review resolved the Pocket binding, not
 // the printing date or hosted acceptance. The author review alone did not.
 const millionaire=facts.find(b=>b.candidateId==='ol:OL1986060W');
 assert.equal(millionaire.format,'mass_market_paperback');
 assert.equal(millionaire.editionPublished,null);
 assert.ok(millionaire.editionDateReviewHold);
 assert.ok(millionaire.editionReviewEvidence?.sha256);
 assert.equal(status.find(b=>b.candidateId===millionaire.candidateId).fullyAcceptedOnTest,false);
 for(const id of ['ol:OL36487661W','ol:OL41064408W','ol:OL2950948W'])assert.ok(status.find(b=>b.candidateId===id).remaining.includes('author_roles'));
});
