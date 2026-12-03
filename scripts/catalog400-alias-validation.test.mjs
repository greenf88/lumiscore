import test from 'node:test';
import assert from 'node:assert/strict';
import {reviewedTitleAliases} from './catalog400-dossier-contract.mjs';

test('a missing alias stays absent; no invented alias or null catalogue row',()=>{
  assert.deepEqual(reviewedTitleAliases(undefined),[]);
  assert.deepEqual(reviewedTitleAliases([]),[]);
});
test('reviewed aliases retain meaningful punctuation and non-Latin letters',()=>{
  assert.deepEqual(reviewedTitleAliases([' 4.50 from Paddington ','4.50 from Paddington','Été','夏']),['4.50 from Paddington','Été','夏']);
});
test('malformed research aliases fail before any import plan can be emitted',()=>{
  for(const value of [null,[null],['Reviewed title',null],[''],['  '],[42],{title:'Title'},'Title']){
    assert.throws(()=>reviewedTitleAliases(value),/reviewed non-empty strings/);
  }
});
