// Offline preparation using the existing receipt importer. Never a DB client.
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { renderImport, renderRollback } from './catalog-release-sql.mjs';
import { reviewFingerprint } from './catalog400-acceptance-binding.mjs';
import { reviewedTitleAliases, releaseBlockers, cohortIdentityCollisions } from './catalog400-dossier-contract.mjs';
import { safePublicSource } from '../lib/books/stored-presentation.ts';
import { reviewedPrintFormat } from './nl-scale-print-format.mjs';
import { selectedReviewedPrimaryAuthor, assertReviewedContributorImport, reviewedExistingTestAuthor } from './catalog400-author-identity.mjs';
import { compatibleReviewedSeriesExtent, assertDistinctTestSelection, reviewedMembershipSource } from './catalog400-series-policy.mjs';
const sample=process.argv[2]??'002';
const counts={ '002':6, '003':20, '004':40, '005':40, '006':37, '007':11, '008':14, '009':3, '010':13, '011':3, '012':3, '013':2, '014':200 };
if(!Object.hasOwn(counts,sample))throw Error('Unreviewed sample');
const count=counts[sample],batch='catalog400-presentation-sample-'+sample;
const reviewedCollections=['012','013','014'].includes(sample);
const root='outputs/catalog-400-20261130/',folder=root+'test-sample-'+sample+'/';
const read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
if(fs.existsSync(folder+'FIRST-HOSTED-COMMIT-RECEIPT.json'))throw Error('Preserve committed package and first receipt');
const selection=read('catalog/catalog-400-20261130/test-sample-'+sample+'-selection.json');
assertDistinctTestSelection(selection,'hlvujbrmfdlrfxdjwsmb',batch,count);
const before=read(root+'test-sample-'+sample+'-preflight.json');
if(before.existing.length)throw Error('Test identity already exists; do not duplicate');
const dossiers=new Map(read(root+'dossiers-review.json').books.map(b=>[b.candidateId,b]));
const cohortCollisions=cohortIdentityCollisions([...dossiers.values()]);
const candidates=new Map(read(root+'candidate-register.json').candidates.map(b=>[b.candidateId,b]));
const facts=new Map(read('catalog/catalog-400-20261130/primary-edition-facts.json').books.map(b=>[b.candidateId,b]));
const contributors=new Map(read('catalog/catalog-400-20261130/contributor-review.json').books.map(b=>[b.candidateId,b]));
const testAuthorReviews=sample==='014'?read('catalog/catalog-400-20261130/test-sample-014-author-bindings.json').records:[];
const actions=[],bindings=[],authorCorpora=[],authorRefs=new Map(),collectionBindings=[],collectionRefs=new Map();
const action=(relation,ref,key,after)=>actions.push({relation,ref,key,before:null,after});
const norm=s=>s.toLowerCase().replace(/[^a-z]/g,'');
for(const c of selection.seriesCollections??[]){
 if(!reviewedCollections||!Array.isArray(before.collections)||collectionRefs.has(c.slug)
  ||!c.candidateIds?.length||c.candidateIds.some(id=>!selection.books.some(b=>b.candidateId===id))
  ||!safePublicSource(c.source))throw Error('Explicit reviewed series selection required');
 for(const id of c.candidateIds){const b=dossiers.get(id),s=b?.series?.catalogBinding;
  if(!b.seriesReviewed||s?.slug!==c.slug||s.sourceName!==c.name||s.collectionType!==c.collection_type||!reviewedMembershipSource(c,id,s)
   ||!compatibleReviewedSeriesExtent(c.expected_main_series_total,s.sequenceNumber,c.collection_type))throw Error('Stale series review');
 }
 const matches=before.collections.filter(r=>r.slug===c.slug||norm(r.name)===norm(c.name));
 if(matches.length>1)throw Error('Ambiguous existing series');
 if(matches.length){const existing=matches[0];if(existing.slug!==c.slug||existing.name!==c.name||existing.collection_type!==c.collection_type)throw Error('Existing series identity differs');collectionBindings.push(existing);collectionRefs.set(c.slug,existing.id);}
 else {const ref='collection:'+c.slug;collectionRefs.set(c.slug,'@'+ref);action('collections',ref,{slug:c.slug},{slug:c.slug,name:c.name,collection_type:c.collection_type,description:c.description,expected_main_series_total:c.expected_main_series_total});}
}
for(const entry of selection.books){
 const b=dossiers.get(entry.candidateId),c=candidates.get(entry.candidateId);
 if(sample==='014'&&b?.approved)throw Error('Next 200 must not recount already accepted books');
 const credit=contributors.get(entry.candidateId);
 assertReviewedContributorImport(b,credit);
 if(cohortCollisions.some(pair=>pair.candidates.includes(entry.candidateId)))throw Error('Cohort Work collision requires review: '+entry.candidateId);
 if(!b||reviewFingerprint(b)!==entry.fingerprint||!b.identityReviewedNew||!b.description.reviewed||!b.seriesReviewed||!b.authorReviewed||!b.edition.independentlyCorroborated||b.edition.sourceConflictUnresolved)throw Error('Incomplete/stale editorial review: '+entry.candidateId);
 const allowedPending=['actual_book_hosted_evidence','search','visible_description_source','empty_score','seo_and_breadcrumbs','actual_browser_cover_variants','import_and_restore'];
 if(releaseBlockers(b).some(reason=>!allowedPending.includes(reason)))throw Error('Unresolved editorial/cover blocker: '+entry.candidateId);
 if(!b.workTypeReviewed||entry.workType!==b.workType||!b.description.sourceAttributionReviewed||entry.sourceName!==b.description.sourceName||entry.sourceType!==b.description.sourceType||!safePublicSource(b.description.sourceUrl))throw Error('Review work type/source explicitly');
 const author=selectedReviewedPrimaryAuthor(c.source,facts.get(b.candidateId),b.author);
 const sourceId=author.key.split('/').at(-1);
 const matches=before.authors.filter(a=>a.open_library_id===sourceId||norm(a.name)===norm(b.author));
 const authorReview=testAuthorReviews.find(r=>r.sourceId===sourceId);
 const reviewedExisting=reviewedExistingTestAuthor({target:selection.target,batch:selection.batch,book:b,sourceId,matches,corpora:before.corpora,review:authorReview});
 if(!reviewedExisting&&(matches.length>1||matches.some(a=>a.open_library_id!==sourceId)))throw Error('Ambiguous test author');
 const existingAuthor=reviewedExisting??matches[0];
 if(reviewedExisting)for(const match of matches){
  if(authorCorpora.some(a=>a.author_id===match.id))continue;
  const rows=before.corpora.filter(w=>w.author_id===match.id);if(!rows.length)throw Error('Existing author needs exact public row guard');
  authorCorpora.push({author_id:match.id,rows});bindings.push({author:match,work:rows[0]});
 }
 let authorId=existingAuthor?.id;
 if(authorId){
  if(!authorCorpora.some(a=>a.author_id===authorId)){
   const rows=before.corpora.filter(w=>w.author_id===authorId);if(!rows.length)throw Error('Existing author needs exact public row guard');
   authorCorpora.push({author_id:authorId,rows});bindings.push({author:existingAuthor,work:rows[0]});
  }
 }else{
  if(!authorRefs.has(sourceId)){authorRefs.set(sourceId,'author:'+sourceId);action('authors',authorRefs.get(sourceId),{open_library_id:sourceId},{name:b.author,open_library_id:sourceId});}
  authorId='@'+authorRefs.get(sourceId);
 }
 const workRef='work:'+b.candidateId,editionRef='edition:'+b.edition.isbn13;
 const cover=/^https:\/\/covers\.openlibrary\.org\/b\/id\/(\d+)-L\.jpg\?default=false$/.exec(b.cover.sourceUrl);
 if(!cover)throw Error('Exact reviewed cover binding required');
 const language=b.group==='nl'?'nld':'eng';
 const format=reviewedPrintFormat(b.edition.format);
 if(!format)throw Error('Missing reviewed print format: '+entry.candidateId);
 const review={review_status:'approved',reviewed_at:['004','005','007','008','009','010','011','012','013','014'].includes(sample)?before.checked_at:sample==='002'?'2026-12-01T11:05:06.890560Z':'2026-12-01T16:50:07.981469Z',review_batch:selection.batch,evidence:[{url:b.description.sourceUrl,checkedAt:['008','009','010','011','012','013','014'].includes(sample)?before.checked_at.slice(0,10):'2026-12-01',facts:'Original source-based narrative. Edition identity verified separately; current publisher reprint not substituted.',editionIsbn:b.edition.isbn13,editionSourceId:b.edition.sourceId,reviewFingerprint:entry.fingerprint}]};
 action('works',workRef,{open_library_id:b.candidateId.slice(3)},{title:b.originalTitle,author_id:authorId,first_publish_year:b.firstPublicationYear,open_library_id:b.candidateId.slice(3),native_identity_key:'catalog400:'+b.candidateId,source_type:'open_library',work_type:entry.workType,cover_id:null});
 action('editions',editionRef,{isbn_13:b.edition.isbn13},{work_id:'@'+workRef,title:b.title,language,open_library_edition_id:b.edition.sourceId,isbn_13:b.edition.isbn13,isbn_10:b.edition.isbn10,publisher:b.edition.publisher,publish_date:b.edition.editionPublished,cover_id:Number(cover[1]),preferred_for_catalog:true});
 action('catalog_work_descriptions','text:'+b.candidateId,{work_id:'@'+workRef,language:b.group},{...review,work_id:'@'+workRef,language:b.group,bound_author_id:authorId,text:b.description.text,source_type:entry.sourceType,source_name:entry.sourceName,source_url:b.description.sourceUrl,provenance:'original_source_reviewed_summary'});
 action('catalog_edition_metadata','cover:'+b.candidateId,{edition_id:'@'+editionRef},{...review,edition_id:'@'+editionRef,work_id:'@'+workRef,bound_author_id:authorId,bound_title:b.title,bound_language:language,bound_isbn13:b.edition.isbn13,format,cover_url:b.cover.sourceUrl,card_cover_url:b.cover.sourceUrl.replace('-L.jpg','-M.jpg'),evidence_url:b.description.sourceUrl});
 action('work_catalog_categories','category:'+b.candidateId,{work_id:'@'+workRef,category_id:b.category},{work_id:'@'+workRef,category_id:b.category});
 if(b.series?.catalogBinding){const s=b.series.catalogBinding,collectionId=collectionRefs.get(s.slug);
  if(!collectionId||!selection.seriesCollections.find(c=>c.slug===s.slug)?.candidateIds.includes(b.candidateId))throw Error('Series relationship must be imported with the Work');
  action('collection_books','series-member:'+b.candidateId,{collection_id:collectionId,work_id:'@'+workRef},{collection_id:collectionId,work_id:'@'+workRef,sequence_number:s.sequenceNumber,publication_order:s.publicationOrder,subgroup:null});
 }
 const aliases=reviewedTitleAliases(entry.aliases);
 if(JSON.stringify(aliases)!==JSON.stringify(reviewedTitleAliases(b.aliases)))throw Error('Selected aliases differ from reviewed dossier');
 for(const [i,title]of aliases.entries())action('catalog_work_title_aliases','alias:'+b.candidateId+':'+i,{work_id:'@'+workRef,title},{work_id:'@'+workRef,title});
}
const plan={summary:{target:selection.target,batch:selection.batch,sampleOnly:true,books:count,expectedNewWorks:count,approved400Cohort:false},bindings,authorCorpora,actions,...(collectionRefs.size?{collectionBindings}: {})};
fs.mkdirSync(folder,{recursive:true});fs.writeFileSync(folder+'plan.json',JSON.stringify(plan,null,2)+'\n');
for(const [file,body]of Object.entries({'apply.sql':renderImport(plan,{indexed:true,reviewedCollections}),'dry-run.sql':renderImport(plan,{indexed:true,dryRun:true,reviewedCollections}),'restore.sql':renderRollback(plan,{indexed:true,reviewedCollections})}))fs.writeFileSync(folder+file,body);
const manifest={target:selection.target,batch:selection.batch,scope:selection.scope,authorsInserted:authorRefs.size,existingAuthorsPreserved:authorCorpora.length,actions:actions.length,selected:selection.books.map(e=>({candidateId:e.candidateId,fingerprint:e.fingerprint,isbn:dossiers.get(e.candidateId).edition.isbn13,locale:dossiers.get(e.candidateId).group})),files:Object.fromEntries(['plan.json','apply.sql','dry-run.sql','restore.sql'].map(f=>[f,createHash('sha256').update(fs.readFileSync(folder+f)).digest('hex')]))};
fs.writeFileSync(folder+'manifest.json',JSON.stringify(manifest,null,2)+'\n');
console.log(JSON.stringify({books:count,actions:actions.length,newAuthors:authorRefs.size,target:selection.target,executed:false}));
