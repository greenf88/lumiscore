import {safePublicSource} from '../lib/books/stored-presentation.ts';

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
