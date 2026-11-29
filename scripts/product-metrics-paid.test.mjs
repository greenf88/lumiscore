import test from 'node:test';
import assert from 'node:assert/strict';
import {PGlite} from '@electric-sql/pglite';
import {fixture} from '../test-support/product-metrics/local-fixture.mjs';
import {productionInstaller} from '../test-support/product-metrics/production-package.mjs';
import {paidPatch} from '../test-support/product-metrics/paid/package.mjs';
import production from '../test-support/product-metrics/paid/production-baseline.json' with {type:'json'};
import synthetic from '../test-support/product-metrics/paid/test-baseline.json' with {type:'json'};
import {readFile} from 'node:fs/promises';
import {PAID_ADS,PAID_CAMPAIGN} from '../lib/product-metrics/paid-campaign.ts';
export async function localPaid(target){
 const db=new PGlite();await db.exec(fixture);
 await db.exec('create table auth.users(id uuid primary key,raw_user_meta_data jsonb default \'{}\',email_confirmed_at timestamptz);');
 const baseline=target==='production'?production:synthetic;
 if(target==='production'){
  await db.exec("drop schema discovery_test_private cascade;set lumiscore.metrics.release_target='qvplwejffhjvxaypmjut'");await db.exec(await productionInstaller());
 }else await db.exec(await readFile(new URL('../test-support/product-metrics/install.sql',import.meta.url),'utf8'));
 for(const r of baseline){const args=r.arguments.split(',').map(a=>a.trim().replace(/^\S+ /,'')).join(', ');await db.exec(r.definition);await db.exec(`revoke all on function ${r.nspname}.${r.proname}(${args}) from public,anon,authenticated,service_role;`);
  for(const role of ['anon','authenticated'])if(r.acl.includes(role+'=X/'))await db.exec(`grant execute on function ${r.nspname}.${r.proname}(${args}) to ${role};`);
 }
 await db.exec(`set lumiscore.metrics.release_target='${target==='production'?'qvplwejffhjvxaypmjut':'hlvujbrmfdlrfxdjwsmb'}'`);
 return db;
}
for(const target of ['production','test'])test(`paid ${target}: Auth truth, consent, five ads, bounded linkage, transitions, dedup, cleanup, committed restore`,async()=>{
 const db=await localPaid(target),schema=target==='production'?'product_metrics':'product_metrics_test',suffix=target==='production'?'':'_test';
 try{
  await db.exec(paidPatch(target));
  await assert.rejects(()=>db.exec(paidPatch(target)),/FUNCTION_OR_ACL_DRIFT/);
  await db.exec('rollback');
  const c={locale:'nl',surface:'taste_test',source:'meta',medium:'paid_social',campaign:PAID_CAMPAIGN,traffic:target==='production'?'production':'synthetic',ad_id:PAID_ADS[0].id};
  const token=(await db.query(`select public.product_analysis_consent${suffix}_v3('accept') g`)).rows[0].g.token;
  const setHeaders=extra=>db.query("select set_config('request.headers',$1,false)",[JSON.stringify({'x-lumiscore-analysis-grant':token,'x-lumiscore-product-context':JSON.stringify(c),...extra})]);
  await setHeaders({});
  const emit=(event,properties=c,id=crypto.randomUUID())=>db.query(`select public.record_product_event${suffix}_v1($1,$2,$3) r`,[id,event,properties]).then(r=>r.rows[0].r);
  for(const ad of PAID_ADS)assert.equal((await db.query(`select ${schema}.valid_context($1) v`,[{...c,ad_id:ad.id}])).rows[0].v,true);
  assert.equal(await emit('paid_arrival'),'counted');assert.equal(await emit('paid_arrival'),'duplicate');
  assert.equal(await emit('guest_round_started'),'counted');assert.equal(await emit('guest_round_started',{...c,locale:'en'}),'duplicate');
  assert.equal(await emit('guest_round_completed',{...c,surface:'taste_result'}),'counted');
  assert.equal(await emit('guest_round_completed'),'duplicate');
  await assert.rejects(()=>emit('account_created'),/browser event required/);
  assert.equal((await db.query(`select ${schema}.record_event($1,'account_created',$2) r`,[crypto.randomUUID(),c])).rows[0].r,'invalid_payload');
  const actor=crypto.randomUUID(),round=crypto.randomUUID();
  await db.query("select set_config('request.jwt.claim.sub',$1,false),set_config('request.jwt.claims',$2,false)",[actor,JSON.stringify({sub:actor,session_id:crypto.randomUUID()})]);
  await db.query('insert into public.taste_rating_rounds(id,user_id,goal) values($1,$2,10)',[round,actor]);
  await db.query('update public.taste_rating_rounds set completed_at=now() where id=$1',[round]);
  await db.query('update public.taste_rating_rounds set completed_at=now() where id=$1',[round]);
  const meta={display_name:'Synthetic reader',lumiscore_measurement_v1:{grant:token,context:{...c,surface:'login'}}};
  const account=crypto.randomUUID();
  await db.query('insert into auth.users(id,raw_user_meta_data) values($1,$2)',[account,meta]);
  assert.deepEqual((await db.query('select raw_user_meta_data from auth.users where id=$1',[account])).rows[0].raw_user_meta_data,{display_name:'Synthetic reader'});
  assert.equal((await db.query(`select count(*)::int n from ${schema}.pending_signups`)).rows[0].n,1);
  await assert.rejects(()=>db.exec(paidPatch(target,true)),/PENDING_ATTRIBUTION_NOT_EMPTY/);
  await db.exec('rollback');
  await assert.rejects(()=>db.query('insert into auth.users(id,raw_user_meta_data) values($1,$2)',[account,meta]),/duplicate key/);
  await db.query('update auth.users set email_confirmed_at=now() where id=$1',[account]);
  await db.query('update auth.users set email_confirmed_at=now(),raw_user_meta_data=$2 where id=$1',[account,meta]);
  assert.equal((await db.query(`select count(*)::int n from ${schema}.pending_signups`)).rows[0].n,0);
  // Existing login/confirmation, retries and failed Auth transaction do not create accounts.
  await db.query('insert into auth.users(id) values($1)',[crypto.randomUUID()]);
  await db.exec('begin');await db.query('insert into auth.users(id,raw_user_meta_data) values($1,$2)',[crypto.randomUUID(),meta]);await db.exec('rollback');
  const counts=Object.fromEntries((await db.query(`select event,sum(n)::int n from ${schema}.daily_counters group by event`)).rows.map(r=>[r.event,r.n]));
  assert.equal(counts.account_created,1);assert.equal(counts.account_email_confirmed,1);assert.equal(counts.taste_round_started,1);assert.equal(counts.taste_round_completed,1);
  // Privacy headers and revocation win, including confirmation on a different request.
  await setHeaders({'dnt':'1'});await db.query('insert into auth.users(id,raw_user_meta_data) values($1,$2)',[crypto.randomUUID(),meta]);
  assert.equal(await emit('paid_arrival'),'consent_denied');
  await setHeaders({'sec-gpc':'1'});assert.equal(await emit('guest_round_started'),'consent_denied');await setHeaders({});
  const pending=crypto.randomUUID();await db.query('insert into auth.users(id,raw_user_meta_data) values($1,$2)',[pending,meta]);
  await db.query(`select public.product_analysis_consent${suffix}_v3('revoke',$1)`,[token]);
  assert.equal((await db.query(`select count(*)::int n from ${schema}.pending_signups`)).rows[0].n,0);
  await db.query('update auth.users set email_confirmed_at=now() where id=$1',[pending]);
  assert.equal(await emit('guest_round_completed'),'consent_denied');
  assert.equal((await db.query(`select sum(n)::int n from ${schema}.daily_counters where event='account_email_confirmed'`)).rows[0].n,1);
  const all=(await db.query(`select event,dimensions from ${schema}.daily_counters`)).rows;
  assert.doesNotMatch(JSON.stringify(all),/display_name|Synthetic reader|grant|user_id|email_address|http/);
  // Malformed metadata and metrics failure cannot break registration.
  for(const value of [{grant:'bad',context:c},{grant:token,context:{...c,ad_id:'unknown'}},'bad'])await db.query('insert into auth.users(id,raw_user_meta_data) values($1,$2)',[crypto.randomUUID(),{lumiscore_measurement_v1:value}]);
  const protectedGrants=(await db.query(`select has_table_privilege('anon','${schema}.pending_signups','select') a,has_table_privilege('authenticated','${schema}.pending_signups','select') u,has_table_privilege('service_role','${schema}.pending_signups','select') s,has_function_privilege('anon','${schema}.observe_signup()','execute') f`)).rows[0];
  assert.deepEqual(protectedGrants,{a:false,u:false,s:false,f:false});
  await db.query(`insert into ${schema}.pending_signups values($1,$2,$3,now()-interval '1 minute')`,[crypto.randomUUID(),token,c]);
  const clean=(await db.query(`select ${schema}.cleanup() r`)).rows[0].r;assert.equal(clean.status,'ok');assert.equal(clean.deleted.pending_signups,1);
  const before=(await db.query(`select sum(n)::int n from ${schema}.daily_counters`)).rows[0].n;
  await db.exec(paidPatch(target,true));assert.equal((await db.query(`select sum(n)::int n from ${schema}.daily_counters`)).rows[0].n,before);
  assert.equal((await db.query(`select to_regclass('${schema}.pending_signups') r`)).rows[0].r,null);
 }finally{await db.close();}
});
