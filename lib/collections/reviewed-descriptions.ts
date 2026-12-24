import type { Locale } from '../i18n/config.ts';
import type { CollectionSummary } from './model.ts';
import dutchSeriesDescriptions from './reviewed-dutch-series-descriptions.json' with { type: 'json' };

// Reviewed publisher context, not translated edition/availability evidence.
// Bind to the reviewed stored description so later editorial changes win.
const reviewed = [
  {
    slug: 'geef-me-de-ruimte', name: 'Geef me de ruimte',
    original: 'Thea Beckmans historische trilogie over de Honderdjarige Oorlog.',
    en: 'Thea Beckman’s historical trilogy set during the Hundred Years’ War. Check which volumes are available in this language on LumiScore.',
    source: 'https://lemniscaat.nl/boeken/geef-me-de-ruimte',
  },
  {
    slug: 'kinderen-van-moeder-aarde', name: 'Kinderen van Moeder Aarde',
    original: 'Thea Beckmans toekomsttrilogie over Thule.',
    en: 'Thea Beckman’s trilogy set in the future world of Thule. Check which volumes are available in this language on LumiScore.',
    source: 'https://lemniscaat.nl/library/downloads/brochure/id/599/2026-2-Zomer.pdf',
  },
] as const;

export function reviewedCollectionDescription(
  row: { slug: string; name: string; collection_type: string; description: string | null },
  locale?: Locale,
): string | null {
  if (locale !== 'en' || row.collection_type !== 'series') return row.description;
  const match = reviewed.find(item => item.slug === row.slug && item.name === row.name && item.original === row.description);
  return match?.en ?? row.description;
}

const dutchSeriesBySlug = new Map(dutchSeriesDescriptions.map(entry => [entry.slug, entry]));

export type CollectionIntroSource = { url: string; title: string; book?: string };

export function reviewedDutchCollectionIntro(
  collection: Pick<CollectionSummary, 'slug' | 'name' | 'collectionType' | 'description'>,
  locale: Locale,
) {
  if (locale !== 'nl') return null;
  const entry = dutchSeriesBySlug.get(collection.slug);
  // The text was reviewed against this stored series definition. A different
  // collection or a later editorial edit needs its own review.
  if (!entry || entry.name !== collection.name || entry.collectionType !== collection.collectionType
    || entry.original !== collection.description) return null;
  return { description: entry.intro, snippet: entry.snippet, sources: entry.sources };
}
