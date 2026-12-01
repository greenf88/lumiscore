import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { equivalentIsbn } from './catalog400-review-register.mjs';
const values = (record, tag, code) => record.fields.filter(f => f.tag === tag).flatMap(f => (f.subfields ?? []).filter(s => s.code === code).map(s => s.value));

export function activeRecordIsbns(record) {
  // Only MARC020$a is an active identifier. 020$z is cancelled/invalid.
  return [...new Set(values(record, '020', 'a').map(statement => {
    const token = statement.match(/^\s*((?:97[89][\s-]*)?(?:\d[\s-]*){9}[\dXx])/u)?.[1];
    return token ? equivalentIsbn(token) : null;
  }).filter(Boolean))];
}

export function locEditionContext(records, isbn) {
  const wanted = equivalentIsbn(isbn);
  if (!wanted) return [];
  return records.filter(record => activeRecordIsbns(record).includes(wanted)).map(record => ({
    isbn13: wanted, recordIds: record.recordIds,
    titles: values(record, '245', 'a'), subtitles: values(record, '245', 'b'), partNumbers: values(record, '245', 'n'),
    responsibility: values(record, '245', 'c'),
    language: record.fixedLanguage ?? null,
    languageStatements: values(record, '041', 'a'), originalLanguageStatements: values(record, '041', 'h'),
    contributors: record.fields.filter(f => ['100', '700'].includes(f.tag)).map(f => ({ tag: f.tag, fields: f.subfields })),
    publicationStatements: record.fields.filter(f => f.tag === '260' || (f.tag === '264' && f.ind2 === '1')).map(f => f.subfields),
    copyrightStatements: record.fields.filter(f => f.tag === '264' && f.ind2 === '4').map(f => f.subfields),
    formatStatements: [...values(record, '020', 'a'), ...values(record, '020', 'q')],
    editionStatements: values(record, '250', 'a'),
    originalTitleStatements: [...values(record, '240', 'a'), ...values(record, '765', 't')],
    sourceUrl: record.sourceUrl, receiptSha256: record.receiptSha256, observedAt: record.observedAt,
    interpretation: 'Bibliographic evidence only; roles, printing, Work identity and cover require review.', importApproved: false,
  }));
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const root = 'outputs/catalog-400-20261130/';
  const read = file => JSON.parse(fs.readFileSync(root + file, 'utf8').replace(/^\uFEFF/, ''));
  const records = read('loc-normalized-records.json').records;
  const candidates = read('candidate-register.json').candidates.filter(c => c.proposedGroup === 'en' && c.decision === 'unmatched_requires_substantive_review' && c.facts.authorKeys.length && c.facts.isbns.length);
  const books = candidates.map(c => ({ candidateId: c.candidateId, title: c.title, providerAuthor: c.author, editions: [...new Set(c.facts.isbns.map(equivalentIsbn).filter(Boolean))].flatMap(isbn => locEditionContext(records, isbn)), approved: false }));
  fs.writeFileSync(root + 'loc-review-context.json', JSON.stringify({ at: new Date().toISOString(), status: 'corroboration_not_approval', books }, null, 2));
  console.log(JSON.stringify({ candidates: books.length, withExactIsbnRecords: books.filter(b => b.editions.length).length, editionRecords: books.reduce((n, b) => n + b.editions.length, 0), approved: 0 }));
}
