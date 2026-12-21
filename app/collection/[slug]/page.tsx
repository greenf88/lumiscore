import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { cache } from 'react';
import { LumiScoreCollectionPage } from '@/app/components/LumiScoreCollectionPage';
import { createLocalizedPageMetadata } from '@/lib/seo/localized-metadata';
import { measureServerOperation } from '@/lib/performance/server-timing';
import { resolveRequestLocale } from '@/lib/i18n/server';
import { getLandingGuide } from '@/lib/editorial/landing-guides';
import { catalogBreadcrumbs } from '@/lib/seo/breadcrumbs';
import { collectionMetadataDescription, collectionMetadataTitle } from '@/lib/seo/collection-metadata';
import { collectionPageJsonLd } from '@/lib/seo/collection-json-ld';
import { breadcrumbJsonLd } from '@/lib/seo/breadcrumb-json-ld';
import { collectionLanguageAlternates } from '@/lib/seo/collection-locales';
import { loadCollectionIndexableLocales } from '@/lib/supabase/collection-locales';
import { reviewedDutchCollectionIntro } from '@/lib/collections/reviewed-descriptions';

type CollectionPageProps = { params: Promise<{ slug: string }> };

export const dynamic = 'force-dynamic';

const load = cache(async (slug: string,locale:'nl'|'en') => {
  // The loader returns null for a missing collection and throws on data errors.
  // Do not turn a temporary backend failure into a crawler-visible 404.
  const { loadCollectionPageData } = await import('@/lib/supabase/collections');
  const data = await measureServerOperation(
    'collection.page',
    'mixed',
    () => loadCollectionPageData(slug,locale,true),
  );
  if (!data) return null;
  const indexableLocales = await loadCollectionIndexableLocales(data.collection.slug,
    (data.progressBooks ?? data.books).flatMap(item => item.book.workId ? [item.book.workId] : []));
  return { data, indexableLocales, reviewedIntro: reviewedDutchCollectionIntro(data.collection, locale) };
});

export async function generateMetadata({ params }: CollectionPageProps): Promise<Metadata> {
  const { slug } = await params;
  const { locale } = await resolveRequestLocale();
  const result = await load(slug,locale);
  if (!result) notFound();
  const { data, indexableLocales, reviewedIntro } = result;
  const guide = getLandingGuide('/collection/' + data.collection.slug, locale);
  return createLocalizedPageMetadata({
    title: guide?.seo_title ?? collectionMetadataTitle(data.collection, locale),
    description: guide?.meta_description ?? reviewedIntro?.snippet ?? collectionMetadataDescription(data.collection, locale),
    canonicalPath: `/collection/${data.collection.slug}`,
    noIndex: !indexableLocales.includes(locale),
    includeCanonical: indexableLocales.includes(locale),
    alternatePaths: collectionLanguageAlternates(data.collection.slug, indexableLocales),
    ...(guide ? {image:'/images/editorial/suzanne-vermeer-nl.png'} : {}),
  });
}

export default async function CollectionPage({ params }: CollectionPageProps) {
  const { slug } = await params;
  const { locale } = await resolveRequestLocale();
  const result = await load(slug,locale);
  if (!result) notFound();
  const { data } = result;
  const guide = getLandingGuide('/collection/' + data.collection.slug, locale);
  const reviewedIntro = guide ? null : result.reviewedIntro;
  const description = reviewedIntro?.description ?? (locale === 'nl'
    ? `Ontdek de boeken van ${data.collection.name} en houd je leesvoortgang bij.`
    : data.collection.description);
  const collectionData = { ...data, collection: { ...data.collection, description } };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(breadcrumbJsonLd(catalogBreadcrumbs('collection', guide?.h1 ?? data.collection.name, `/collection/${data.collection.slug}`, locale),locale)).replaceAll('<','\\u003c')}}/>
      <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(collectionPageJsonLd(data.collection, data.books, locale, guide?.h1, reviewedIntro?.description)).replaceAll('<','\\u003c')}}/>
      <LumiScoreCollectionPage data={collectionData} introSources={reviewedIntro?.sources} />
    </>
  );
}
