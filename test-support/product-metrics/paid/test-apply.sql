-- Paid measurement: no new exposed API, permissions, config or independent tracker.
begin;
set local lock_timeout='1s';
set local statement_timeout='10s';
do $guard$ begin
 if current_setting('lumiscore.metrics.release_target',true) is distinct from 'hlvujbrmfdlrfxdjwsmb' then raise exception 'WRONG_METRICS_TARGET';end if;
 if not exists(select 1 from pg_proc where oid=to_regprocedure('product_metrics_test.cleanup(timestamp with time zone, integer)') and md5(prosrc)='8891f5e5729d384d01f3c54320edf519' and coalesce(proacl::text,'')='{postgres=X/postgres}') then raise exception 'FUNCTION_OR_ACL_DRIFT: cleanup';end if;
if not exists(select 1 from pg_proc where oid=to_regprocedure('public.record_product_event_test_v1(uuid, text, jsonb)') and md5(prosrc)='168bb0d44c9d30af8a43f47254a991e5' and coalesce(proacl::text,'')='{postgres=X/postgres,anon=X/postgres,authenticated=X/postgres}') then raise exception 'FUNCTION_OR_ACL_DRIFT: record_product_event_test_v1';end if;
if not exists(select 1 from pg_proc where oid=to_regprocedure('product_metrics_test.consent(text, uuid, timestamp with time zone)') and md5(prosrc)='4f55aa4157ef2f290935e87d3848e085' and coalesce(proacl::text,'')='{postgres=X/postgres,anon=X/postgres,authenticated=X/postgres}') then raise exception 'FUNCTION_OR_ACL_DRIFT: consent';end if;
if not exists(select 1 from pg_proc where oid=to_regprocedure('product_metrics_test.record_event(uuid, text, jsonb)') and md5(prosrc)='71a3ada5664fb2a50154a97a0c79a964' and coalesce(proacl::text,'')='{postgres=X/postgres,anon=X/postgres,authenticated=X/postgres}') then raise exception 'FUNCTION_OR_ACL_DRIFT: record_event';end if;
if not exists(select 1 from pg_proc where oid=to_regprocedure('product_metrics_test.valid_context(jsonb)') and md5(prosrc)='97a1523388352128e1e947b1b5124ecd' and coalesce(proacl::text,'')='{postgres=X/postgres,anon=X/postgres,authenticated=X/postgres}') then raise exception 'FUNCTION_OR_ACL_DRIFT: valid_context';end if;
 if to_regclass('product_metrics_test.pending_signups') is not null or exists(select 1 from pg_trigger where tgname='product_metric_signup_v1' and tgrelid='auth.users'::regclass) then raise exception 'EXISTING_PAID_OBJECTS_STOP';end if;
end $guard$;
create table product_metrics_test.pending_signups(account_receipt uuid primary key,grant_id uuid not null,context jsonb not null,expires_at timestamptz not null);
comment on table product_metrics_test.pending_signups is 'paid-consent-window-attribution-v1; no raw user/email/visitor IDs; logical expiry <=30m, cleanup via existing PR51 job';
create index pending_signups_expiry on product_metrics_test.pending_signups(expires_at);
create index pending_signups_grant on product_metrics_test.pending_signups(grant_id);
alter table product_metrics_test.pending_signups enable row level security;
alter table product_metrics_test.pending_signups force row level security;
revoke all on product_metrics_test.pending_signups from public,anon,authenticated,service_role;
CREATE OR REPLACE FUNCTION product_metrics_test.cleanup(p_at timestamp with time zone DEFAULT NULL::timestamp with time zone, p_batch integer DEFAULT 5000)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
 SET lock_timeout TO '100ms'
AS $function$
declare t timestamptz:=coalesce(p_at,product_metrics_test.current_time());name text;deleted_n int;counts jsonb:='{}';has_backlog boolean:=false;remaining boolean;code text;
begin
 if p_batch<1 or p_batch>5000 or p_batch is null then raise exception 'invalid cleanup batch';end if;
 insert into product_metrics_test.maintenance_state(task,last_attempt_at) values('cleanup',t) on conflict(task) do update set last_attempt_at=t;
 begin
  foreach name in array array['pending_signups','daily_counters','receipts','budgets','consent_grants','grant_budgets','operational_counts'] loop
   execute format('delete from product_metrics_test.%I where ctid in(select ctid from product_metrics_test.%I where expires_at<=$1 order by expires_at limit $2 for update skip locked)',name,name) using t,p_batch;
   get diagnostics deleted_n=row_count;counts:=counts||jsonb_build_object(name,deleted_n);
   execute format('select exists(select 1 from product_metrics_test.%I where expires_at<=$1)',name) into remaining using t;has_backlog:=has_backlog or remaining;
  end loop;
  if to_regclass('cron.job_run_details') is not null then
   execute 'delete from cron.job_run_details where runid in(select d.runid from cron.job_run_details d join cron.job j on j.jobid=d.jobid where j.jobname=''lumiscore-product-metrics-test-cleanup-v3'' and j.username=current_user and j.database=current_database() and d.end_time<=$1-interval ''7 days'' order by d.end_time limit $2)' using t,p_batch;
  end if;
  update product_metrics_test.maintenance_state set last_success_at=t,last_error_code=null,deleted=counts,backlog=has_backlog where task='cleanup';
  return jsonb_build_object('status','ok','deleted',counts,'backlog',has_backlog);
 exception when query_canceled or others then
  get stacked diagnostics code=returned_sqlstate;
  update product_metrics_test.maintenance_state set last_error_code=code,backlog=true where task='cleanup';
  return jsonb_build_object('status','failed','sqlstate',code);
 end;
end$function$
;
CREATE OR REPLACE FUNCTION public.record_product_event_test_v1(p_event_id uuid, p_event text, p_dimensions jsonb)
 RETURNS text
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
begin
 if p_event not in ('recommendation_impression','recommendation_open','page_opened','editorial_list_opened','reading_guide_opened','book_card_opened','book_detail_opened','taste_result_opened','referral_arrival','search_started','search_results','search_empty','search_failed','search_book_opened','guest_round_started','guest_round_completed','guest_book_saved','guest_save_failed','guest_suggestions_empty','guest_suggestions_failed','paid_arrival') then raise exception 'browser event required' using errcode='42501';end if;
 return product_metrics_test.record_event(p_event_id,p_event,p_dimensions);
end$function$
;
CREATE OR REPLACE FUNCTION product_metrics_test.consent(p_action text, p_token uuid, p_until timestamp with time zone)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
 SET lock_timeout TO '1s'
AS $function$
declare t timestamptz:=product_metrics_test.current_time();g product_metrics_test.consent_grants;issued int;id uuid;until_at timestamptz;begin
 if p_action not in ('accept','revoke','status') or p_action is null then raise exception 'invalid consent action';end if;
 if p_action='status' then
  select * into g from product_metrics_test.consent_grants where token=p_token;
  return jsonb_build_object('active',coalesce(g.revoked_at is null and g.version=1 and g.expires_at>t,false),'expires',coalesce(floor(extract(epoch from g.expires_at)*1000),0),'paid_signup_version',1);
 end if;
 if p_token is not null then update product_metrics_test.consent_grants set revoked_at=t where token=p_token and revoked_at is null;end if;
 if p_token is not null then delete from product_metrics_test.pending_signups where grant_id=p_token;end if;
 if p_action='revoke' then return jsonb_build_object('active',false,'expires',0,'revoked',true);end if;
 until_at:=least(coalesce(p_until,t+interval '30 minutes'),t+interval '30 minutes');
 if until_at<=t then return jsonb_build_object('active',false,'expires',0);end if;
 insert into product_metrics_test.operational_counts values(date_trunc('minute',t),'grant_issued',1,date_trunc('minute',t)+interval '7 days') on conflict(minute,reason) do update set n=product_metrics_test.operational_counts.n+1 where product_metrics_test.operational_counts.n<60 returning n into issued;
 if issued is null then return jsonb_build_object('active',false,'expires',0);end if;
 id:=gen_random_uuid();insert into product_metrics_test.consent_grants values(id,1,t,until_at,null);
 return jsonb_build_object('active',true,'token',id,'expires',floor(extract(epoch from until_at)*1000));
end$function$
;
CREATE OR REPLACE FUNCTION product_metrics_test.record_event(p_event_id uuid, p_event text, p_dimensions jsonb)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
 SET lock_timeout TO '25ms'
AS $function$
declare minute_count integer;allowed text[];is_round boolean;is_rec boolean;c jsonb;t timestamptz;g product_metrics_test.consent_grants;receipt uuid;event_day date;
begin
 if p_event_id is null or p_event is null or p_event not in ('recommendation_impression','recommendation_open','want_to_read_saved','taste_round_started','taste_round_completed','page_opened','editorial_list_opened','reading_guide_opened','book_card_opened','book_detail_opened','rating_saved','taste_result_opened','sign_in_succeeded','referral_arrival','search_started','search_results','search_empty','search_failed','search_book_opened','guest_round_started','guest_round_completed','guest_book_saved','guest_save_failed','guest_suggestions_empty','guest_suggestions_failed','paid_arrival','account_created','account_email_confirmed') then raise exception 'invalid event' using errcode='22023';end if;
 if p_event in ('rating_saved','want_to_read_saved','taste_round_started','taste_round_completed','account_created','account_email_confirmed') and pg_trigger_depth()=0 then raise exception 'server transition required' using errcode='42501';end if;
 if p_event='sign_in_succeeded' and (auth.uid() is null or nullif(auth.jwt()->>'session_id','') is null or p_event_id is distinct from md5('login:'||(auth.jwt()->>'session_id'))::uuid) then raise exception 'verified session required' using errcode='42501';end if;
 if jsonb_typeof(p_dimensions) is distinct from 'object' or octet_length(p_dimensions::text)>768 then raise exception 'invalid dimensions' using errcode='22023';end if;
 c:=jsonb_build_object('locale',p_dimensions->'locale','surface',p_dimensions->'surface','source',p_dimensions->'source','medium',p_dimensions->'medium','campaign',p_dimensions->'campaign','traffic',p_dimensions->'traffic')||case when p_dimensions ? 'ad_id' then jsonb_build_object('ad_id',p_dimensions->'ad_id') else '{}'::jsonb end;
 if not product_metrics_test.valid_context(c) then raise exception 'invalid context' using errcode='22023';end if;
 if p_event='referral_arrival' and p_dimensions->>'source' is distinct from 'leesroutes' then raise exception 'invalid referral' using errcode='22023';end if;
 is_round:=p_event like 'taste_round_%';is_rec:=p_event like 'recommendation_%';
 allowed:=array['locale','surface','source','medium','campaign','traffic','device','ad_id'];
 if p_event in ('paid_arrival','account_created','account_email_confirmed') and c->>'source' is distinct from 'meta' then raise exception 'paid context required' using errcode='22023';end if;
 if p_dimensions ? 'device' and (jsonb_typeof(p_dimensions->'device') is distinct from 'string' or p_dimensions->>'device' not in ('mobile','desktop')) then raise exception 'invalid device' using errcode='22023';end if;
 if is_round then allowed:=allowed||array['goal'];end if;
 if is_rec or p_event in ('want_to_read_saved','book_card_opened','book_detail_opened','rating_saved','search_book_opened','guest_book_saved','guest_save_failed') then allowed:=allowed||array['work_id'];
  if jsonb_typeof(p_dimensions->'work_id') is distinct from 'number' or (p_dimensions->>'work_id')!~'^[1-9][0-9]{0,14}$' then raise exception 'invalid work' using errcode='22023';end if;
 end if;
 if is_rec then allowed:=allowed||array['position','ranker_version'];
  if p_dimensions->>'ranker_version' is distinct from '8f337dd' or jsonb_typeof(p_dimensions->'position') is distinct from 'number' or (p_dimensions->>'position')!~'^[1-9][0-9]?$|^100$' then raise exception 'invalid ranking dimensions' using errcode='22023';end if;
 end if;
 if p_event='want_to_read_saved' then allowed:=allowed||array['ranker_version'];end if;
 if p_dimensions ? 'ranker_version' and p_dimensions->>'ranker_version' is distinct from '8f337dd' then raise exception 'invalid ranker' using errcode='22023';end if;
 if is_round and (jsonb_typeof(p_dimensions->'goal') is distinct from 'number' or p_dimensions->>'goal' not in ('10','15','20','30')) then raise exception 'invalid goal' using errcode='22023';end if;
 if p_event in ('book_card_opened','editorial_list_opened','reading_guide_opened') then allowed:=allowed||array['list_id'];end if;
 if p_event='reading_guide_opened' and (p_dimensions->>'locale' is distinct from 'nl' or p_dimensions->>'list_id' is null or p_dimensions->>'list_id' not in ('suzanne-vermeer','fantasy-om-mee-te-beginnen','na-project-hail-mary')) then raise exception 'invalid guide' using errcode='22023';end if;
 if p_dimensions ? 'list_id' and p_dimensions->>'list_id' not in ('dystopie-vanaf-1990','other','suzanne-vermeer','fantasy-om-mee-te-beginnen','na-project-hail-mary') then raise exception 'invalid list' using errcode='22023';end if;
 if p_event='rating_saved' then allowed:=allowed||array['operation'];if p_dimensions->>'operation' is null or p_dimensions->>'operation' not in ('new','updated') then raise exception 'invalid operation' using errcode='22023';end if;end if;
 if exists(select 1 from jsonb_object_keys(p_dimensions) k where not(k=any(allowed))) then raise exception 'denied property' using errcode='22023';end if;
 -- Serialize with revocation on this SHORT-LIVED consent row, never a visitor ID.
 select * into g from product_metrics_test.consent_grants where token=product_metrics_test.request_grant() for update;
 t:=product_metrics_test.current_time();event_day:=(t at time zone 'UTC')::date;
 if not found or g.revoked_at is not null or g.version<>1 or g.expires_at<=t then perform product_metrics_test.operational('consent_denied');return 'consent_denied';end if;
 -- Count consent windows, not people. No new visitor/session identifier.
 if c->>'source'='meta' and p_event in ('paid_arrival','guest_round_started','guest_round_completed') then p_event_id:=md5('paid_window:'||g.token::text||':'||(c->>'ad_id')||':'||p_event)::uuid;end if;
 if exists(select 1 from product_metrics_test.receipts where event_id=p_event_id and expires_at>t) then perform product_metrics_test.operational('duplicate');return 'duplicate';end if;
 insert into product_metrics_test.grant_budgets values(g.token,date_trunc('minute',t),1,t+interval '1 hour') on conflict(grant_id,minute) do update set n=product_metrics_test.grant_budgets.n+1 where product_metrics_test.grant_budgets.n<60 returning n into minute_count;
 if minute_count is null then perform product_metrics_test.operational('grant_rate_limited');return 'grant_rate_limited';end if;
 insert into product_metrics_test.budgets values(date_trunc('minute',t),1,t+interval '1 hour') on conflict(minute) do update set n=product_metrics_test.budgets.n+1 where product_metrics_test.budgets.n<600 returning n into minute_count;
 if minute_count is null then perform product_metrics_test.operational('project_rate_limited');return 'project_rate_limited';end if;
 delete from product_metrics_test.receipts where event_id=p_event_id and expires_at<=t;
 insert into product_metrics_test.receipts values(p_event_id,t,t+case when p_event in ('taste_round_started','taste_round_completed','sign_in_succeeded','account_created','account_email_confirmed') then interval '90 days' else interval '1 day' end) on conflict(event_id) do nothing returning event_id into receipt;
 if receipt is null then perform product_metrics_test.operational('duplicate');return 'duplicate';end if;
 insert into product_metrics_test.daily_counters values(event_day,p_event,p_dimensions,1,(event_day::timestamp at time zone 'UTC')+interval '90 days') on conflict(day,event,dimensions) do update set n=product_metrics_test.daily_counters.n+1;
 perform product_metrics_test.operational('accepted');
 return 'counted';
exception when lock_not_available then perform product_metrics_test.operational('busy');return 'busy';
 when invalid_parameter_value or insufficient_privilege then perform product_metrics_test.operational('invalid_payload');return 'invalid_payload';
 when query_canceled or others then perform product_metrics_test.operational('storage_error');return 'storage_error';
end$function$
;
CREATE OR REPLACE FUNCTION product_metrics_test.valid_context(p jsonb)
 RETURNS boolean
 LANGUAGE sql
 IMMUTABLE
 SET search_path TO ''
AS $function$
 select case when p ? 'ad_id' or p->>'source'='meta' or p->>'medium'='paid_social' or p->>'campaign'='120251100627690621' then coalesce(jsonb_typeof(p)='object' and jsonb_typeof(p->'ad_id')='string' and jsonb_typeof(p->'campaign')='string' and (p-array['locale','surface','source','medium','campaign','traffic','ad_id'])='{}'::jsonb and p->>'locale' in ('nl','en') and p->>'surface' in ('home','recommendations','taste_result','book_detail','collection','editorial','browse','login','taste_test','other') and p->>'traffic'='synthetic' and p->>'source'='meta' and p->>'medium'='paid_social' and p->>'campaign'='120251100627690621' and p->>'ad_id' in ('120251100627700621','120251104418340621','120251104418350621','120251104418310621','120251104418330621'),false) else coalesce(jsonb_typeof(p)='object' and p->>'locale' in ('nl','en') and p->>'surface' in ('home','recommendations','taste_result','book_detail','collection','editorial','browse','login','taste_test','other') and p->>'traffic'='synthetic'
 and (p-array['locale','surface','source','medium','campaign','traffic'])='{}'::jsonb and
 ((p->>'medium'='organic_social' and ((p->>'source'='facebook' and p->>'campaign'='dystopie_202610') or (p->>'source' in ('facebook','instagram') and p->>'campaign'='leesroutes_202611'))) or (p->>'source' in ('google','bing','other_search') and p->>'medium'='organic_search' and p->>'campaign'='none') or (p->>'source'='leesroutes' and p->>'medium'='referral' and p->>'campaign'='none') or (p->>'source'='direct_unknown' and p->>'medium'='unknown' and p->>'campaign'='none')),false) end
$function$
;
create function product_metrics_test.observe_signup() returns trigger language plpgsql security definer set search_path='' set lock_timeout='25ms' as $signup$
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
   if not product_metrics_test.valid_context(c) or c->>'source' is distinct from 'meta' then return new;end if;
   select g.expires_at into expiry from product_metrics_test.consent_grants g where g.token=v_grant and g.revoked_at is null and g.expires_at>product_metrics_test.current_time() and g.version=1 for update;
   if not found then return new;end if;
   insert into product_metrics_test.pending_signups(account_receipt,grant_id,context,expires_at) values(key,v_grant,c,expiry);
  elsif old.email_confirmed_at is null and new.email_confirmed_at is not null then
   select grant_id,context,expires_at into v_grant,c,expiry from product_metrics_test.pending_signups where account_receipt=key and expires_at>product_metrics_test.current_time();
   if not found then return new;end if;
  else return new;end if;
  -- Reuse the same consent, rate limit, dedup and aggregate writer. Restore request state.
  perform set_config('request.headers',(coalesce(nullif(headers_before,''),'{}')::jsonb||jsonb_build_object('x-lumiscore-analysis-grant',v_grant))::text,true);
  if tg_op='INSERT' then
   outcome:=product_metrics_test.record_event(key,'account_created',c);
   if outcome not in ('counted','duplicate') then
    delete from product_metrics_test.pending_signups where account_receipt=key;
    perform set_config('request.headers',coalesce(headers_before,''),true);return new;
   end if;
  end if;
  if new.email_confirmed_at is not null then
   perform product_metrics_test.record_event(md5('confirmed_account:'||new.id::text)::uuid,'account_email_confirmed',c);
   delete from product_metrics_test.pending_signups where account_receipt=key;
  end if;
  perform set_config('request.headers',coalesce(headers_before,''),true);
 exception when query_canceled or others then
  perform set_config('request.headers',coalesce(headers_before,''),true);
  perform product_metrics_test.operational('storage_error');
 end;
 return new; -- Optional metrics must never roll back account creation/confirmation.
end $signup$;
revoke all on function product_metrics_test.observe_signup() from public,anon,authenticated,service_role;
create trigger product_metric_signup_v1 before insert or update of email_confirmed_at,raw_user_meta_data on auth.users for each row execute function product_metrics_test.observe_signup();

commit;
