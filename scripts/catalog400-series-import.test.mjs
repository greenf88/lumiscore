import test from 'node:test';
import assert from 'node:assert/strict';
import {PGlite} from '@electric-sql/pglite';
import {renderImport,renderRollback} from './catalog-release-sql.mjs';

const options={indexed:true,reviewedCollections:true};
// Synthetic local SQL-contract fixture, never a proposed or accepted book.
const collection={slug:'reviewed-local-series',name:'Reviewed local series',collection_type:'series',description:'Local transaction fixture; not public catalogue content.',expected_main_series_total:2};
const plan={summary:{target:'hlvujbrmfdlrfxdjwsmb',batch:'local-series-contract'},bindings:[],actions:[
 {relation:'collections',ref:'series',key:{slug:collection.slug},before:null,after:collection},
 {relation:'collection_books',ref:'member',key:{collection_id:'@series',work_id:7},before:null,after:{collection_id:'@series',work_id:7,sequence_number:2,publication_order:null,subgroup:null}},
]};
async function setup(){
 const db=new PGlite();
 await db.exec(`create table authors(id bigint primary key);create table works(id bigint primary key,author_id bigint references authors,native_identity_key text);create table editions(id bigint primary key,isbn_13 text,isbn_10 text,open_library_edition_id text);create table catalog_work_descriptions(work_id bigint);create table catalog_edition_metadata(edition_id bigint);
 create table collections(id bigint generated always as identity primary key,slug text not null unique,name text not null,collection_type text not null,description text,expected_main_series_total int,created_at timestamptz not null default now(),updated_at timestamptz not null default now());
 create table collection_books(collection_id bigint references collections on delete cascade,work_id bigint references works on delete cascade,sequence_number int check(sequence_number>0),publication_order int check(publication_order>0),subgroup text,created_at timestamptz not null default now(),primary key(collection_id,work_id),unique(collection_id,sequence_number));
 insert into authors values(6);insert into works values(7,6,'existing-work'),(8,6,'another-existing-work');
 create table private_progress(work_id bigint references works,state text);insert into private_progress values(7,'read');`);
 return db;
}
const receipt=async(db,p=plan)=>(await db.exec(renderImport(p,options))).find(r=>r.rows?.[0]?.receipt).rows[0].receipt;
const bind=(db,r)=>db.query("select set_config('lumiscore.catalog_release_receipt',$1,false)",[JSON.stringify(r)]);
test('series extension is opt-in, additive, identity-bound and never permits unrelated relations',()=>{
 for(const render of [renderImport,renderRollback]){
  assert.throws(()=>render(plan,{indexed:true}),/scope must be explicit/);
  assert.throws(()=>render({...plan,actions:[{...plan.actions[0],before:{id:5}}]},options),/additive/);
  assert.throws(()=>render({...plan,actions:[{...plan.actions[1],key:{collection_id:5}}]},options),/primary key/);
  assert.throws(()=>render({...plan,actions:[{...plan.actions[1],after:{...plan.actions[1].after,work_id:8}}]},options),/primary key/);
  assert.throws(()=>render({...plan,actions:[{...plan.actions[1],after:{...plan.actions[1].after,sequence_number:0}}]},options),/positive/);
  assert.throws(()=>render({...plan,actions:[{relation:'ratings',key:{work_id:7},before:null,after:{score:10}}]},options),/Non-catalogue/);
 }
});
test('series import preserves null publication order, generated identity, zero replay and committed restore',async()=>{
 const db=await setup();try{
  const first=await receipt(db);assert.equal(first.rows.length,2);
  const id=first.rows[0].after_row.id;assert.ok(id>0);
  assert.equal(first.rows[1].after_row.sequence_number,2);assert.equal(first.rows[1].after_row.publication_order,null);
  assert.equal((await receipt(db)).rows.length,0);
  await bind(db,first);await db.exec(renderRollback(plan,options));await db.exec(renderRollback(plan,options));
  assert.equal((await db.query('select * from collections')).rows.length,0);
  assert.equal((await db.query('select * from collection_books')).rows.length,0);
  assert.deepEqual((await db.query('select * from private_progress')).rows,[{work_id:7,state:'read'}]);
  assert.equal((await db.query('select * from works')).rows.length,2);
  const second=await receipt(db);assert.ok(second.rows[0].after_row.id>id,'Sequence is never reset');
 }finally{await db.close();}
});
test('later membership edits and CASCADE dependencies block the whole series restoration',async()=>{
 const db=await setup();try{
  const first=await receipt(db),id=first.rows[0].after_row.id;await bind(db,first);
  await db.query('update collection_books set subgroup=$1 where collection_id=$2',['later revision',id]);
  await assert.rejects(db.exec(renderRollback(plan,options)),/Later legitimate change/);await db.exec('rollback');
  assert.equal((await db.query('select * from collections')).rows.length,1);
  await db.query('update collection_books set subgroup=null where collection_id=$1',[id]);
  await db.query('insert into collection_books(collection_id,work_id,sequence_number) values($1,8,1)',[id]);
  await assert.rejects(db.exec(renderRollback(plan,options)),/Later dependency/);await db.exec('rollback');
  assert.equal((await db.query('select * from collection_books')).rows.length,2,'Failed restore is atomic');
 }finally{await db.close();}
});

test('a known numbered volume does not invent the final length of an ongoing series',async()=>{
 const db=await setup();try{
  const p={...plan,actions:[{...plan.actions[0],after:{...collection,expected_main_series_total:null}},plan.actions[1]]};
  const first=await receipt(db,p);
  assert.equal(first.rows[0].after_row.expected_main_series_total,null);
  assert.equal(first.rows[1].after_row.sequence_number,2);
  assert.equal((await receipt(db,p)).rows.length,0);
  await bind(db,first);await db.exec(renderRollback(p,options));
  assert.equal((await db.query('select * from collections')).rows.length,0);
  assert.deepEqual((await db.query('select * from private_progress')).rows,[{work_id:7,state:'read'}]);
 }finally{await db.close();}
});
test('existing collection is guarded, never overwritten or removed by a new membership receipt',async()=>{
 const db=await setup();try{
  const c=(await db.query('insert into collections(slug,name,collection_type,description) values($1,$2,$3,$4) returning *',['existing','Existing','series','Keep existing context'])).rows[0];
  const p={...plan,collectionBindings:[c],actions:[{...plan.actions[1],key:{collection_id:c.id,work_id:7},after:{...plan.actions[1].after,collection_id:c.id}}]};
  const first=await receipt(db,p);assert.equal(first.rows.length,1);assert.equal((await receipt(db,p)).rows.length,0);
  await bind(db,first);await db.exec(renderRollback(p,options));
  assert.deepEqual((await db.query('select * from collections')).rows,[c]);
  await db.query('update collections set description=$1 where id=$2',['Later editorial change',c.id]);
  await assert.rejects(receipt(db,p),/Collection preflight drift/);await db.exec('rollback');
  assert.equal((await db.query('select * from collection_books')).rows.length,0);
 }finally{await db.close();}
});

test('existing universe model preserves publication order without a false main-series position',async()=>{
 const db=await setup();try{
  const p={...plan,actions:[{...plan.actions[0],after:{...collection,collection_type:'universe',expected_main_series_total:null}},
   {...plan.actions[1],after:{...plan.actions[1].after,sequence_number:null,publication_order:2}}]};
  const first=await receipt(db,p);
  assert.equal(first.rows[0].after_row.collection_type,'universe');
  assert.equal(first.rows[1].after_row.sequence_number,null);
  assert.equal(first.rows[1].after_row.publication_order,2);
  assert.equal((await receipt(db,p)).rows.length,0);
  await bind(db,first);await db.exec(renderRollback(p,options));
  assert.equal((await db.query('select * from collections')).rows.length,0);
  assert.deepEqual((await db.query('select * from private_progress')).rows,[{work_id:7,state:'read'}]);
 }finally{await db.close();}
});
