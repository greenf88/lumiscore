-- READ ONLY. Existing privileged operator route only; not a public RPC/view.
-- SET LOCAL lumiscore.report_from='2026-11-28'; SET LOCAL lumiscore.report_to='2026-11-28';
-- Days are UTC, NOT a precise Europe/Amsterdam flight boundary.
select day,event,dimensions,n from product_metrics.daily_counters
where day between nullif(current_setting('lumiscore.report_from',true),'')::date
and nullif(current_setting('lumiscore.report_to',true),'')::date
and dimensions->>'traffic'='production'
and dimensions->>'source'='meta' and dimensions->>'medium'='paid_social'
and dimensions->>'campaign'='120251100627690621'
and dimensions->>'ad_id' in ('120251100627700621','120251104418340621','120251104418350621','120251104418310621','120251104418330621')
order by day,event,dimensions::text;
-- Also inspect existing monitor.sql: absence of errors does not prove delivery/consent coverage.
