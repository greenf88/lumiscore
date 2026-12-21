import test from 'node:test';
import assert from 'node:assert/strict';
import {compatibleReviewedSeriesExtent,assertDistinctTestSelection,reviewedMembershipSource} from './catalog400-series-policy.mjs';

test('known sequence number permits explicit unknown extent, never an omitted or impossible total',()=>{
  assert.equal(compatibleReviewedSeriesExtent(null,20),true);
  assert.equal(compatibleReviewedSeriesExtent(4,3),true);
  for(const [total,position]of [[undefined,20],[19,20],[0,1],[4.5,3],['4',3],[4,0],[4,null],[null,1.5],[NaN,1]]){
    assert.equal(compatibleReviewedSeriesExtent(total,position),false,`${total}/${position}`);
  }
});

test('the 200-book package rejects duplicate, incomplete or different-target selections before SQL generation',()=>{
  const books=Array.from({length:200},(_,i)=>({candidateId:`ol:OL${10000+i}W`}));
  const selection={target:'hlvujbrmfdlrfxdjwsmb',batch:'catalog400-presentation-sample-014',books};
  const check=value=>assertDistinctTestSelection(value,selection.target,selection.batch,200);
  assert.doesNotThrow(()=>check(selection));
  for(const invalid of [
    {...selection,target:'qvplwejffhjvxaypmjut'},
    {...selection,batch:'other'},
    {...selection,books:books.slice(1)},
    {...selection,books:[...books.slice(0,199),books[0]]},
    {...selection,books:[...books.slice(0,199),{candidateId:'malformed'}]},
  ])assert.throws(()=>check(invalid),/Exact distinct reviewed test scope/);
});
test('an unnumbered universe cannot acquire a main-series total or sequence',()=>{
 assert.equal(compatibleReviewedSeriesExtent(null,null,'universe'),true);
 for(const [total,position,type]of [[3,null,'universe'],[null,1,'universe'],[undefined,null,'universe'],[null,null,'author_collection']])
  assert.equal(compatibleReviewedSeriesExtent(total,position,type),false);
});

test('different verified volumes retain their own membership sources in one collection',()=>{
 const first='https://publisher.example/books/one',second='https://publisher.example/books/two';
 const collection={source:first,candidateIds:['ol:OL1W','ol:OL2W'],membershipSources:{'ol:OL1W':first,'ol:OL2W':second}};
 assert.equal(reviewedMembershipSource(collection,'ol:OL1W',{evidence:[first]}),first);
 assert.equal(reviewedMembershipSource(collection,'ol:OL2W',{evidence:[second]}),second);
 assert.equal(reviewedMembershipSource({source:first,candidateIds:['ol:OL1W']},'ol:OL1W',{evidence:[first]}),first);
 for(const [id,binding,c]of [
  ['ol:OL2W',{evidence:[first]},collection],
  ['ol:OL3W',{evidence:[first]},collection],
  ['ol:OL2W',{evidence:[second]},{...collection,membershipSources:{'ol:OL1W':first}}],
  ['ol:OL2W',{evidence:['http://localhost/private']},{...collection,membershipSources:{'ol:OL2W':'http://localhost/private'}}],
 ])assert.equal(reviewedMembershipSource(c,id,binding),null);
});
