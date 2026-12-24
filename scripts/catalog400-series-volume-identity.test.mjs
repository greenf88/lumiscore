import test from 'node:test';
import assert from 'node:assert/strict';
import {applyBoundReview,reviewFingerprint} from './catalog400-acceptance-binding.mjs';
import {releaseBlockers} from './catalog400-dossier-contract.mjs';

function example(){
 const signals=[{title:'De griezelbus',role:'edition_title',source:'https://rozet.nl/catalogus/2019626/',matchedWorkIds:[1131],titleOnlyWorkIds:[1131]}];
 const book={candidateId:'ol:OL34878632W',group:'nl',title:'De Griezelbus 2',author:'Paul van Loon',authorSourceAuthorities:['OL300379A'],knownProductionMatch:false,identitySignals:{currentCatalogWorkIds:[]},series:{name:'De Griezelbus',position:2},edition:{isbn13:'9789025872243',sourceId:'OL47273879M'},unresolvedLibraryIdentitySignals:signals,libraryIdentityContext:{signals,works:[{id:1131,title:'De griezelbus',open_library_id:'OL26376875W',author_open_library_id:'OL300379A',editions:[{id:1131,title:'De Griezelbus 7',isbn_13:'9789025852511',open_library_edition_id:'OL35615775M'}]}]}};
 const identity={libraryReview:{decision:'distinct_series_volume',reason:'Exact selected part2 versus existing part7, supported by edition sources.',evidence:['https://rozet.nl/catalogus/2019626/','https://metadata.isbn.nl/1414145/de-griezelbus.html'],volumeReview:{seriesName:'De Griezelbus',candidateIsbn:'9789025872243',candidatePosition:2,existingVolumes:[{workId:1131,sourceWorkId:'OL26376875W',position:7,editions:[{id:1131,isbn13:'9789025852511',title:'De Griezelbus 7',sourceEditionId:'OL35615775M',evidence:['https://metadata.isbn.nl/1414145/de-griezelbus.html']}]}]}}};
 return{book,review:{candidateId:book.candidateId,fingerprint:reviewFingerprint(book),identity}};
}
test('exact source-bound different series volumes can resolve a broad same-author library title',()=>{
 const {book,review}=example(),result=applyBoundReview(book,review);
 assert.equal(result.libraryIdentityReviewDecision,'distinct_work');
 assert.deepEqual(result.unresolvedLibraryIdentitySignals,book.unresolvedLibraryIdentitySignals);
 assert.ok(!releaseBlockers(result).includes('library_identity_review'));
 assert.ok(releaseBlockers(result).includes('series_review'));
 assert.ok(releaseBlockers(result).includes('actual_book_hosted_evidence'));
});
test('series identity cannot suppress edition collisions, unknown editions, missing evidence or catalogue drift',()=>{
 const changes=[
  (b,r)=>{r.identity.libraryReview.volumeReview.existingVolumes[0].position=2;},
  (b,r)=>{b.libraryIdentityContext.works[0].editions[0].isbn_13=b.edition.isbn13;},
  (b,r)=>{b.libraryIdentityContext.works[0].open_library_id=b.candidateId.slice(3);},
  (b,r)=>{b.libraryIdentityContext.works[0].editions.push({id:42,title:'Unknown',isbn_13:null});},
  (b,r)=>{r.identity.libraryReview.volumeReview.existingVolumes[0].editions[0].evidence=[];},
  (b,r)=>{r.identity.libraryReview.evidence=[];},
  (b,r)=>{r.identity.libraryReview.reason='';},
  (b,r)=>{b.libraryIdentityContext.works[0].author_open_library_id='OL999A';},
  (b,r)=>{r.identity.libraryReview.volumeReview.candidateIsbn='9789025852511';},
  (b,r)=>{b.unresolvedLibraryIdentitySignals[0].role='isbn_match';},
  (b,r)=>{r.identity.libraryReview.volumeReview.existingVolumes[0].editions[0].title='Another book';},
  (b,r)=>{b.identitySignals.currentCatalogWorkIds=[1131];},
  (b,r)=>{b.knownProductionMatch=true;},
  (b,r)=>{r.identity.libraryReview.volumeReview.existingVolumes[0].editions[0].sourceEditionId=b.edition.sourceId;},
 ];
 for(const change of changes){const {book,review}=example();change(book,review);review.fingerprint=reviewFingerprint(book);assert.ok(releaseBlockers(applyBoundReview(book,review)).includes('library_identity_review'),change.toString());}
 const {book,review}=example();book.libraryIdentityContext.works[0].title='Changed after review';assert.ok(releaseBlockers(applyBoundReview(book,review)).includes('library_identity_review'));
});

