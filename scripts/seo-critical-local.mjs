// Real Vinext router/SSR/metadata and UI; synthetic loader substitutes in this
// loopback-only dev process. No DB, credentials, Auth writes or external fetches.
import { createServer } from 'vite';
import vinext from 'vinext';
import tailwindcss from '@tailwindcss/postcss';
import { fileURLToPath } from 'node:url';
import {readFile} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
const root = fileURLToPath(new URL('../', import.meta.url));
// An isolated header fixture, not a real session or hosted Auth connection.
const headerFixture = process.argv.includes('--header-authenticated');
const portOption=process.argv.find(arg=>arg.startsWith('--port='))?.slice(7);
if(portOption && (!/^\d{4,5}$/.test(portOption)||Number(portOption)<1024||Number(portOption)>65535))throw Error('Invalid loopback review port');
const port = portOption ? Number(portOption) : headerFixture ? 3121 : 3120;
for (const key of Object.keys(process.env)) if (/SUPABASE|GOOGLE_BOOKS|DATABASE/.test(key)) delete process.env[key];
const bookSource = `export const books = Array.from({length:80},(_,i)=>({id:'synthetic-'+i,source:'supabase',workId:String(i+1),editionId:String(i+1),title:'Synthetic book '+(i+1),author:'Synthetic author',firstPublishYear:2000,score:null,ratingsCount:null,match:null,cover:'orbit',openLibraryWorkId:'OL'+(i+1)+'W'}));`;
const modules = {
  'lib/supabase/author-discovery.ts': `export async function loadAuthorBookLinks(book,locale){if(book.workId==='4')throw Error('Synthetic optional author outage');if(book.editionAvailable===false)return [];if(book.workId==='5')await new Promise(r=>setTimeout(r,2000));return ['11','12','13'].map(workId=>({workId,title:'Synthetic author book '+workId,author:'Synthetic author'}))}`,
  'lib/supabase/auth.ts': `export async function loadHeaderAuthState(){const {headers}=await import('next/headers');const cookie=(await headers()).get('cookie')??'';const match=cookie.match(/(?:^|; )synthetic-seo-reader=(Alpha|Beta)(?:;|$)/);if(match)return {authenticated:true,displayName:'Synthetic Reader '+match[1],avatarLetter:match[1][0]};return {authenticated:${headerFixture}}};export async function getVerifiedServerUser(){return {client:null,user:null}}`,
  'lib/supabase/books.ts': bookSource + `export async function loadCatalogBook(id,locale='en'){const b=books.find(b=>b.workId===id);return b&&id==='5'?{...b,storedDescription:{text:locale==='nl'?'Een gecontroleerde Nederlandse samenvatting staat direct in de oorspronkelijke hoofdinhoud.':'A reviewed English summary is present immediately in the original main content.',language:locale,source:'official_catalog',sourceKey:'https://example.invalid/reviewed-book-5',sourceUrl:'https://example.invalid/reviewed-book-5',sourceName:'Synthetic reviewed catalogue',verifiedAt:'2026-11-04'}}:b??null};export async function loadHighestRatedCatalog(limit){return {books:books.slice(0,limit),total:80}};export async function loadCatalogBooksByIds(ids){return books.filter(b=>ids.includes(b.workId))};export const loadCatalogBooksByIdsWithStoredCovers=loadCatalogBooksByIds;`,
  'lib/supabase/editorial-catalog.ts': bookSource + `export function unavailableEditorialPage(s){return {books:[],total:0,page:1,pageSize:s.pageSize,pageCount:1,sort:s.sort,facets:{},selectionCount:0,available:false,categories:[],selectedAuthor:null,discoveryAvailable:true}};export async function loadEditorialCatalog(s){const page=Math.min(s.page,Math.ceil(80/s.pageSize));return {...unavailableEditorialPage(s),books:books.slice((page-1)*s.pageSize,page*s.pageSize),total:80,page,pageCount:Math.ceil(80/s.pageSize),available:true}}`,
  'lib/supabase/categories.ts': `export async function loadPublicCategories(){return [{id:'fiction',en:'Fiction',nl:'Fictie'}]}`,
  'lib/supabase/ratings.ts': `export async function loadBookRatingState(){return {authenticated:false,userEmail:null,userRating:null,lumiscore:null,ratingCount:null}}`,
  'lib/supabase/book-status.ts': `export async function loadUserBookStatuses(){return {authenticated:false,statuses:new Map()}};export async function loadMyBooksPageData(){return {authenticated:false,available:true,items:[]}}`,
  'lib/supabase/taste-test.ts': `export async function loadBookDetailPersonalization(){return {authenticated:false,hasEvidence:false,candidate:null,match:null}};export async function loadHomepagePersonalization(){return {authenticated:false,hasEvidence:false,recommendations:[],ratingCount:0,tasteTestAnsweredCount:0}}`,
  'lib/books/public-description.ts': `export function getStoredPublicBookDescription(book,locale){return book.storedDescription?.language===locale?book.storedDescription:null};export const getInitialPublicBookDescription=getStoredPublicBookDescription;export async function loadPublicBookDescriptionState(book,locale){const description=book.workId==='2'?null:{text:locale==='nl'?'Dit is een synthetische Nederlandse beschrijving. Een reiziger ontdekt een onbekende wereld.':'This is a synthetic English description. A traveller discovers an unknown world.',source:'open_library',sourceKey:book.openLibraryWorkId,verifiedAt:'2026-10-07',language:locale};return {state:description?'resolved':'confirmed_missing',description}}`,
  'lib/supabase/collections.ts': bookSource + `const collection={id:'1',slug:'synthetic-series',name:'Synthetic series',collectionType:'series',description:'Synthetic English series description.',expectedMainSeriesTotal:2};export async function loadCollectionsDirectory(){return {collections:[],total:0}};export async function loadCollectionPageData(slug,locale='en'){if(slug==='synthetic-nl-only'||slug==='synthetic-empty'){const members=(slug==='synthetic-nl-only'?[books[1]]:[books[3]]).map((book,i)=>({book,workId:book.workId,sequenceNumber:i+1,publicationOrder:i+1,subgroup:null}));return {collection:{...collection,slug},books:slug==='synthetic-nl-only'&&locale==='nl'?members:[],progressBooks:members,authenticated:false,statuses:{},ratedWorkIds:[],userRatings:{},progress:{read:0,cataloguedTotal:1,total:1,percentage:0},highlightedUnreadWorkId:null}};if(slug==='synthetic-data-error')throw Error('Synthetic collection backend failure');return slug!==collection.slug?null:{collection,books:books.slice(0,2).map((book,i)=>({book,workId:book.workId,sequenceNumber:i+1,publicationOrder:i+1,subgroup:null})),authenticated:false,statuses:{},ratedWorkIds:[],userRatings:{},progress:{read:0,cataloguedTotal:2,total:2,percentage:0},highlightedUnreadWorkId:null}};export async function loadBookCollectionContext(){return null};export async function loadVerifiedBookCollectionReturnTarget(id,slug){return slug===collection.slug?{slug,name:collection.name}:null};export async function loadHomepageSeriesContinuations(){return []}`,
  'lib/supabase/client.ts': `const rows={works:[1,2,3,4,5].map(id=>({id,title:'Synthetic book '+id})),editions:[[1,1,'eng'],[2,1,'nld'],[3,2,'nld'],[4,3,'eng'],[5,3,'nld'],[6,4,'mul'],[7,5,'eng'],[8,5,'nld']].map(([id,work_id,language])=>({id,work_id,language,title:'Synthetic book '+work_id,isbn_13:null,open_library_edition_id:null})),collections:[{id:1,slug:'synthetic-series'},{id:2,slug:'synthetic-nl-only'},{id:3,slug:'synthetic-empty'}],collection_books:[{collection_id:1,work_id:1},{collection_id:1,work_id:2},{collection_id:2,work_id:2},{collection_id:3,work_id:4}]};export const supabase={from(table){let id,ids,startAt=0;const selected=()=>rows[table]?.filter(r=>!ids||ids.includes(String(table==='editions'?r.work_id:r.id)));return {in(k,v){ids=v.map(String);return this},then(ok,fail){return Promise.resolve({data:startAt?[]:selected(),error:null}).then(ok,fail)},select(){return this},order(){return this},gt(){return this},eq(k,v){if(k==='id')id=String(v);return this},abortSignal(){return this},limit(n,options){return options?.referencedTable?this:Promise.resolve({data:rows[table],error:null})},range(start){startAt=start;return this},async maybeSingle(){if(id==='6')return {data:null,error:{message:'Synthetic Work/edition outage'}};const work=rows.works.find(w=>String(w.id)===id);return {data:work?{...work,editions:rows.editions.filter(e=>String(e.work_id)===id)}:null,error:null}}}}}`,
};
// Explicit loopback-only fault/performance comparison. Neither the source
// replacement nor this probe is part of a deployment or production build.
if(process.argv.includes('--slow-cover')){
 modules['lib/supabase/books.ts']=modules['lib/supabase/books.ts'].replace('const b=books.find(b=>b.workId===id);',"const found=books.find(b=>b.workId===id);const b=found?{...found,strictEditionLanguage:locale,editionAvailable:true,...(id==='3'?{coverUrls:['https://example.invalid/stored-cover.jpg']}:{}),editionCoverUrls:new Promise(r=>setTimeout(()=>r(['https://example.invalid/reviewed-cover.jpg']),2000))}:null;");
}
modules['lib/supabase/books.ts']=modules['lib/supabase/books.ts'].replace('return b&&id', "const locales=id==='2'?['nl']:id==='4'?[]:['en','nl'];const selected=b?{...b,workTitle:b.title,editionId:id+'-'+locale,editionLanguage:locale==='nl'?'nld':'eng',strictEditionLanguage:locale,detailLocales:locales,editionAvailable:locales.includes(locale)}:null;return selected&&id").replace('...b,storedDescription','...selected,storedDescription').replace(':b??null}', ':selected}');
modules['lib/supabase/books.ts']+=`;export async function loadCatalogBooksBySourceIds(ids){return books.filter(b=>ids.includes(b.openLibraryWorkId))}`;
if(process.argv.includes('--slow-description')){
 const original=modules['lib/books/public-description.ts'];
 modules['lib/books/public-description.ts']=original.replace('const description=',"await new Promise(r=>setTimeout(r,2000));if(book.workId==='4')return {state:'temporary_failure',description:null};const description=")+`;export async function loadPublicBookDescription(...args){return (await loadPublicBookDescriptionState(...args)).description}`;
 if(process.argv.includes('--baseline'))for(const file of ['app/book/[workId]/page.tsx','app/components/LumiScoreBookDetail.tsx','app/components/LumiScoreBookDescription.tsx']){
  modules[file]=execFileSync('git',['-c','safe.directory='+root.replace(/\/$/,''),'show','571108e181e2db406aac2886b3ee1eb08ac7f37d:'+file],{cwd:root,encoding:'utf8',windowsHide:true});
 }
 const probe=`(()=>{const m={firstMain:null,firstMainVisibleFrame:null,lcp:null,cls:0};let scheduled=false;const publish=()=>{const n=performance.getEntriesByType('navigation')[0];m.ttfb=n?.responseStart;m.responseEnd=n?.responseEnd;document.documentElement.setAttribute('data-local-performance',JSON.stringify(m));};new MutationObserver(()=>{const h=document.querySelector('main h1');if(m.firstMain===null&&h)m.firstMain=performance.now();if(h&&!scheduled&&m.firstMainVisibleFrame===null){scheduled=true;requestAnimationFrame(()=>requestAnimationFrame(()=>{scheduled=false;const r=h.getBoundingClientRect(),s=getComputedStyle(h);if(r.width>0&&r.height>0&&s.display!=='none'&&s.visibility!=='hidden')m.firstMainVisibleFrame=performance.now();publish();}));}publish();}).observe(document.documentElement,{childList:true,subtree:true});for(const type of ['largest-contentful-paint','layout-shift'])try{new PerformanceObserver(list=>{for(const e of list.getEntries()){if(type==='largest-contentful-paint')m.lcp=e.startTime;else if(!e.hadRecentInput)m.cls+=e.value;}publish();}).observe({type,buffered:true});}catch{}addEventListener('load',publish);})();`;
 modules['app/layout.tsx']=(await readFile(root+'app/layout.tsx','utf8')).replace('<head>',`<head><script dangerouslySetInnerHTML={{__html:${JSON.stringify(probe)}}}/>`);
}
// Exercise the REAL book loader against transport-shaped failures, not a mock
// that replaces a failed read with a missing Work. Loopback only, no credentials.
if(process.argv.includes('--real-book-read-faults')){
 delete modules['lib/supabase/books.ts'];
 modules['lib/supabase/client.ts']=`export const supabase={from(table){let id='',ids=[];const q={select(){return q},eq(k,v){if(k==='id')id=String(v);return q},in(k,v){ids=v;return q},order(){return q},abortSignal(){return q},async maybeSingle(){if(id==='6')return {data:null,error:{message:'Synthetic Work DB outage'}};if(id==='7')return {data:null,error:null};if(id==='10')throw Error('Synthetic transport outage');return {data:{id:Number(id),title:'Synthetic verified '+id,author_id:1,authors:{id:1,name:'Synthetic author'},open_library_id:null,first_publish_year:2000},error:null}},async range(){if(table==='editions'&&ids.includes('8'))return {data:null,error:{message:'Synthetic edition DB outage'}};if(table==='editions')return {data:ids.flatMap(w=>['eng','nld'].map((language,i)=>({id:Number(w)*2+i,work_id:Number(w),title:'Synthetic verified '+w,language,isbn_13:null,open_library_edition_id:null,publisher:null}))),error:null};return {data:[],error:null}},limit(){return q},then(ok,fail){return Promise.resolve({data:null,error:{message:'Synthetic optional storage outage'}}).then(ok,fail)}};return q}}`;
}
if (process.argv.includes('--dutch-series-review')) {
  const reviewed = JSON.parse(await readFile(root + 'lib/collections/reviewed-dutch-series-descriptions.json', 'utf8'));
  const collections = reviewed.map((entry, index) => ({
    id: String(100 + index), slug: entry.slug, name: entry.name, collectionType: entry.collectionType,
    description: entry.original, expectedMainSeriesTotal: null,
  }));
  const collectionLoader = modules['lib/supabase/collections.ts'];
  const entryPoint = "loadCollectionPageData(slug,locale='en'){";
  if (!collectionLoader.includes(entryPoint)) throw Error('Dutch-series SSR fixture adapter changed');
  modules['lib/supabase/collections.ts'] = collectionLoader.replace(entryPoint, entryPoint + `
    const reviewed = ${JSON.stringify(collections)}.find(entry => entry.slug === slug);
    if (reviewed) {
      const book = { ...books[1], strictEditionLanguage: 'nl', editionAvailable: true, editionLanguage: 'nld' };
      const members = [{ book, workId: book.workId, sequenceNumber: reviewed.collectionType === 'series' ? 1 : null, publicationOrder: null, subgroup: null }];
      return { collection: reviewed, books: locale === 'nl' ? members : [], progressBooks: members,
        authenticated: false, statuses: {}, ratedWorkIds: [], userRatings: {},
        progress: { read: 0, cataloguedTotal: 1, total: 1, percentage: 0 }, highlightedUnreadWorkId: null };
    }`);
  modules['lib/supabase/client.ts'] += `
    for (const { id, slug } of ${JSON.stringify(collections)}) {
      rows.collections.push({ id: Number(id), slug });
      rows.collection_books.push({ collection_id: Number(id), work_id: 2 });
    }`;
}
const server = await createServer({ root, configFile:false, envFile:false, cacheDir:root+'outputs/node_modules/.vite-seo-critical-'+port,
  css:{postcss:{plugins:[tailwindcss()]}}, resolve:{alias:{'@':root}},
  // Fault sensitivity only: the exact pre-PR69 empty config, never a production option.
  plugins:[{name:'loopback-synthetic-seo-loaders',enforce:'pre',load(id){const relative=id.replaceAll('\\','/').replace(root.replaceAll('\\','/'),'').split('?')[0];return modules[relative]??null}},vinext(process.argv.includes('--metadata-before-repair')?{nextConfig:{}}:undefined)],
  server:{host:'127.0.0.1',port,strictPort:true,watch:{ignored:['**/outputs/**']}},
});
await server.listen();
console.log(`SYNTHETIC SEO SSR PREVIEW http://127.0.0.1:${port}/en and /nl — no database${headerFixture ? ', authenticated header fixture only' : ''}`);
