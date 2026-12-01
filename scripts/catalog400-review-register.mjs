// Offline review triage only. This never approves an identity or writes a DB.
// Reuses the existing importer ISBN and source-matching normalization.
import { validIsbn } from './catalog-selection-core.mjs';
import { normalizeMatchText } from './open-library-matching.ts';

const key = value => String(value ?? '').split('/').filter(Boolean).at(-1)?.toUpperCase() ?? '';
const isbn = value => String(value ?? '').replace(/[\s-]/g, '').toUpperCase();
// Compare the same edition across its ISBN-10/978 ISBN-13 representation.
// This is only an identity guard, never evidence that the edition is suitable.
export function equivalentIsbn(value) {
  const cleaned = isbn(value);
  if (!validIsbn(cleaned)) return null;
  if (cleaned.length === 13) return cleaned;
  const body = '978' + cleaned.slice(0, 9);
  const sum = [...body].reduce((total, digit, i) => total + Number(digit) * (i % 2 ? 3 : 1), 0);
  return body + ((10 - sum % 10) % 10);
}
const unique = values => [...new Set(values.filter(Boolean))];
// Review context only, not a second automatic Work-identity policy. Preserve
// non-Latin names, and never let two missing/fully stripped names match.
export function authorCorpusForReview(works, { names = [], sourceKeys = [] }) {
  const normalize = value => String(value ?? '').normalize('NFKD').replace(/\p{M}/gu, '')
    .toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
  const authors = new Set(names.map(normalize).filter(Boolean));
  const authorities = new Set(sourceKeys.map(key).filter(k => /^OL\d+A$/.test(k)));
  return works.filter(work => {
    const name = normalize(work.author_name), authority = key(work.author_open_library_id);
    return !!name && authors.has(name) || !!authority && authorities.has(authority);
  });
}
// Review signal only: a translated conjunction is not proof of another Work.
// Other words and every volume number remain significant. Never auto-merge.
const conjunctionVariant = value => {
  const words = normalizeMatchText(value).split(' ').filter(word => word && !['and', 'en', 'und', 'et', 'y', 'e'].includes(word));
  return words.length >= 2 ? words.join(' ') : null;
};
const add = (map, name, work) => {
  if (!name) return;
  if (!map.has(name)) map.set(name, new Set());
  map.get(name).add(work.id);
};

export function publicCatalogIndex(works) {
  const index = { works: new Map(), source: new Map(), isbn: new Map(), title: new Map(), titleVariant: new Map() };
  for (const work of works) {
    if (index.works.has(work.id)) throw Error('Duplicate Work in snapshot');
    index.works.set(work.id, work);
    add(index.source, key(work.open_library_id), work);
    for (const title of [work.title, work.subtitle, ...(work.aliases ?? []), ...(work.editions ?? []).map(e => e.title)]) {
      if (title) { add(index.title, normalizeMatchText(title), work); add(index.titleVariant, conjunctionVariant(title), work); }
    }
    for (const edition of work.editions ?? []) for (const value of [edition.isbn_10, edition.isbn_13]) {
      if (value) add(index.isbn, equivalentIsbn(value), work);
    }
  }
  return index;
}

export function candidateFacts(candidate) {
  const editions = candidate.editionCandidates ?? (candidate.edition ? [candidate.edition] : []);
  return {
    workKeys: unique([candidate.candidateId?.replace(/^ol:/, ''), candidate.work?.sourceWorkId, ...(candidate.sourceWorkKeys ?? [])].map(key).filter(k => /^OL\d+W$/.test(k))),
    titles: unique([candidate.title, candidate.originalTitle, candidate.work?.originalTitle, ...(candidate.aliases ?? []), ...editions.flatMap(e => [e.title, e.record?.title])].filter(Boolean).map(normalizeMatchText)),
    authors: unique([...(candidate.author ? candidate.author.split(' / ') : []), candidate.work?.primaryAuthor?.name, ...(candidate.sourceAuthorFacts ?? []).flatMap(a => [a.name, ...(a.aliases ?? [])])].filter(Boolean).map(normalizeMatchText)),
    authorKeys: unique([candidate.work?.primaryAuthor?.sourceAuthorId, ...(candidate.sourceAuthorFacts ?? []).map(a => a.key)].map(key).filter(k => /^OL\d+A$/.test(k))),
    isbns: unique(editions.flatMap(e => [e.isbn13, e.isbn10, ...(e.record?.isbn_13 ?? []), ...(e.record?.isbn_10 ?? [])]).filter(Boolean).map(isbn).filter(validIsbn)),
  };
}

export function reviewCandidate(candidate, index, openProposals = []) {
  const facts = candidateFacts(candidate);
  const collect = (map, values) => unique(values.flatMap(value => [...(map.get(value) ?? [])]));
  const source = collect(index.source, facts.workKeys);
  const isbnMatches = collect(index.isbn, facts.isbns.map(equivalentIsbn));
  const titleMatches = collect(index.title, facts.titles);
  const sameAuthor = id => {
    const work = index.works.get(id);
    return facts.authors.includes(normalizeMatchText(work.author_name ?? '')) || facts.authorKeys.includes(key(work.author_open_library_id));
  };
  const titleAuthor = titleMatches.filter(sameAuthor);
  const titleVariantAdvisories = collect(index.titleVariant, facts.titles.map(conjunctionVariant).filter(Boolean)).filter(id => !titleMatches.includes(id) && sameAuthor(id));
  const overlaps = openProposals.filter(p => p.workKeys?.some(k => facts.workKeys.includes(key(k))) || p.isbns?.some(k => equivalentIsbn(k) && facts.isbns.map(equivalentIsbn).includes(equivalentIsbn(k)))).map(p => p.number);
  const matchedWorkIds = unique([...source, ...isbnMatches, ...titleAuthor]).sort((a, b) => a - b);
  return {
    candidateId: candidate.candidateId,
    title: candidate.title ?? candidate.edition?.title,
    author: candidate.author ?? candidate.work?.primaryAuthor?.name,
    facts,
    decision: matchedWorkIds.length ? 'catalog_identity_hit_requires_review' : overlaps.length ? 'open_proposal_overlap' : titleMatches.length ? 'title_collision_requires_review' : 'unmatched_requires_substantive_review',
    matchedWorkIds,
    matchReasons: { source, isbn: isbnMatches, titleAuthor, titleOnly: titleMatches, titleVariantAdvisories },
    openProposalNumbers: overlaps,
    // Neither a no-match nor an earlier proposal is approval for a new Work.
    approved: false, assignedGroup: null, hostedAccepted: false,
  };
}
