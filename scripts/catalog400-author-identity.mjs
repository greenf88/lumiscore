import {safePublicSource} from '../lib/books/stored-presentation.ts';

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
