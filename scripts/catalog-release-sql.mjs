// Reviewed, receipt-bound public catalogue import; renderer has no DB client.
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
const baseRelations=['authors','works','editions','catalog_work_descriptions','catalog_edition_metadata'];
const allowed=[...baseRelations,'work_catalog_categories','catalog_work_title_aliases'];
const seriesRelations=['collections','collection_books'];
const hasSeries=plan=>plan.actions.some(a=>seriesRelations.includes(a.relation));
function validateSeriesScope(plan,reviewedCollections){
 if(!hasSeries(plan))return;
 if(!reviewedCollections)throw Error('Reviewed collection scope must be explicit');
 for(const a of plan.actions.filter(a=>seriesRelations.includes(a.relation))){
  if(a.before!==null)throw Error('Collection scope is additive only');
  if(a.relation==='collections'&&(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(a.key?.slug??'')||a.after.slug!==a.key.slug||!['series','universe'].includes(a.after.collection_type)||!a.after.name?.trim()||!a.after.description?.trim()))throw Error('Reviewed collection identity required');
  if(a.relation==='collection_books'&&(Object.keys(a.key??{}).length!==2||['collection_id','work_id'].some(k=>a.key[k]==null||a.after[k]!==a.key[k])))throw Error('Complete series membership primary key required');
  for(const k of ['sequence_number','publication_order'])if(a.relation==='collection_books'&&a.after[k]!=null&&(!Number.isSafeInteger(a.after[k])||a.after[k]<1))throw Error('Reviewed positive series position required');
 }
}
const hasChildren=plan=>plan.actions.some(a=>['work_catalog_categories','catalog_work_title_aliases'].includes(a.relation));
const sqlRelations=plan=>[...(hasChildren(plan)?allowed:baseRelations),...(hasSeries(plan)?seriesRelations:[])].map(name=>"'"+name+"'").join(',');
const identityKeys={authors:['id','open_library_id'],works:['id','native_identity_key','open_library_id'],editions:['id','open_library_edition_id','isbn_13','isbn_10'],catalog_work_descriptions:['work_id','language'],catalog_edition_metadata:['edition_id'],work_catalog_categories:['work_id','category_id'],catalog_work_title_aliases:['work_id','title'],collections:['id','slug'],collection_books:['collection_id','work_id']};
const locks=plan=>[...baseRelations,...['work_catalog_categories','catalog_work_title_aliases'].filter(relation=>plan.actions.some(a=>a.relation===relation)),...(hasSeries(plan)?seriesRelations:[])].map(relation=>'public.'+relation).join(',');
const quote=x=>"'"+JSON.stringify(x).replaceAll("'","''")+"'::jsonb";
export function renderImport(plan,{dryRun=false,canary=false,indexed=false,reviewedCollections=false}={}){
 validateSeriesScope(plan,reviewedCollections);
 if(plan.actions.some(a=>![...allowed,...(reviewedCollections?seriesRelations:[])].includes(a.relation)))throw Error('Non-catalogue relation');
 for(const a of plan.actions.filter(a=>['work_catalog_categories','catalog_work_title_aliases'].includes(a.relation)))if(Object.keys(a.key??{}).length!==2||identityKeys[a.relation].some(key=>a.key[key]==null))throw Error('Complete child primary key required');
 if(indexed)for(const a of plan.actions){const entries=Object.entries(a.key??{});if(!entries.length||entries.length>2||entries.some(([k,v])=>!identityKeys[a.relation].includes(k)||v==null||v===''))throw Error('Bound non-null catalogue identity key required');}
 const payload={batch:plan.summary.batch,project:plan.summary.target,actions:plan.actions,bindings:plan.bindings,authorCorpora:plan.authorCorpora??[],...(hasSeries(plan)?{collectionBindings:plan.collectionBindings??[]}: {})};
 return `-- REVIEW ONLY. Exact target ${payload.project}. ${canary?'Isolated disposable test canary.':'Separate production approval required.'}
-- No accounts, ratings, progress, ${hasSeries(plan)?'existing-collection':'collections'}, ${hasChildren(plan)?'taxonomy-definition':'taxonomy'} or taste-inventory DML.
-- ${dryRun?'Dry-run: catalogue rows ROLLBACK; generated sequence values are NOT reset.':'COMMIT: securely retain FIRST non-empty full receipt, never substitute a replay receipt.'}
begin;set local lock_timeout='3s';set local statement_timeout='30s';
lock table ${locks(plan)} in share row exclusive mode;
create temporary table catalog_release_receipt(seq integer,relation text,key jsonb,before_row jsonb,after_row jsonb) on commit drop;
do $release$ declare payload jsonb:=${quote(payload)};a jsonb;b jsonb;actual jsonb;oldrow jsonb;nextrow jsonb;k jsonb;kv record;ids jsonb:='{}';cols text;vals text;${indexed?'predicate text;':''}v_id bigint;i integer:=0;n integer;begin
${hasSeries(plan)?` for b in select value from jsonb_array_elements(payload->'collectionBindings') loop
  select to_jsonb(c) into actual from public.collections c where id=(b->>'id')::bigint;
  select to_jsonb(jsonb_populate_record(null::public.collections,b)) into oldrow;
  if actual is distinct from oldrow then raise exception 'Collection preflight drift';end if;
 end loop;
`:''} for b in select value from jsonb_array_elements(payload->'bindings') loop
  select to_jsonb(w) into actual from public.works w where id=(b->'work'->>'id')::bigint;
  if actual is distinct from b->'work' and not exists(select 1 from jsonb_array_elements(payload->'actions') p where p->>'relation'='works' and p->'key'=jsonb_build_object('id',(b->'work'->>'id')::bigint) and actual=p->'after') then raise exception 'Work preflight drift';end if;
  select to_jsonb(t) into actual from public.authors t where id=(b->'author'->>'id')::bigint;
  if actual is distinct from b->'author' then raise exception 'Author preflight drift';end if;
 end loop;
 for b in select value from jsonb_array_elements(payload->'authorCorpora') loop
  select coalesce(jsonb_agg(to_jsonb(w) order by id),'[]') into actual from public.works w where author_id=(b->>'author_id')::bigint and not exists(select 1 from jsonb_array_elements(payload->'actions') p where p->>'relation'='works' and p->'before'='null' and w.native_identity_key=p->'after'->>'native_identity_key');
  select coalesce(jsonb_agg(to_jsonb(jsonb_populate_record(null::public.works,value)) order by (value->>'id')::bigint),'[]') into oldrow from jsonb_array_elements(b->'rows');
  select coalesce(jsonb_agg(to_jsonb(jsonb_populate_record(null::public.works,coalesce((select p->'after' from jsonb_array_elements(payload->'actions') p where p->>'relation'='works' and p->'before'<>'null' and p->'key'=jsonb_build_object('id',(v.value->>'id')::bigint)),v.value))) order by (v.value->>'id')::bigint),'[]') into nextrow from jsonb_array_elements(b->'rows') v;
  if actual is distinct from oldrow and actual is distinct from nextrow then raise exception 'New Work author corpus drift; repeat identity review';end if;
 end loop;
 for a in select value from jsonb_array_elements(payload->'actions') loop
  i:=i+1;k:=a->'key';nextrow:=a->'after';oldrow:=a->'before';
  if a->>'relation' not in (${sqlRelations(plan)}) then raise exception 'Unreviewed relation';end if;
  for kv in select * from jsonb_each(nextrow) loop
   if jsonb_typeof(kv.value)='string' and left(kv.value#>>'{}',1)='@' then
    if not ids ? substring(kv.value#>>'{}',2) then raise exception 'Unresolved parent reference';end if;
    nextrow:=jsonb_set(nextrow,array[kv.key],ids->substring(kv.value#>>'{}',2));
   end if;
  end loop;
  for kv in select * from jsonb_each(k) loop
   if jsonb_typeof(kv.value)='string' and left(kv.value#>>'{}',1)='@' then k:=jsonb_set(k,array[kv.key],ids->substring(kv.value#>>'{}',2));end if;
  end loop;
  ${indexed?`if exists(select 1 from jsonb_each(k) where value='null'::jsonb) then raise exception 'Unresolved/null identity key';end if;
  -- Typed equality uses the existing primary/natural-key index. Keep full-row
  -- JSON comparison below; only candidate lookup changes, not CAS protection.
  select string_agg(format('t.%I=(jsonb_populate_record(null::public.%I,$1)).%I',key,a->>'relation',key),' and ' order by key) into predicate from jsonb_each(k);
  execute format('select to_jsonb(t) from public.%I t where %s for update',a->>'relation',predicate) into actual using k;`:"execute format('select to_jsonb(t) from public.%I t where to_jsonb(t) @> $1 for update',a->>'relation') into actual using k;"}
  if oldrow<>'null'::jsonb then
   execute format('select to_jsonb(jsonb_populate_record(null::public.%I,$1))',a->>'relation') into oldrow using oldrow;
   execute format('select to_jsonb(jsonb_populate_record(null::public.%I,$1))',a->>'relation') into nextrow using nextrow;
   if actual is not distinct from nextrow then continue;end if;
   if actual is distinct from oldrow then raise exception 'Changed existing row in % at action %',a->>'relation',i;end if;
   select string_agg(format('%I=(jsonb_populate_record(null::public.%I,$1)).%I',key,a->>'relation',key),',') into cols from jsonb_each(nextrow) where value is distinct from oldrow->key;
   ${indexed?"execute format('update public.%I t set %s where %s returning to_jsonb(t)',a->>'relation',cols,replace(predicate,'$1','$2')) into actual using nextrow,k;":"execute format('update public.%I t set %s where to_jsonb(t) @> $2 returning to_jsonb(t)',a->>'relation',cols) into actual using nextrow,k;"}
   insert into catalog_release_receipt values(i,a->>'relation',k,oldrow,actual);
  elsif actual is not null then
   if a->>'relation' in ('catalog_work_descriptions','catalog_edition_metadata') then
    execute format('select to_jsonb(jsonb_populate_record(null::public.%I,$1))',a->>'relation') into nextrow using nextrow;
    if actual is distinct from nextrow then raise exception 'Existing reviewed presentation differs; never overwrite';end if;
   elsif not actual @> nextrow then raise exception 'Existing natural identity differs';end if;
  else
   if a->>'relation'='editions' and exists(select 1 from public.editions e where (nextrow->>'isbn_13' is not null and regexp_replace(coalesce(e.isbn_13,''),'[-[:space:]]','','g')=nextrow->>'isbn_13') or (nextrow->>'isbn_10' is not null and upper(regexp_replace(coalesce(e.isbn_10,''),'[-[:space:]]','','g'))=nextrow->>'isbn_10') or (nextrow->>'open_library_edition_id' is not null and e.open_library_edition_id=nextrow->>'open_library_edition_id')) then raise exception 'Global edition identity collision';end if;
   select string_agg(format('%I',key),',' order by key),string_agg(format('(jsonb_populate_record(null::public.%I,$1)).%I',a->>'relation',key),',' order by key) into cols,vals from jsonb_each(nextrow);
   execute format('insert into public.%I(%s) select %s returning to_jsonb(%I)',a->>'relation',cols,vals,a->>'relation') into actual using nextrow;
   insert into catalog_release_receipt values(i,a->>'relation',k,null,actual);
  end if;
  if actual ? 'id' then ids:=jsonb_set(ids,array[a->>'ref'],actual->'id');end if;
 end loop;
 select count(*) into n from catalog_release_receipt;
 if n not in (0,${plan.actions.length}) then raise exception 'Partial install/replay; expected zero or all actions, got %',n;end if;
end;$release$;
select jsonb_build_object('project','${payload.project}','batch','${payload.batch}','rows',coalesce(jsonb_agg(to_jsonb(r) order by seq),'[]')) as receipt from catalog_release_receipt r;
${dryRun?'rollback':'commit'};
`;
}
export function renderRollback(plan,{indexed=false,reviewedCollections=false}={}){validateSeriesScope(plan,reviewedCollections);if(plan.actions.some(a=>![...allowed,...(reviewedCollections?seriesRelations:[])].includes(a.relation)))throw Error('Non-catalogue relation');return `-- REVIEW ONLY. Receipt from FIRST successful COMMIT required; a dry-run receipt is forbidden.
-- Load the exact approved receipt via parameterized set_config('lumiscore.catalog_release_receipt',$1,false).
-- Only receipt rows; full-row CAS, parent locks, every incoming FK including CASCADE; later changes abort all.
begin;set local lock_timeout='3s';set local statement_timeout='30s';
lock table ${locks(plan)} in share row exclusive mode;
do $undo$ declare receipt jsonb;r jsonb;actual jsonb;dep record;n bigint;cols text;${indexed?'k jsonb;predicate text;allowed_keys text[];':''}begin
 receipt:=nullif(current_setting('lumiscore.catalog_release_receipt',true),'')::jsonb;
 if receipt->>'project' is distinct from '${plan.summary.target}' or receipt->>'batch' is distinct from '${plan.summary.batch}' or jsonb_typeof(receipt->'rows') is distinct from 'array' or jsonb_array_length(receipt->'rows')<>${plan.actions.length} then raise exception 'Exact first committed receipt required';end if;
 for r in select value from jsonb_array_elements(receipt->'rows') order by (value->>'seq')::integer desc loop
  if r->>'relation' not in (${sqlRelations(plan)}) then raise exception 'Unreviewed receipt relation';end if;
${hasSeries(plan)?`  if r->>'relation'='collection_books' and ((select count(*) from jsonb_object_keys(r->'key'))<>2 or not (r->'key' ? 'collection_id') or not (r->'key' ? 'work_id')) then raise exception 'Complete series membership primary key required';end if;
`:''}  ${hasChildren(plan)?"if r->>'relation' in ('work_catalog_categories','catalog_work_title_aliases') and ((select count(*) from jsonb_object_keys(r->'key'))<>2 or not (r->'key' ? 'work_id') or not (r->'key' ? case when r->>'relation'='work_catalog_categories' then 'category_id' else 'title' end)) then raise exception 'Complete child primary key required';end if;\n  ":''}${indexed?`k:=r->'key';allowed_keys:=case r->>'relation' when 'authors' then array['id','open_library_id'] when 'works' then array['id','native_identity_key','open_library_id'] when 'editions' then array['id','open_library_edition_id','isbn_13','isbn_10'] when 'catalog_work_descriptions' then array['work_id','language'] ${hasChildren(plan)?"when 'work_catalog_categories' then array['work_id','category_id'] when 'catalog_work_title_aliases' then array['work_id','title'] ":''}${hasSeries(plan)?"when 'collections' then array['id','slug'] when 'collection_books' then array['collection_id','work_id'] ":''}else array['edition_id'] end;
  if jsonb_typeof(k)<>'object' or not exists(select 1 from jsonb_each(k)) or exists(select 1 from jsonb_each(k) where not key=any(allowed_keys) or value='null'::jsonb) then raise exception 'Invalid receipt identity key';end if;
  select string_agg(format('t.%I=(jsonb_populate_record(null::public.%I,$1)).%I',key,r->>'relation',key),' and ' order by key) into predicate from jsonb_each(k);
  execute format('select to_jsonb(t) from public.%I t where %s for update',r->>'relation',predicate) into actual using k;`:"execute format('select to_jsonb(t) from public.%I t where to_jsonb(t) @> $1 for update',r->>'relation') into actual using r->'key';"}
  if actual is null and r->'before_row'='null'::jsonb then continue;end if;
  if actual is not distinct from r->'before_row' then continue;end if;
  if actual is distinct from r->'after_row' then raise exception 'Later legitimate change; recovery refused';end if;
  if r->'before_row'='null'::jsonb then
   for dep in select ns.nspname,c.relname,string_agg(format('(to_jsonb(child)->%L)=($1->%L)',ca.attname,pa.attname),' and ' order by k.ord) predicate
    from pg_constraint f join pg_class c on c.oid=f.conrelid join pg_namespace ns on ns.oid=c.relnamespace
    cross join lateral unnest(f.conkey,f.confkey) with ordinality k(childkey,parentkey,ord)
    join pg_attribute ca on ca.attrelid=f.conrelid and ca.attnum=k.childkey join pg_attribute pa on pa.attrelid=f.confrelid and pa.attnum=k.parentkey
    where f.contype='f' and f.confrelid=to_regclass('public.'||(r->>'relation')) group by f.oid,ns.nspname,c.relname
   loop
    execute format('select count(*) from %I.%I child where %s',dep.nspname,dep.relname,dep.predicate) into n using r->'after_row';
    if n>0 then raise exception 'Later dependency in %.%; recovery refused',dep.nspname,dep.relname;end if;
   end loop;
   ${indexed?"execute format('delete from public.%I t where %s',r->>'relation',predicate) using k;":"execute format('delete from public.%I t where to_jsonb(t) @> $1',r->>'relation') using r->'key';"}
  else
   select string_agg(format('%I=(jsonb_populate_record(null::public.%I,$1)).%I',key,r->>'relation',key),',') into cols from jsonb_each(r->'before_row') where value is distinct from r->'after_row'->key;
   ${indexed?"execute format('update public.%I t set %s where %s',r->>'relation',cols,replace(predicate,'$1','$2')) using r->'before_row',k;":"execute format('update public.%I t set %s where to_jsonb(t) @> $2',r->>'relation',cols) using r->'before_row',r->'key';"}
  end if;
 end loop;
end;$undo$;commit;
`;}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const root=new URL('../catalog/release-20261031/',import.meta.url),plan=JSON.parse(fs.readFileSync(new URL('release-plan.json',root),'utf8'));
 const files={'production-import.sql':renderImport(plan),'production-dry-run.sql':renderImport(plan,{dryRun:true}),'production-rollback.sql':renderRollback(plan)};
 for(const[n,s]of Object.entries(files))fs.writeFileSync(new URL(n,root),s);
 fs.writeFileSync(new URL('import-hashes.json',root),JSON.stringify(Object.fromEntries(Object.entries(files).map(([n,s])=>[n,createHash('sha256').update(s).digest('hex')])),null,2)+'\n');
}
