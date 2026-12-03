// Offline EN edition candidates from the already downloaded official dump.
// This does not approve source correctness, covers, summaries or an import.
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { createGunzip } from 'node:zlib';
import { Transform } from 'node:stream';
import { createInterface } from 'node:readline';
import { EDITION_DUMP, minimalEdition } from './catalog-batch-dump.mjs';
import { validIsbn } from './catalog-selection-core.mjs';
import { singleEditionLanguage, sourceEditionRejection } from '../lib/catalog/import-integrity.ts';
const root='outputs/catalog-400-20261130/';
const dump='C:/Users/rickg/Documents/Codex/2026-09-18/ga-x20/work/lumiscore-catalog-integrity-20261030/.research-cache/ol_dump_editions_2026-09-30.txt.gz';
const selection=JSON.parse(fs.readFileSync(root+'source-selection.json','utf8'));
const wanted=new Set(selection.en.map(x=>x.key));
if(wanted.size!==900||fs.statSync(dump).size!==EDITION_DUMP.bytes)throw Error('Unexpected offline selection/dump');
const allowed=new Set(['paperback','hardcover','hardback','softcover','mass market paperback','trade paperback','library binding','paperbound']);
const found=new Map();let bytes=0,lines=0,last=0;const hash=createHash('sha1');
const progress=complete=>{const p={at:new Date().toISOString(),complete,bytes,lines,wanted:wanted.size,matched:found.size};fs.writeFileSync(root+'offline-en-edition-progress.json',JSON.stringify(p));console.log(JSON.stringify(p));};
const input=createInterface({input:fs.createReadStream(dump).pipe(new Transform({transform(chunk,encoding,done){bytes+=chunk.length;hash.update(chunk);done(null,chunk);}})).pipe(createGunzip()),crlfDelay:Infinity});
for await(const line of input){
 lines++;
 if(line.includes('"/languages/eng"')||line.includes('"/languages/en"')){
  // Reject most rows by their parent string before JSON parsing.
  const parents=[...line.matchAll(/"key"\s*:\s*"(\/works\/OL\d+W)"/g)].map(m=>m[1]);
  const parent=parents.find(p=>wanted.has(p));
  if(parent){
   const cells=line.split('\t'),e=JSON.parse(cells[4]);
   const language=singleEditionLanguage((e.languages??[]).map(l=>l.key.split('/').at(-1)));
   const format=String(e.physical_format??'').toLowerCase().replaceAll('-',' ').trim();
   if(['en','eng'].includes(language)&&allowed.has(format)&&!sourceEditionRejection(e,parent)&&
    [...(e.isbn_13??[]),...(e.isbn_10??[])].some(validIsbn)&&(e.covers??[]).some(id=>Number.isSafeInteger(id)&&id>0)&&
    !/\b(?:abridged|adaptation|study guide|workbook|audiobook)\b/i.test(e.title+' '+(e.edition_name??''))){
    const rows=found.get(parent)??[];
    rows.push({record:{...minimalEdition(e),publish_date:e.publish_date??null,edition_name:e.edition_name??null},revision:Number(cells[2]),modified:cells[3],recordSha256:createHash('sha256').update(cells[4]).digest('hex')});
    rows.sort((a,b)=>(b.record.isbn_13.some(validIsbn)?1:0)-(a.record.isbn_13.some(validIsbn)?1:0)||b.record.covers.length-a.record.covers.length||a.record.key.localeCompare(b.record.key));
    found.set(parent,rows.slice(0,4));
   }
  }
 }
 if(Date.now()-last>30_000){last=Date.now();progress(false);fs.writeFileSync(root+'offline-en-editions-checkpoint.json',JSON.stringify(Object.fromEntries(found)));}
}
const sha1=hash.digest('hex');if(bytes!==EDITION_DUMP.bytes||sha1!==EDITION_DUMP.sha1)throw Error('Pinned edition checksum mismatch');
fs.writeFileSync(root+'offline-en-edition-sources.json',JSON.stringify({source:{...EDITION_DUMP,sha1},checkedAt:new Date().toISOString(),status:'candidates_only_not_approved',works:Object.fromEntries(found)},null,2));
progress(true);
