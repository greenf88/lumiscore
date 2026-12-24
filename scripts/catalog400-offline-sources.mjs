// Reuse already downloaded official dumps; no network, DB or application writes.
// Outputs are research only. A source match never approves a catalogue import.
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { createGunzip } from 'node:zlib';
import { Transform } from 'node:stream';
import { createInterface } from 'node:readline';
import { WORK_DUMP } from './catalog-batch-dump.mjs';
const root = 'outputs/catalog-400-20261130/';
const cache = 'C:/Users/rickg/Documents/Codex/2026-09-18/ga-x20/work/lumiscore-nl-expansion-scale-20261102/.research-cache/nl-scale-20261102/';
const dump = 'C:/Users/rickg/Documents/Codex/2026-09-18/ga-x20/work/lumiscore-catalog-integrity-20261030/.research-cache/ol_dump_works_2026-09-30.txt.gz';
const read = file => JSON.parse(fs.readFileSync(file, 'utf8'));
const catalog = read(root + 'production-public-catalog.json');
const existing = new Set(catalog.works.map(w => '/works/' + w.open_library_id));
const ratings = read(cache + 'rating-signals.json');
const en = Object.entries(ratings.works).filter(([k]) => !existing.has(k)).sort((a,b) => b[1].count - a[1].count).slice(0,900).map(([key,signal]) => ({key,signal}));
const nl = read(cache + 'editions-reserve-extract.json').entries.filter(e => !existing.has(e.workKey));
const wanted = new Set([...en.map(e => e.key), ...nl.map(e => e.workKey)]);
if (wanted.size > 5000 || fs.statSync(dump).size !== WORK_DUMP.bytes) throw Error('Unreviewed source volume');
fs.writeFileSync(root + 'source-selection.json', JSON.stringify({at:new Date().toISOString(),status:'research_not_approved',en,nl},null,2));
let bytes=0, lines=0, last=0;const hash=createHash('sha1');const rows=[];
const progress=complete=>{fs.writeFileSync(root+'offline-work-progress.json',JSON.stringify({at:new Date().toISOString(),complete,bytes,lines,wanted:wanted.size,matched:rows.length})); console.log(JSON.stringify({complete,bytes,lines,matched:rows.length}));};
const source=fs.createReadStream(dump);
const tap=new Transform({transform(chunk,encoding,done){bytes+=chunk.length;hash.update(chunk);done(null,chunk);}});
const unzip=source.pipe(tap).pipe(createGunzip());
const input=createInterface({input:unzip,crlfDelay:Infinity});
for await(const line of input){
  lines++;const a=line.indexOf('\t'),b=line.indexOf('\t',a+1);const key=line.slice(a+1,b);
  if(wanted.has(key)){
    const cells=line.split('\t'),record=JSON.parse(cells[4]);
    if(record.key!==key)throw Error('Source identity mismatch');
    rows.push({key,record,revision:Number(cells[2]),modified:cells[3],recordSha256:createHash('sha256').update(cells[4]).digest('hex')});
  }
  if(Date.now()-last>30_000){last=Date.now();progress(false);fs.writeFileSync(root+'offline-works-checkpoint.json',JSON.stringify(rows));}
}
const sha1=hash.digest('hex');if(bytes!==WORK_DUMP.bytes||sha1!==WORK_DUMP.sha1)throw Error('Pinned dump checksum mismatch');
fs.writeFileSync(root+'offline-work-sources.json',JSON.stringify({source:{...WORK_DUMP,sha1},checkedAt:new Date().toISOString(),status:'source_only_not_identity_or_content_approval',rows},null,2));
progress(true);
