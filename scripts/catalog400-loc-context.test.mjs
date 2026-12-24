import test from 'node:test';
import assert from 'node:assert/strict';
import { activeRecordIsbns, locEditionContext } from './catalog400-loc-context.mjs';
const record = { recordIds: ['15011552'], fixedLanguage: 'eng', fields: [
  {tag:'020',subfields:[{code:'a',value:'9781594201455 (hardcover)'},{code:'z',value:'9780316024594'}]},
  {tag:'245',subfields:[{code:'a',value:'In defense of food :'},{code:'c',value:'Michael Pollan.'}]},
  {tag:'700',subfields:[{code:'a',value:'A translator'},{code:'e',value:'translator'}]},
  {tag:'264',ind2:'1',subfields:[{code:'c',value:'2008'}]},
  {tag:'264',ind2:'4',subfields:[{code:'c',value:'©2007'}]},
] };
test('only an exact active ISBN corroborates the proposed edition, cancelled ISBN does not', () => {
  assert.deepEqual(activeRecordIsbns(record), ['9781594201455']);
  assert.equal(locEditionContext([record], '9780316024594').length, 0);
  assert.equal(locEditionContext([record], '1594201455')[0].isbn13, '9781594201455');
});
test('ISBN normalization accepts separators, rejects invalid checkdigits and unrelated numbers', () => {
  const withValue = value => ({fields:[{tag:'020',subfields:[{code:'a',value}]}]});
  assert.deepEqual(activeRecordIsbns(withValue('978-1-59420-145-5 (cloth)')), ['9781594201455']);
  assert.deepEqual(activeRecordIsbns(withValue('9781594201456')), []);
  assert.deepEqual(activeRecordIsbns(withValue('price 2008 edition')), []);
});
test('contributors retain role statements; copyright does not become publication date or approval', () => {
  const result = locEditionContext([record], '9781594201455')[0];
  assert.equal(result.contributors[0].fields[1].value, 'translator');
  assert.deepEqual(result.publicationStatements, [[{code:'c',value:'2008'}]]);
  assert.deepEqual(result.copyrightStatements, [[{code:'c',value:'©2007'}]]);
  assert.equal(result.importApproved, false);
  assert.equal(result.authorReviewed, undefined);
});
test('foreign-language or missing-language evidence is retained, never silently normalized to English', () => {
  assert.equal(locEditionContext([{...record,fixedLanguage:'spa'}], '9781594201455')[0].language, 'spa');
  assert.equal(locEditionContext([{...record,fixedLanguage:null}], '9781594201455')[0].language, null);
  assert.deepEqual(locEditionContext([record], 'not-an-ISBN'), []);
});
