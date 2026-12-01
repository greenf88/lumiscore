// Actual researched titles/ISBNs projected through existing policy/schema code.
// Local fixture IDs only: this is NOT HTTP, hosted or Google acceptance.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { selectBookEdition } from '../lib/books/edition-presentation.ts';
import { bookUrlPolicy, bookLanguageAlternates, selectSitemapBookLocales } from '../lib/seo/book-locales.ts';
import { bookPageJsonLd } from '../lib/seo/book-json-ld.ts';
import { absoluteLumiScoreUrl } from '../lib/seo/site-origin.ts';
import { catalogBreadcrumbs } from '../lib/seo/breadcrumbs.ts';
import { breadcrumbJsonLd } from '../lib/seo/breadcrumb-json-ld.ts';
import { releaseBlockers } from './catalog400-dossier-contract.mjs';
const read = file => JSON.parse(readFileSync(new URL('../catalog/catalog-400-20261130/' + file, import.meta.url)));
const facts = read('primary-edition-facts.json').books.map(b => ({ ...b, locale: b.language === 'dut' ? 'nl' : 'en', firstPublicationYear: null }));
const nl = read('editorial-dossiers.json').books.map(b => ({ candidateId: b.candidateId, locale: 'nl', title: b.title, author: b.author.name, isbn13: b.edition.isbn13, language: b.edition.language, firstPublicationYear: b.firstPublicationYear }));
const roleHolds = new Set([...read('editorial-nl-originals.json').books, ...read('editorial-en-texts.json').books].filter(b => b.authorRoleHold).map(b => b.candidateId));

for (const [index, fact] of [...nl, ...facts].entries()) {
  if (roleHolds.has(fact.candidateId) || fact.author.includes(' / ')) {
    test(fact.title + ': unresolved credits block import, no combined Person acceptance', () => {
      assert.ok(roleHolds.has(fact.candidateId), 'An unresolved joint/role credit needs an explicit source hold');
      assert.ok(releaseBlockers({ author: fact.author, authorReviewed: false }).includes('author_roles'));
    });
    continue;
  }
  test(fact.title + ': local lifecycle, entity IDs and breadcrumb projection', () => {
  const workId = String(900001 + index), editionId = String(910001 + index);
  const row = { id: editionId, work_id: workId, title: fact.title, language: fact.language, isbn_13: fact.isbn13, open_library_edition_id: null };
  const work = { id: workId, title: fact.title };
  const selected = selectBookEdition(workId, fact.title, [row], fact.locale);
  assert.ok(selected);
  const sitemap = selectSitemapBookLocales([work], [row]);
  assert.deepEqual(sitemap, [{ workId, locales: [fact.locale] }]);
  const policy = bookUrlPolicy(sitemap[0].locales, fact.locale);
  assert.equal(policy.robots, 'index, follow');
  assert.equal(policy.includeCanonical, true);
  const other = fact.locale === 'nl' ? 'en' : 'nl';
  const excluded = bookUrlPolicy(sitemap[0].locales, other);
  assert.equal(excluded.robots, 'noindex, follow');
  assert.equal(excluded.includeCanonical, false);
  assert.equal(excluded.includeBookSchema, false);
  assert.deepEqual(bookLanguageAlternates('/book/' + workId, sitemap[0].locales), {});
  const book = { id: 'work-' + workId, workId, editionId, source: 'supabase', title: fact.title, workTitle: fact.title, author: fact.author, authorId: 'local-author-' + index, editionAvailable: true, editionLanguage: fact.language, strictEditionLanguage: fact.locale, isbn13: fact.isbn13, score: null, ratingsCount: null, match: null, cover: 'orbit', coverUrls: [], firstPublishYear: fact.firstPublicationYear };
  const graph = bookPageJsonLd(book, fact.locale)['@graph'];
  const url = absoluteLumiScoreUrl('/' + fact.locale + '/book/' + workId);
  const webpage = graph.find(n => n['@type'] === 'WebPage');
  const edition = graph.find(n => n['@id'] === absoluteLumiScoreUrl('/#edition-' + editionId));
  assert.equal(webpage.url, url);
  assert.equal(edition.url, url);
  assert.equal(edition.isbn, fact.isbn13);
  assert.equal(edition.name, fact.title);
  assert.equal(edition.inLanguage, fact.locale);
  assert.deepEqual(webpage.mainEntity, { '@id': edition['@id'] });
  assert.equal(graph.find(n => n['@type'] === 'Person').name, fact.author);
  assert.ok(graph.every(n => !('aggregateRating' in n) && !('review' in n)));
  const breadcrumb = graph.find(n => n['@type'] === 'BreadcrumbList');
  const visibleEntries = catalogBreadcrumbs('book', fact.title, '/book/' + workId, fact.locale);
  assert.deepEqual(breadcrumb.itemListElement, breadcrumbJsonLd(visibleEntries, fact.locale).itemListElement);
  assert.deepEqual(breadcrumb.itemListElement.map(item => item.position), [1, 2, 3]);
  assert.deepEqual(breadcrumb.itemListElement.map(item => item.item), [absoluteLumiScoreUrl('/' + fact.locale), absoluteLumiScoreUrl('/' + fact.locale + '/browse'), url]);
  assert.equal(breadcrumb.itemListElement[2].name, fact.title);
  const workNode = graph.find(n => n['@id'] === absoluteLumiScoreUrl('/#work-' + workId));
  assert.equal(workNode.datePublished, fact.firstPublicationYear ? String(fact.firstPublicationYear) : undefined);
  });
}
