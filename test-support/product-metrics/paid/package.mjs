import {createHash} from 'node:crypto';
import production from './production-baseline.json' with {type:'json'};
import test from './test-baseline.json' with {type:'json'};
const hash=s=>createHash('md5').update(s).digest('hex');
const quote=s=>"'"+s.replaceAll("'","''")+"'";
const ids="'120251100627700621','120251104418340621','120251104418350621','120251104418310621','120251104418330621'";
const body=definition=>definition.slice(definition.indexOf('$function$')+10,definition.lastIndexOf('$function$'));
const replace=(s,a,b)=>{if(s.split(a).length!==2)throw Error('Ambiguous SQL fragment: '+a);return s.replace(a,b);};
export function changes(target='production'){
 const schema=target==='production'?'product_metrics':'product_metrics_test';
 return (target==='production'?production:test).filter(r=>['valid_context','record_event','cleanup','consent'].includes(r.proname)||r.proname===`record_product_event${target==='production'?'':'_test'}_v1`).map(r=>{
  let definition=r.definition;
  if(r.proname==='valid_context'){
   const old=body(definition).trim().replace(/^select /,'').replace(/;$/,'');
   const paid=`coalesce(jsonb_typeof(p)='object' and jsonb_typeof(p->'ad_id')='string' and jsonb_typeof(p->'campaign')='string' and (p-array['locale','surface','source','medium','campaign','traffic','ad_id'])='{}'::jsonb and p->>'locale' in ('nl','en') and p->>'surface' in ('home','recommendations','taste_result','book_detail','collection','editorial','browse','login','taste_test','other') and p->>'traffic'='${target==='production'?'production':'synthetic'}' and p->>'source'='meta' and p->>'medium'='paid_social' and p->>'campaign'='120251100627690621' and p->>'ad_id' in (${ids}),false)`;
   definition=definition.replace(body(definition),`\n select case when p ? 'ad_id' or p->>'source'='meta' or p->>'medium'='paid_social' or p->>'campaign'='120251100627690621' then ${paid} else ${old} end\n`);
  }else if(r.proname==='record_event'){
   definition=replace(definition,"'guest_suggestions_failed') then raise exception","'guest_suggestions_failed','paid_arrival','account_created','account_email_confirmed') then raise exception");
   definition=replace(definition,"'taste_round_completed') and pg_trigger_depth()=0","'taste_round_completed','account_created','account_email_confirmed') and pg_trigger_depth()=0");
   definition=replace(definition,"'traffic',p_dimensions->'traffic');","'traffic',p_dimensions->'traffic')||case when p_dimensions ? 'ad_id' then jsonb_build_object('ad_id',p_dimensions->'ad_id') else '{}'::jsonb end;");
   definition=replace(definition,"allowed:=array['locale','surface','source','medium','campaign','traffic','device'];","allowed:=array['locale','surface','source','medium','campaign','traffic','device','ad_id'];\n if p_event in ('paid_arrival','account_created','account_email_confirmed') and c->>'source' is distinct from 'meta' then raise exception 'paid context required' using errcode='22023';end if;");
   definition=replace(definition,`if exists(select 1 from ${schema}.receipts where event_id=p_event_id and expires_at>t)`, `-- Count consent windows, not people. No new visitor/session identifier.\n if c->>'source'='meta' and p_event in ('paid_arrival','guest_round_started','guest_round_completed') then p_event_id:=md5('paid_window:'||g.token::text||':'||(c->>'ad_id')||':'||p_event)::uuid;end if;\n if exists(select 1 from ${schema}.receipts where event_id=p_event_id and expires_at>t)`);
   definition=replace(definition,"'taste_round_completed','sign_in_succeeded') then interval '90 days'","'taste_round_completed','sign_in_succeeded','account_created','account_email_confirmed') then interval '90 days'");
  }else if(r.proname==='cleanup'){
   definition=replace(definition,"array['daily_counters','receipts'","array['pending_signups','daily_counters','receipts'");
  }else if(r.proname==='consent'){
   definition=replace(definition,"'expires',coalesce(floor(extract(epoch from g.expires_at)*1000),0));","'expires',coalesce(floor(extract(epoch from g.expires_at)*1000),0),'paid_signup_version',1);");
   definition=replace(definition,"if p_action='revoke' then return",`if p_token is not null then delete from ${schema}.pending_signups where grant_id=p_token;end if;\n if p_action='revoke' then return`);
  }else{
   definition=replace(definition,"'guest_suggestions_failed') then raise exception","'guest_suggestions_failed','paid_arrival') then raise exception");
  }
  return {...r,signature:`${r.nspname}.${r.proname}(${r.arguments.split(',').map(a=>a.trim().replace(/^\S+ /,'')).join(', ')})`,after:definition,after_hash:hash(body(definition))};
 });
}
export function authFunction(schema){return `create function ${schema}.observe_signup() returns trigger language plpgsql security definer set search_path='' set lock_timeout='25ms' as $signup$
declare payload jsonb;c jsonb;v_grant uuid;key uuid;expiry timestamptz;headers_before text:=current_setting('request.headers',true);outcome text;
begin
 -- Never leave attribution/grant data in Auth metadata, including malformed requests.
 payload:=new.raw_user_meta_data->'lumiscore_measurement_v1';
 new.raw_user_meta_data:=new.raw_user_meta_data-'lumiscore_measurement_v1';
 begin
  key:=md5('new_account:'||new.id::text)::uuid;
  if tg_op='INSERT' then
   if jsonb_typeof(payload) is distinct from 'object' or (payload-array['grant','context'])<>'{}'::jsonb or octet_length(payload::text)>768 then return new;end if;
   c:=payload->'context';v_grant:=(payload->>'grant')::uuid;
   if not ${schema}.valid_context(c) or c->>'source' is distinct from 'meta' then return new;end if;
   select g.expires_at into expiry from ${schema}.consent_grants g where g.token=v_grant and g.revoked_at is null and g.expires_at>${schema}.current_time() and g.version=1 for update;
   if not found then return new;end if;
   insert into ${schema}.pending_signups(account_receipt,grant_id,context,expires_at) values(key,v_grant,c,expiry);
  elsif old.email_confirmed_at is null and new.email_confirmed_at is not null then
   select grant_id,context,expires_at into v_grant,c,expiry from ${schema}.pending_signups where account_receipt=key and expires_at>${schema}.current_time();
   if not found then return new;end if;
  else return new;end if;
  -- Reuse the same consent, rate limit, dedup and aggregate writer. Restore request state.
  perform set_config('request.headers',(coalesce(nullif(headers_before,''),'{}')::jsonb||jsonb_build_object('x-lumiscore-analysis-grant',v_grant))::text,true);
  if tg_op='INSERT' then
   outcome:=${schema}.record_event(key,'account_created',c);
   if outcome not in ('counted','duplicate') then
    delete from ${schema}.pending_signups where account_receipt=key;
    perform set_config('request.headers',coalesce(headers_before,''),true);return new;
   end if;
  end if;
  if new.email_confirmed_at is not null then
   perform ${schema}.record_event(md5('confirmed_account:'||new.id::text)::uuid,'account_email_confirmed',c);
   delete from ${schema}.pending_signups where account_receipt=key;
  end if;
  perform set_config('request.headers',coalesce(headers_before,''),true);
 exception when query_canceled or others then
  perform set_config('request.headers',coalesce(headers_before,''),true);
  perform ${schema}.operational('storage_error');
 end;
 return new; -- Optional metrics must never roll back account creation/confirmation.
end $signup$;
revoke all on function ${schema}.observe_signup() from public,anon,authenticated,service_role;
create trigger product_metric_signup_v1 before insert or update of email_confirmed_at,raw_user_meta_data on auth.users for each row execute function ${schema}.observe_signup();
`;}
export function paidPatch(target='production',restore=false){
 if(!['production','test'].includes(target))throw Error('Unknown target');
 const schema=target==='production'?'product_metrics':'product_metrics_test';
 const project=target==='production'?'qvplwejffhjvxaypmjut':'hlvujbrmfdlrfxdjwsmb';
 const rows=changes(target);
 const authSql=authFunction(schema),authBody=authSql.slice(authSql.indexOf('$signup$')+8,authSql.lastIndexOf('$signup$'));
 const guards=rows.map(r=>`if not exists(select 1 from pg_proc where oid=to_regprocedure(${quote(r.signature)}) and md5(prosrc)=${quote(restore?r.after_hash:r.body_md5)} and coalesce(proacl::text,'')=${quote(r.acl)}) then raise exception 'FUNCTION_OR_ACL_DRIFT: ${r.proname}';end if;`).join('\n');
 return `-- Paid measurement: no new exposed API, permissions, config or independent tracker.
begin;
set local lock_timeout='1s';
set local statement_timeout='10s';
do $guard$ begin
 if current_setting('lumiscore.metrics.release_target',true) is distinct from '${project}' then raise exception 'WRONG_METRICS_TARGET';end if;
 ${guards}
 ${restore?`if not exists(select 1 from pg_proc where oid=to_regprocedure('${schema}.observe_signup()') and md5(prosrc)='${hash(authBody)}' and prosecdef and proconfig=array['search_path=""','lock_timeout=25ms'] and proacl::text='{postgres=X/postgres}') then raise exception 'AUTH_FUNCTION_DRIFT';end if;
 if not exists(select 1 from pg_trigger where tgname='product_metric_signup_v1' and tgrelid='auth.users'::regclass and tgfoid=to_regprocedure('${schema}.observe_signup()') and tgtype=23 and tgenabled='O' and tgqual is null) then raise exception 'AUTH_TRIGGER_DRIFT';end if;
 if obj_description('${schema}.pending_signups'::regclass) is distinct from 'paid-consent-window-attribution-v1; no raw user/email/visitor IDs; logical expiry <=30m, cleanup via existing PR51 job'
 or (select jsonb_agg(jsonb_build_array(attname,format_type(atttypid,atttypmod),attnotnull) order by attnum) from pg_attribute where attrelid='${schema}.pending_signups'::regclass and attnum>0 and not attisdropped) is distinct from '[["account_receipt","uuid",true],["grant_id","uuid",true],["context","jsonb",true],["expires_at","timestamp with time zone",true]]'::jsonb
 or (select count(*) from pg_index where indrelid='${schema}.pending_signups'::regclass)<>3
 or exists(select 1 from pg_class c cross join lateral aclexplode(c.relacl) a where c.oid='${schema}.pending_signups'::regclass and a.grantee<>c.relowner)
 or not exists(select 1 from pg_class where oid='${schema}.pending_signups'::regclass and relrowsecurity and relforcerowsecurity)
 or has_table_privilege('anon','${schema}.pending_signups','select,insert,update,delete') or has_table_privilege('authenticated','${schema}.pending_signups','select,insert,update,delete') or has_table_privilege('service_role','${schema}.pending_signups','select,insert,update,delete') then raise exception 'PENDING_SCHEMA_OR_RIGHTS_DRIFT';end if;
 if exists(select 1 from ${schema}.pending_signups) then raise exception 'PENDING_ATTRIBUTION_NOT_EMPTY_KEEP_CLEANUP';end if;`:`if to_regclass('${schema}.pending_signups') is not null or exists(select 1 from pg_trigger where tgname='product_metric_signup_v1' and tgrelid='auth.users'::regclass) then raise exception 'EXISTING_PAID_OBJECTS_STOP';end if;`}
end $guard$;
${restore?`drop trigger product_metric_signup_v1 on auth.users;drop function ${schema}.observe_signup();drop table ${schema}.pending_signups;`:`create table ${schema}.pending_signups(account_receipt uuid primary key,grant_id uuid not null,context jsonb not null,expires_at timestamptz not null);
comment on table ${schema}.pending_signups is 'paid-consent-window-attribution-v1; no raw user/email/visitor IDs; logical expiry <=30m, cleanup via existing PR51 job';
create index pending_signups_expiry on ${schema}.pending_signups(expires_at);
create index pending_signups_grant on ${schema}.pending_signups(grant_id);
alter table ${schema}.pending_signups enable row level security;
alter table ${schema}.pending_signups force row level security;
revoke all on ${schema}.pending_signups from public,anon,authenticated,service_role;`}
${rows.map(r=>restore?r.definition:r.after).join(';\n')};
${restore?'':authSql}
commit;
`;
}
