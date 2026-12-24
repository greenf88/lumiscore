import assert from 'node:assert/strict';
import test from 'node:test';
import { reviewedCollectionDescription, reviewedDutchCollectionIntro } from './reviewed-descriptions.ts';
import dutchSeriesDescriptions from './reviewed-dutch-series-descriptions.json' with { type: 'json' };
import type { CollectionType } from './model.ts';
import { safePublicSource } from '../books/stored-presentation.ts';
import { selectCollectionLocales } from '../seo/collection-locales.ts';

const rows = [
  { slug: 'geef-me-de-ruimte', name: 'Geef me de ruimte', collection_type: 'series', description: 'Thea Beckmans historische trilogie over de Honderdjarige Oorlog.' },
  { slug: 'kinderen-van-moeder-aarde', name: 'Kinderen van Moeder Aarde', collection_type: 'series', description: 'Thea Beckmans toekomsttrilogie over Thule.' },
];

test('reviewed English collection context does not change Dutch or unspecified presentation', () => {
  for (const row of rows) {
    assert.match(reviewedCollectionDescription(row, 'en')!, /^Thea Beckman’s/);
    assert.equal(reviewedCollectionDescription(row, 'nl'), row.description);
    assert.equal(reviewedCollectionDescription(row), row.description);
    assert.match(reviewedCollectionDescription(row, 'en')!, /available in this language/);
  }
});

test('future editorial changes and different identities are never overridden', () => {
  for (const row of rows) for (const changed of [
    { ...row, slug: 'another' }, { ...row, name: 'Different series' },
    { ...row, collection_type: 'author' }, { ...row, description: 'New reviewed context.' },
    { ...row, description: null },
  ]) assert.equal(reviewedCollectionDescription(changed, 'en'), changed.description);
});

test('all 33 Dutch intros bind to their reviewed stored series and public sources without changing eligibility', () => {
  assert.equal(dutchSeriesDescriptions.length, 33);
  assert.equal(new Set(dutchSeriesDescriptions.map(row => row.slug)).size, 33);
  assert.equal(new Set(dutchSeriesDescriptions.map(row => row.snippet)).size, 33);
  for (const [index, row] of dutchSeriesDescriptions.entries()) {
    const collection = {
      id: String(index + 1), slug: row.slug, name: row.name,
      collectionType: row.collectionType as CollectionType, description: row.original,
    };
    const intro = reviewedDutchCollectionIntro(collection, 'nl');
    assert.ok(intro, row.slug);
    assert.ok(intro.sources.length && intro.sources.every(source => safePublicSource(source.url)), row.slug);
    assert.ok(intro.snippet.length >= 45 && intro.snippet.length <= 160, row.slug);
    assert.equal(reviewedDutchCollectionIntro(collection, 'en'), null);
    assert.equal(reviewedDutchCollectionIntro({ ...collection, description: 'Nieuwe redactionele tekst' }, 'nl'), null);
    assert.equal(reviewedDutchCollectionIntro({ ...collection, name: 'Andere reeks' }, 'nl'), null);
    assert.equal(reviewedDutchCollectionIntro({ ...collection, collectionType: 'author_collection' }, 'nl'), null);
    assert.deepEqual(selectCollectionLocales([collection], [], []).get(row.slug), [], row.slug);
  }
});
