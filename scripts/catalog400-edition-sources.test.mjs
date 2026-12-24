import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {attachReviewedEditionSources,reviewedEditionLanguage} from './catalog400-edition-sources.mjs';
const record={key:'/books/OL35660251M',title:'Fun Home',works:[{key:'/works/OL1835957W'}],languages:[{key:'/languages/eng'}],isbn_13:['9780618477944'],covers:[12366765]};
const addition={candidateId:'ol:OL1835957W',isbn13:'9780618477944',locale:'en',record,reviewedAt:'2026-12-10',reason:'Same independently verified hardcover ISBN; alternate source record has the front cover.',evidence:['https://www.ala.org/winner/fun-home-family-tragicomic-0'],source:{url:'https://openlibrary.org/books/OL35660251M.json',recordSha256:createHash('sha256').update(JSON.stringify(record)).digest('hex')}};
const input=()=>new Map([[addition.candidateId,{source:{editionCandidates:[]}}]]);
test('supplemental exact edition preserves provenance and replay adds no duplicate',()=>{
 const c=input();attachReviewedEditionSources(c,[addition]);attachReviewedEditionSources(c,[addition]);assert.equal(c.get(addition.candidateId).source.editionCandidates.length,1);assert.deepEqual(c.get(addition.candidateId).source.editionCandidates[0],{record,source:addition.source});
});
test('missing provider language requires independent exact-ISBN evidence without editing source',()=>{
 const missing={...record};delete missing.languages;
 const languageReview={editionSourceId:'OL35660251M',isbn13:addition.isbn13,language:'eng',recordSha256:createHash('sha256').update(JSON.stringify(missing)).digest('hex'),sourceType:'library',sourceUrl:addition.evidence[0],sourceBodySha256:'b'.repeat(64),reviewedAt:'2026-12-10',reason:'Exact library ISBN record explicitly says English.'};
 assert.equal(reviewedEditionLanguage(missing,{}),null);
 assert.equal(reviewedEditionLanguage(missing,{languageReview}),'eng');
 for(const patch of [{editionSourceId:'OL1M'},{isbn13:'9780618871711'},{recordSha256:'a'.repeat(64)},{sourceUrl:'http://localhost/test'},{sourceBodySha256:null},{reason:''},{sourceType:'inferred_from_title'},{language:'mul'}])assert.equal(reviewedEditionLanguage(missing,{languageReview:{...languageReview,...patch}}),null);
 const c=input();attachReviewedEditionSources(c,[{...addition,record:missing,languageReview,source:{...addition.source,recordSha256:languageReview.recordSha256}}]);assert.equal(c.get(addition.candidateId).source.editionCandidates[0].record.languages,undefined);
});
test('independent evidence cannot override foreign, mixed, unknown or malformed provider language',()=>{
 for(const codes of [['spa'],['eng','dut'],['und'],['mul'],['']]){
  const other={...record,languages:codes.map(l=>({key:'/languages/'+l}))};
  const evidence={languageReview:{language:'eng'}};
  assert.notEqual(reviewedEditionLanguage(other,evidence),'eng');
 }
});
test('wrong parent, ISBN, language, changed source bytes and missing review all stop reconciliation',()=>{
 for(const bad of [{...addition,isbn13:'9780618871711'},{...addition,locale:'nl'},{...addition,evidence:[]},{...addition,record:{...record,works:[{key:'/works/OL1W'}]}},{...addition,source:{...addition.source,recordSha256:'0'.repeat(64)}}])assert.throws(()=>attachReviewedEditionSources(input(),[bad]),/requires exact source/);
 const c=input();c.get(addition.candidateId).source.editionCandidates.push({record:{...record,covers:[999]},source:addition.source});assert.throws(()=>attachReviewedEditionSources(c,[addition]),/source record drift/);
});
