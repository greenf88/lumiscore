// Offline inventory for the next requested 200. This is not an import planner
// and cannot produce executable SQL or turn missing hosted evidence into a pass.
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {reviewFingerprint} from './catalog400-acceptance-binding.mjs';
import {releaseBlockers,assertDistinctReviewedWorks} from './catalog400-dossier-contract.mjs';
import {assertDistinctTestSelection,reviewedMembershipSource,compatibleReviewedSeriesExtent} from './catalog400-series-policy.mjs';
import {selectedReviewedPrimaryAuthor,assertReviewedContributorImport} from './catalog400-author-identity.mjs';

const root='catalog/catalog-400-20261130/';
const output='outputs/catalog-400-20261130/';
const read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const sha=p=>createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const selection=read(root+'next-200-selection-plan.json');
assertDistinctTestSelection(selection,'hlvujbrmfdlrfxdjwsmb','catalog400-presentation-sample-014',200);
const dossiers=read(output+'dossiers-review.json');
const byId=new Map(dossiers.books.map(b=>[b.candidateId,b]));
const selected=selection.books.map(b=>byId.get(b.candidateId));
if(selected.some(b=>!b||b.approved))throw Error('Missing or previously accepted Work in next 200');
assertDistinctReviewedWorks(selected);
if(selected.filter(b=>b.group==='nl').length!==77||selected.filter(b=>b.group==='en').length!==123)throw Error('Changed assigned language cohorts');
const reviews=new Map(read(root+'review-decisions.json').books.map(b=>[b.candidateId,b]));
for(const b of selected)if(reviews.get(b.candidateId)?.fingerprint!==reviewFingerprint(b))throw Error('Stale review: '+b.candidateId);
const hostedOnly=new Set(['actual_book_hosted_evidence','search','visible_description_source','empty_score','seo_and_breadcrumbs','actual_browser_cover_variants','import_and_restore']);
const candidates=new Map(read(output+'candidate-register.json').candidates.map(c=>[c.candidateId,c]));
const facts=new Map(read(root+'primary-edition-facts.json').books.map(f=>[f.candidateId,f]));
const credits=new Map(read(root+'contributor-review.json').books.map(c=>[c.candidateId,c]));
function importIdentityBlockers(book){
 const issues=[];
 try{selectedReviewedPrimaryAuthor(candidates.get(book.candidateId)?.source,facts.get(book.candidateId),book.author);}catch{issues.push('primary_author_import_binding');}
 try{assertReviewedContributorImport(book,credits.get(book.candidateId));}catch{issues.push('contributor_import_binding');}
 return issues;
}
const books=selected.map(b=>({candidateId:b.candidateId,title:b.title,author:b.author,locale:b.group,isbn:b.edition.isbn13,
 edition:b.edition,cover:b.cover,source:b.description.sourceUrl,category:b.category,workType:b.workType,
 fingerprint:reviewFingerprint(b),remaining:[...releaseBlockers(b),...importIdentityBlockers(b)],localBlockers:[...releaseBlockers(b).filter(x=>!hostedOnly.has(x)),...importIdentityBlockers(b)],
 hostedAccepted:false,series:b.series?.catalogBinding??null}));

const definitionFiles=[...fs.readdirSync(root).filter(f=>/^series-review.*\.json$/.test(f)).map(f=>root+f),
 root+'test-sample-012-selection.json',root+'test-sample-013-selection.json'];
const definitions=new Map();
for(const file of definitionFiles){const data=read(file);for(const d of data.collections??data.seriesCollections??[]){
 if(!definitions.has(d.slug))definitions.set(d.slug,{...d,definitionFile:file});
}}
const productionSeriesPath=output+'production-public-series-047.json',productionSeries=read(productionSeriesPath);
const groups=new Map();for(const b of selected){const binding=b.series?.catalogBinding;if(binding){const group=groups.get(binding.slug)??[];group.push(b);groups.set(binding.slug,group);}}
const collections=[...groups].map(([slug,members])=>{
 const definition=definitions.get(slug),binding=members[0].series.catalogBinding;
 const selectionEntry=definition?{...definition,candidateIds:members.map(b=>b.candidateId),membershipSources:Object.fromEntries(members.map(b=>[b.candidateId,b.series.source]))}:null;
 const issues=[];
 if(!definition)issues.push('missing_collection_definition');
 for(const b of members){const s=b.series.catalogBinding;
  if(definition&&(!b.seriesReviewed||s.sourceName!==definition.name||s.collectionType!==definition.collection_type
   ||!reviewedMembershipSource(selectionEntry,b.candidateId,s)||!compatibleReviewedSeriesExtent(definition.expected_main_series_total,s.sequenceNumber,s.collectionType)))issues.push('membership_definition_conflict:'+b.candidateId);
 }
 const existing=productionSeries.collections.filter(c=>c.slug===slug||c.name.toLowerCase()===binding.sourceName.toLowerCase());
 if(existing.length>1||existing.some(c=>c.slug!==slug||c.name!==binding.sourceName||c.collection_type!==binding.collectionType))issues.push('existing_collection_identity_conflict');
 return{slug,name:binding.sourceName,type:binding.collectionType,members:members.map(b=>({candidateId:b.candidateId,locale:b.group,sequenceNumber:b.series.catalogBinding.sequenceNumber,source:b.series.source})),
  definition:selectionEntry,existingProductionIds:existing.map(c=>c.id),existingSnapshotAt:productionSeries.observed_at,
  proposedNew:existing.length===0,issues,landingPageAcceptance:'pending_original_HTML_locale_description_links_schema_and_book_availability',
  note:'A source-confirmed relationship does not approve a new indexed hub. Existing members are not silently changed.'};
});
const gates={};for(const b of books)for(const gate of b.remaining)gates[gate]=(gates[gate]??0)+1;
const report={at:new Date().toISOString(),status:'preparation_not_execution_ready',target:selection.target,productionAllowed:false,
 executionConfirmationRequested:false,hostedExecutionPerformed:false,counts:{selected:books.length,nl:77,en:123,
  locallyUnblocked:books.filter(b=>!b.localBlockers.length).length,localBlocked:books.filter(b=>b.localBlockers.length).length,
  fullyAccepted:0,previouslyAccepted:dossiers.books.filter(b=>b.approved).length,seriesMemberships:[...groups.values()].flat().length,
  proposedCollections:collections.length,proposedNewCollections:collections.filter(c=>c.proposedNew).length},gates,
 prerequisite:'Restore only sample011 own rows using first receipt and fresh CAS/dependency checks, after the complete 200-book preparation and execution confirmation.',
 evidenceHashes:Object.fromEntries([root+'next-200-selection-plan.json',root+'primary-edition-facts.json',root+'review-decisions.json',root+'contributor-review.json',root+'primary-author-review-20261210.json',root+'supplemental-edition-sources.json',productionSeriesPath,output+'dossiers-review.json',...definitionFiles].map(p=>[p,sha(p)])),books,collections};
fs.writeFileSync(root+'NEXT-200-REVIEW.json',JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({counts:report.counts,gates,collectionIssues:collections.filter(c=>c.issues.length).map(c=>({slug:c.slug,issues:c.issues}))}));
