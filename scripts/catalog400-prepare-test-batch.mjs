// First real-book presentation sample, TEST ONLY. No DB client or production SQL.
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { renderImport, renderRollback } from './catalog-release-sql.mjs';
import { editionIsbns } from './catalog400-dossier-contract.mjs';
import { safePublicSource } from '../lib/books/stored-presentation.ts';
const root = 'outputs/catalog-400-20261130/';
if (fs.existsSync(root + 'test-sample-001/FIRST-HOSTED-COMMIT-RECEIPT.json')) throw Error('Committed sample evidence exists: preserve its plan, hashes and first receipt. Prepare any replacement as a separately reviewed batch.');
const read = p => JSON.parse(fs.readFileSync(p, 'utf8'));
const candidates = new Map(read(root + 'candidate-register.json').candidates.map(c => [c.candidateId, c]));
const before = read(root + 'first-six-test-preflight.json');
const nl = read('catalog/catalog-400-20261130/editorial-dossiers.json').books;
const facts = read('catalog/catalog-400-20261130/primary-edition-facts.json').books;
const enTexts = read('catalog/catalog-400-20261130/editorial-en-texts.json').books;
const selected = [...nl.map(b => ({ candidateId: b.candidateId, title: b.title, author: b.author.name, locale: 'nl', isbn: b.edition.isbn13, publisher: b.edition.publisher, format: b.edition.format, year: b.firstPublicationYear, editionDate: String(b.edition.publicationYear), category: b.category, text: b.description.text, source: b.description.sourceUrl, aliases: b.aliases })),
  ...facts.filter(b => ['ol:OL20783698W', 'ol:OL1843720W', 'ol:OL20734329W'].includes(b.candidateId)).map(b => ({ ...b, locale: 'en', isbn: b.isbn13, year: null, editionDate: b.editionPublished, text: enTexts.find(t => t.candidateId === b.candidateId).text, source: b.source, aliases: [] }))];
if (selected.length !== 5) throw Error('Exact five reviewed sample books required');
if (selected.some(book => !safePublicSource(book.source))) throw Error('Existing presentation policy rejects a proposed source URL');
const target = 'hlvujbrmfdlrfxdjwsmb', batch = 'catalog400-presentation-sample-001';
const actions = [], bindings = [], authorCorpora = [], authorRefs = new Map();
const reviewedAt = new Date().toISOString();
const action = (relation, ref, key, after) => actions.push({ relation, ref, key, before: null, after });
for (const book of selected) {
  const c = candidates.get(book.candidateId);
  if (!c || c.decision !== 'unmatched_requires_substantive_review') throw Error('Identity needs fresh reconciliation');
  const author = c.source.sourceAuthorFacts.find(a => a.name.toLowerCase() === book.author.toLowerCase());
  if (!author) throw Error('No matching reviewed author authority: ' + book.author);
  const authorId = author.key.split('/').at(-1);
  const existing = before.authors.filter(a => a.open_library_id === authorId || a.name.toLowerCase() === book.author.toLowerCase());
  if (existing.length > 1 || existing.some(a => a.open_library_id !== authorId)) throw Error('Ambiguous test author; no overwrite');
  let boundAuthor = existing[0]?.id;
  if (boundAuthor) {
    if (!authorCorpora.some(a => a.author_id === boundAuthor)) {
      const rows = before.corpora.filter(w => w.author_id === boundAuthor);
      if (!rows.length) throw Error('Existing author needs exact-row guard');
      authorCorpora.push({ author_id: boundAuthor, rows }); bindings.push({ author: existing[0], work: rows[0] });
    }
  } else {
    if (!authorRefs.has(authorId)) { authorRefs.set(authorId, 'author:' + authorId); action('authors', authorRefs.get(authorId), { open_library_id: authorId }, { name: book.author, open_library_id: authorId }); }
    boundAuthor = '@' + authorRefs.get(authorId);
  }
  const e = c.source.editionCandidates.find(e => editionIsbns(e.record).isbn13 === book.isbn);
  if (!e?.record.covers?.[0]) throw Error('No exact covered source edition');
  const isbn = editionIsbns(e.record), workRef = 'work:' + c.candidateId, editionRef = 'edition:' + book.isbn;
  const language = book.locale === 'nl' ? 'nld' : 'eng';
  const evidence = [{ url: book.source, checkedAt: reviewedAt, facts: 'Original narrative summary; exact source edition ' + e.record.key + ', ISBN ' + book.isbn + '. Other formats are not substituted.', bibliographicRecordSha256: e.source?.recordSha256 ?? null }];
  const review = { review_status: 'approved', reviewed_at: reviewedAt, review_batch: batch, evidence };
  action('works', workRef, { open_library_id: c.candidateId.slice(3) }, { title: c.title, author_id: boundAuthor, first_publish_year: book.year, open_library_id: c.candidateId.slice(3), native_identity_key: 'catalog400:' + c.candidateId, source_type: 'open_library', work_type: book.category === 'nonfiction_biography_memoir' ? null : 'novel', cover_id: null });
  action('editions', editionRef, { isbn_13: book.isbn }, { work_id: '@' + workRef, title: book.title, language, open_library_edition_id: e.record.key.split('/').at(-1), isbn_13: book.isbn, isbn_10: isbn.isbn10, publisher: book.publisher, publish_date: book.editionDate, cover_id: e.record.covers[0], preferred_for_catalog: true });
  action('catalog_work_descriptions', 'text:' + c.candidateId, { work_id: '@' + workRef, language: book.locale }, { ...review, work_id: '@' + workRef, language: book.locale, bound_author_id: boundAuthor, text: book.text, source_type: 'official_publisher', source_name: book.publisher, source_url: book.source, provenance: 'original_source_reviewed_summary' });
  action('catalog_edition_metadata', 'cover:' + c.candidateId, { edition_id: '@' + editionRef }, { ...review, edition_id: '@' + editionRef, work_id: '@' + workRef, bound_author_id: boundAuthor, bound_title: book.title, bound_language: language, bound_isbn13: book.isbn, format: book.format, cover_url: `https://covers.openlibrary.org/b/id/${e.record.covers[0]}-L.jpg?default=false`, card_cover_url: `https://covers.openlibrary.org/b/id/${e.record.covers[0]}-M.jpg?default=false`, evidence_url: book.source });
  action('work_catalog_categories', 'category:' + c.candidateId, { work_id: '@' + workRef, category_id: book.category }, { work_id: '@' + workRef, category_id: book.category });
  for (const title of book.aliases) action('catalog_work_title_aliases', 'alias:' + c.candidateId, { work_id: '@' + workRef, title }, { work_id: '@' + workRef, title });
}
const plan = { summary: { target, batch, sampleOnly: true, books: selected.length, expectedNewWorks: 5, approved400Cohort: false }, bindings, authorCorpora, actions };
const folder = root + 'test-sample-001/'; fs.mkdirSync(folder, { recursive: true });
fs.writeFileSync(folder + 'plan.json', JSON.stringify(plan, null, 2));
for (const [file, body] of Object.entries({ 'apply.sql': renderImport(plan, { indexed: true }), 'dry-run.sql': renderImport(plan, { indexed: true, dryRun: true }), 'restore.sql': renderRollback(plan, { indexed: true }) })) fs.writeFileSync(folder + file, body);
const manifest = { target, batch, scope: 'Five real proposed books; isolated presentation sample, not the 400-Work release', authorsInserted: authorRefs.size, existingAuthorsPreserved: authorCorpora.length, actions: actions.length, selected: selected.map(b => ({ candidateId: b.candidateId, locale: b.locale, isbn: b.isbn })), files: Object.fromEntries(['plan.json', 'apply.sql', 'dry-run.sql', 'restore.sql'].map(file => [file, createHash('sha256').update(fs.readFileSync(folder + file)).digest('hex')])) };
fs.writeFileSync(folder + 'manifest.json', JSON.stringify(manifest, null, 2));
console.log(JSON.stringify({ books: selected.length, actions: actions.length, newAuthors: authorRefs.size, target, executed: false }));
