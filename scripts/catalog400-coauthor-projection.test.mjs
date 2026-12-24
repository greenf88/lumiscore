// Local projections of the exact proposed editions; never hosted acceptance.
import test from 'node:test';
import assert from 'node:assert/strict';
import {bookAuthorByline, reviewedCoauthors} from '../lib/catalog/reviewed-coauthors.ts';
import {rankCatalogSearchResults, reviewedCoauthorSearchKeys, normalizeCatalogIsbn} from '../lib/books/catalog-search.ts';
import {bookPageJsonLd} from '../lib/seo/book-json-ld.ts';
const cases=[
 {title:'Verkozen',isbn:'9789022558959',primary:'P. C. Cast',coauthor:'Kristin Cast',locale:'nl',excluded:'Henny van Gulik'},
 {title:'Dochter van het Keizerrijk',isbn:'9789029057455',primary:'Raymond E. Feist',coauthor:'Janny Wurts',locale:'nl',excluded:'Richard Heufkens'},
 {title:'The Difference Engine',isbn:'9780553294613',primary:'William Gibson',coauthor:'Bruce Sterling',locale:'en',excluded:'Cory Doctorow'},
 {title:'Will Grayson, Will Grayson',isbn:'9780141346113',primary:'John Green',coauthor:'David Levithan',locale:'en',excluded:null},
];
for(const [i,c] of cases.entries()){
 test(c.title+': exact-edition byline, both authors searchable and distinct schema entities',()=>{
  const book={id:'work-local-'+i,workId:'local-'+i,editionId:'local-edition-'+i,source:'supabase',title:c.title,workTitle:c.title,author:c.primary,authorId:'local-author-'+i,isbn13:c.isbn,editionAvailable:true,editionLanguage:c.locale==='nl'?'nld':'eng',strictEditionLanguage:c.locale,score:null,ratingsCount:null,match:null,cover:'orbit',coverUrls:[]};
  const wrongEdition={...book,id:'wrong-edition',workId:'other',isbn13:'9780306406157'};
  assert.equal(bookAuthorByline(book,c.locale),c.primary+(c.locale==='nl'?' en ':' and ')+c.coauthor);
  assert.deepEqual(reviewedCoauthorSearchKeys(c.coauthor).editionIsbns.filter(isbn=>isbn===c.isbn),[c.isbn]);
  assert.deepEqual(rankCatalogSearchResults([wrongEdition,book],c.coauthor),[book]);
  for(const query of [c.title,c.primary])assert.ok(rankCatalogSearchResults([book],query).some(b=>b.id===book.id));
  // ISBN lookup uses a separate exact-edition DB path, not text ranking.
  assert.equal(normalizeCatalogIsbn(c.isbn),c.isbn);
  assert.equal(bookAuthorByline(wrongEdition,c.locale),c.primary);
  assert.deepEqual(reviewedCoauthors({...book,author:'Different author'}),[]);
  const graph=bookPageJsonLd(book,c.locale)['@graph'],people=graph.filter(n=>n['@type']==='Person');
  assert.deepEqual(people.map(n=>n.name),[c.primary,c.coauthor]);
  assert.equal(new Set(people.map(n=>n['@id'])).size,2);
  for(const node of graph.filter(n=>n['@type']==='Book'))assert.deepEqual(node.author,people.map(n=>({'@id':n['@id']})));
  assert.ok(graph.every(n=>!('aggregateRating' in n)&&!('review' in n)));
  assert.equal(graph.filter(n=>n['@type']==='BreadcrumbList').length,1);
  if(c.excluded)assert.ok(!people.some(n=>n.name===c.excluded));
 });
}
