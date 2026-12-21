import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {bookAuthorByline,reviewedCoauthors} from '../lib/catalog/reviewed-coauthors.ts';
import {rankCatalogSearchResults,reviewedCoauthorSearchKeys} from '../lib/books/catalog-search.ts';
import {bookPageJsonLd} from '../lib/seo/book-json-ld.ts';

const cases=[
 ['De charmeur','9789046805817','Jan Terlouw',['Sanne Terlouw'],'nl'],
 ['Hellehonden','9789046809679','Jan Terlouw',['Sanne Terlouw'],'nl'],
 ['De blauwe tweeling','9789046805626','Jan Terlouw',['Sanne Terlouw'],'nl'],
 ['Weten vraagt meer dan meten','9789462983861','Christien Brinkgreve',['Sanne Bloemink','Eric Koenen'],'nl'],
 ['Nudge','9780143137009','Richard H. Thaler',['Cass R. Sunstein'],'en'],
 ['The Rise and Fall of D.O.D.O.','9780008132569','Neal Stephenson',['Nicole Galland'],'en'],
 ['Belgarath the Sorcerer','9780345403957','David Eddings',['Leigh Eddings'],'en'],
 ['The Phoenix Project','9781942788294','Gene Kim',['Kevin Behr','George Spafford'],'en'],
 ['Design Patterns','9789043002172','Erich Gamma',['Richard Helm','Ralph Johnson','John Vlissides'],'nl'],
 ['The Guernsey Literary and Potato Peel Pie Society','9780385340991','Mary Ann Shaffer',['Annie Barrows'],'en'],
 ['Factfulness','9781473637467','Hans Rosling',['Ola Rosling','Anna Rosling Rönnlund'],'en'],
 ['Modern Romance','9781594206276','Aziz Ansari',['Eric Klinenberg'],'en'],
 ['The Millionaire Next Door','9780743420372','Thomas J. Stanley',['William D. Danko'],'en'],
];
for(const [i,[title,isbn13,author,coauthors,locale]]of cases.entries()){
 test(title+': separate source-confirmed authors in byline, search and Book/Person schema',()=>{
  const b={id:'local-'+i,workId:'local-'+i,editionId:'edition-'+i,authorId:'author-'+i,source:'supabase',title,workTitle:title,isbn13,author,editionAvailable:true,editionLanguage:locale==='nl'?'nld':'eng',strictEditionLanguage:locale,cover:'orbit',coverUrls:[],score:null,ratingsCount:null,match:null};
  const names=[author,...coauthors],wrongEdition={...b,id:'wrong',isbn13:'9780306406157'};
  assert.equal(bookAuthorByline(b,locale),names.slice(0,-1).join(', ')+(locale==='nl'?' en ':' and ')+names.at(-1));
  assert.deepEqual(reviewedCoauthors(b).map(c=>c.name),coauthors);
  assert.deepEqual(reviewedCoauthors(wrongEdition),[]);
  assert.deepEqual(reviewedCoauthors({...b,author:'Unrelated author'}),[]);
  for(const name of names){assert.ok(rankCatalogSearchResults([b],name).includes(b));}
  for(const name of coauthors){
   assert.ok(reviewedCoauthorSearchKeys(name).editionIsbns.includes(isbn13));
   assert.deepEqual(rankCatalogSearchResults([wrongEdition,b],name),[b]);
  }
  const graph=bookPageJsonLd(b,locale)['@graph'],people=graph.filter(n=>n['@type']==='Person');
  assert.deepEqual(people.map(n=>n.name),names);
  assert.equal(new Set(people.map(n=>n['@id'])).size,names.length);
  for(const node of graph.filter(n=>n['@type']==='Book'))assert.deepEqual(node.author,people.map(p=>({'@id':p['@id']})));
  assert.ok(graph.every(n=>!('aggregateRating'in n)&&!('review'in n)));
  assert.equal(graph.filter(n=>n['@type']==='BreadcrumbList').length,1);
 });
}

test('source-reviewed import dossiers use one real primary author and retain every additional author',()=>{
 const read=name=>JSON.parse(readFileSync(new URL('../catalog/catalog-400-20261130/'+name,import.meta.url)));
 const proof=read('COAUTEURCONTROLE-053.json'),facts=read('primary-edition-facts.json').books;
 const cohort=read('ACCEPTATIE-STATUS.json').books;
 assert.equal(proof.changes.length,12);
 for(const r of proof.changes){
  const b=cohort.find(b=>b.candidateId===r.candidateId),f=facts.find(f=>f.candidateId===r.candidateId);
  if(!b){
   const deferred=read('selection-exclusions.json').exclusions.find(e=>e.candidateId===r.candidateId);
   assert.equal(deferred.reasonCode,'edition_or_cover_unverified');
   assert.equal(f.author,r.proposed.primary.name);
   assert.equal(bookAuthorByline({author:f.author,isbn13:f.isbn13},'nl'),r.proposed.byline);
   assert.ok(f.editionIdentityHold || f.coverReviewHold || !f.format);
   continue;
  }
  assert.equal(f.author,r.proposed.primary.name);assert.equal(b.author,f.author);
  assert.ok(!b.remaining.includes('author_roles'));
  assert.equal(bookAuthorByline({author:b.author,isbn13:b.isbn13},b.locale),r.proposed.byline);
  if(b.hostedPresentationObserved){
   const sample=['ol:OL9334371W','ol:OL17877260W','ol:OL17366804W'].includes(b.candidateId)?'011':'005';
   const hosted=read('HOSTED-PROEF'+sample+'.json');
   assert.ok(['presentation_and_committed_restoration_passed','presentation_passed_restoration_pending'].includes(hosted.status));
   assert.equal(hosted.project,'hlvujbrmfdlrfxdjwsmb');
   assert.equal(hosted.restore.committed,hosted.restore.baselineMatched);
   assert.equal(hosted.restore.committed,hosted.restore.existingDataPreserved);
   assert.ok(hosted.books.some(p=>p.candidateId===b.candidateId&&p.isbn===b.isbn13&&p.locale===b.locale));
   assert.equal(b.remaining.includes('import_and_restore'),!hosted.restore.committed);
  }else{
   assert.ok(b.remaining.includes('import_and_restore'));
  }
  assert.equal(b.releaseApproved,false);
 }
});

test('photographer and original-idea credits stay visible without becoming invented coauthors',()=>{
 const read=name=>JSON.parse(readFileSync(new URL('../catalog/catalog-400-20261130/'+name,import.meta.url)));
 const texts=[...read('editorial-nl-originals.json').books,...read('editorial-en-texts.json').books];
 for(const r of read('COAUTEURCONTROLE-053.json').distinctNonAuthorRoles){
  const b=texts.find(b=>b.candidateId===r.candidateId);
  assert.ok(b.text.includes(r.credit));assert.equal(b.authorRoleHold,undefined);
  assert.deepEqual(reviewedCoauthors({author:r.author,isbn13:r.isbn}),[]);
 }
});

test('English thumbnail-only sources are held even though their bodies decode under the byte limit',()=>{
 const proof=JSON.parse(readFileSync(new URL('../catalog/catalog-400-20261130/COVERCONTROLE-018.json',import.meta.url)));
 assert.equal(proof.counts.books,20);assert.equal(proof.counts.decoded,40);assert.equal(proof.counts.heldBooks,2);
 for(const id of ['ol:OL261169W','ol:OL731663W'])assert.ok(proof.rows.filter(r=>r.candidateId===id).every(r=>r.decoded&&r.responseBodyBytes<=300000&&!r.sourceQualityAccepted));
});
