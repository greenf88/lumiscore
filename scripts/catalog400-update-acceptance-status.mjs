// Derived local status only. Keep the dated production preflight intact;
// source review never supplies missing hosted or committed-restore evidence.
import fs from 'node:fs';
import {releaseBlockers,assertDistinctReviewedWorks} from './catalog400-dossier-contract.mjs';
const root='catalog/catalog-400-20261130/';
const read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const previous=read(root+'ACCEPTATIE-STATUS.json');
const dossiers=read('outputs/catalog-400-20261130/dossiers-review.json').books;
const facts=read(root+'primary-edition-facts.json').books;
assertDistinctReviewedWorks(dossiers);
if(dossiers.length!==400||dossiers.filter(b=>b.group==='nl').length!==200||dossiers.filter(b=>b.group==='en').length!==200)throw Error('Changed cohort');
const books=dossiers.map(b=>{
 const remaining=releaseBlockers(b);
 if(b.approved!==(remaining.length===0))throw Error('Stale derived dossier: '+b.candidateId);
 return{candidateId:b.candidateId,locale:b.group,title:b.title,author:b.author,isbn13:b.edition.isbn13,editionSourceId:b.edition.sourceId,
 sourceUrl:b.description.sourceUrl,identityReviewed:!!b.identityReviewedNew,formReviewed:!!b.workTypeReviewed,
 sourceAttributionReviewed:!!b.description.sourceAttributionReviewed,hostedPresentationObserved:!!b.hostedEvidence,
 releaseApproved:false,remaining,fullyAcceptedOnTest:b.approved};
});
const blockers={};for(const b of books)for(const gate of b.remaining)blockers[gate]=(blockers[gate]??0)+1;
const result={...previous,at:new Date().toISOString(),counts:{...previous.counts,
 drafts:books.length,nlDrafts:books.filter(b=>b.locale==='nl').length,enDrafts:books.filter(b=>b.locale==='en').length,
 identityAndNarrativeReviewed:dossiers.filter(b=>b.identityReviewedNew&&b.description.reviewed).length,
 formReviewed:books.filter(b=>b.formReviewed).length,sourceAttributionReviewed:books.filter(b=>b.sourceAttributionReviewed).length,
 editionFactEntries:facts.length,selectedEditionFactEntries:facts.filter(f=>books.some(b=>b.candidateId===f.candidateId)).length,
 editionWithoutRecordedConflict:dossiers.filter(b=>!b.edition.sourceConflictUnresolved).length,
 hostedPresentationBooks:dossiers.filter(b=>b.hostedEvidence).length,
 hostedCommittedRestoreBooks:dossiers.filter(b=>b.hostedEvidence?.committedRestore&&b.hostedEvidence?.existingDataPreserved).length,
 releaseApproved:0,fullyAcceptedOnTest:books.filter(b=>b.fullyAcceptedOnTest).length,
 acceptedNL:books.filter(b=>b.fullyAcceptedOnTest&&b.locale==='nl').length,acceptedEN:books.filter(b=>b.fullyAcceptedOnTest&&b.locale==='en').length},books,blockers};
fs.writeFileSync(root+'ACCEPTATIE-STATUS.json',JSON.stringify(result,null,2)+'\n');
console.log(JSON.stringify({counts:result.counts,blockers}));
