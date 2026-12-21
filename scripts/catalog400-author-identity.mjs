import {safePublicSource} from '../lib/books/stored-presentation.ts';
import {reviewedCoauthors} from '../lib/catalog/reviewed-coauthors.ts';
import {reviewedCoauthorSearchKeys} from '../lib/books/catalog-search.ts';
import {isDeepStrictEqual} from 'node:util';

// The current sample importer writes one primary-author binding. A reviewed
// coauthor list must not be silently reduced to its first name. Non-author
// credits retain their reviewed role in the sourced presentation.
export function assertPrimaryOnlyContributorImport(book, credit) {
 if (!credit) return;
 if (credit.candidateId!==book.candidateId || credit.isbn13!==book.edition.isbn13
  || !Array.isArray(credit.authors) || credit.authors.length!==1
  || credit.authors[0].role!=='author') {
  throw Error('Contributor-binding actions required; primary-author-only sample cannot drop reviewed coauthors or substitute editors');
 }
}

// Reuse the application's exact ISBN + primary-author registry. A Work still
// has one primary DB author; additional public credits are not extra Works or
// newly invented author rows. Importing an edition must preserve every credit
// in the byline, search and schema, not merely put names into a synopsis.
export function assertReviewedContributorImport(book, credit) {
 const isbn=book?.edition?.isbn13;
 const extra=reviewedCoauthors({author:book?.author,isbn13:isbn});
 if (!extra.length && (!credit || credit.authors?.length===1)) return assertPrimaryOnlyContributorImport(book,credit);
 const names=[book?.author,...extra.map(a=>a.name)];
 if(!credit || credit.candidateId!==book?.candidateId || credit.isbn13!==isbn
  || credit.preparedBinding?.primaryAuthor!==book.author
  || !credit.preparedBinding?.localProjectionTested
  || !Array.isArray(credit.authors) || credit.authors.length<2
  || credit.authors.some(a=>a.role!=='author')
  || new Set(names).size!==names.length
  || JSON.stringify(names)!==JSON.stringify(credit.authors.map(a=>a.name))
  || extra.some(a=>!safePublicSource(a.source)||!credit.evidence?.includes(a.source)
    || !reviewedCoauthorSearchKeys(a.name).editionIsbns.includes(isbn))) {
  throw Error('Exact reviewed contributor registry, source and search binding required');
 }
 return {primaryAuthor:book.author,isbn13:isbn,authors:names,registry:'lib/catalog/reviewed-coauthors.ts'};
}

// Review tooling only. The edition-facts dossier remains the source of manual
// corrections; provider records are preserved and never silently overwritten.
export function reviewedAuthorSource(candidate, fact) {
 const binding=fact?.primaryAuthorAuthority;
 if(!binding)return candidate;
 if(binding.reviewed!==true||fact.candidateId!==candidate.candidateId
  ||binding.candidateId!==fact.candidateId||binding.isbn13!==fact.isbn13
  ||binding.name!==fact.author||!/^OL\d+A$/.test(binding.sourceId??'')
  ||binding.sourceUrl!=='https://openlibrary.org/authors/'+binding.sourceId+'.json'
  ||!/^[a-f0-9]{64}$/.test(binding.sourceRecordSha256??'')
  ||!binding.evidence?.length||!binding.evidence.every(safePublicSource)
  ||binding.providerRecord?.key!=='/authors/'+binding.sourceId
  ||binding.providerRecord?.name!==binding.name)throw Error('Stale or unreviewed primary-author binding');
 const excluded=new Set(binding.excludedProviderAuthorities??[]);
 const primary={key:binding.providerRecord.key,name:binding.name,aliases:binding.providerRecord.alternate_names??[]};
 return {...candidate,author:binding.name,
  work:{...candidate.work,primaryAuthor:{name:binding.name,sourceAuthorId:binding.sourceId}},
  sourceAuthorFacts:[primary,...(candidate.sourceAuthorFacts??[]).filter(a=>a.key!==primary.key&&!excluded.has(a.key.split('/').at(-1)))]};
}

// Select an existing source authority, including its recorded spelling aliases.
// A reviewed edition must name that author; aliases cannot invent another author
// or choose between two authorities. Provider records are never rewritten.
export function selectedReviewedPrimaryAuthor(candidate, fact, name) {
 if(!fact || fact.candidateId!==candidate.candidateId || fact.author!==name
  || !/^\d{13}$/.test(fact.isbn13??''))throw Error('Missing exact edition-author review');
 const normalize=value=>String(value??'').normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
 const key=normalize(name);if(!key)throw Error('Missing reviewed author name');
 const source=reviewedAuthorSource(candidate,fact);
 const matches=(source.sourceAuthorFacts??[]).filter(a=>/^\/authors\/OL\d+A$/.test(a.key??'')
  && [a.name,...(Array.isArray(a.aliases)?a.aliases:[])].some(n=>typeof n==='string'&&normalize(n)===key));
 if(matches.length!==1)throw Error('Ambiguous or missing reviewed primary author');
 return matches[0];
}

// Test-only, manually reviewed reuse of an existing shared fixture author.
// A same-name match is never sufficient. Exact authority/corpus evidence and
// every matching row are bound; no existing author is renamed or consolidated.
export function reviewedExistingTestAuthor({target,batch,book,sourceId,matches,corpora,review}) {
 if(!review)return null;
 const sorted=rows=>[...rows].sort((a,b)=>a.id-b.id);
 const fail=()=>{throw Error('Stale or incomplete reviewed test author binding');};
 if(target!=='hlvujbrmfdlrfxdjwsmb'||batch!=='catalog400-presentation-sample-014'
  ||review.target!==target||review.batch!==batch||review.reviewed!==true
  ||review.sourceId!==sourceId||!review.candidateIds?.includes(book.candidateId)
  ||!review.evidence?.length||!review.evidence.every(safePublicSource)
  ||!isDeepStrictEqual(sorted(matches),sorted(review.matchedAuthors??[])))fail();
 const chosen=matches.find(a=>a.id===review.selectedAuthor?.id);
 if(!chosen||!isDeepStrictEqual(chosen,review.selectedAuthor))fail();
 const ids=new Set(matches.map(a=>a.id)),rows=corpora.filter(w=>ids.has(w.author_id));
 if(!rows.length||!isDeepStrictEqual(sorted(rows),sorted(review.corpusRows??[])))fail();
 const anchor=rows.find(w=>w.id===review.anchor?.workId&&w.author_id===chosen.id);
 if(!anchor||anchor.open_library_id!==review.anchor.sourceWorkId
  ||review.anchor.sourceUrl!=='https://openlibrary.org/works/'+anchor.open_library_id+'.json'
  ||!/^[a-f0-9]{64}$/.test(review.anchor.sourceRecordSha256??'')
  ||!review.anchor.providerAuthors?.includes(review.anchor.verifiedSourceAuthorId))fail();
 if(review.anchor.verifiedSourceAuthorId!==sourceId){
  const equivalent=review.authorityEquivalence;
  if(equivalent?.reviewed!==true||equivalent.from!==review.anchor.verifiedSourceAuthorId
   ||equivalent.to!==sourceId||!equivalent.reason||!equivalent.evidence?.length
   ||!equivalent.evidence.every(safePublicSource))fail();
 }
 return chosen;
}
