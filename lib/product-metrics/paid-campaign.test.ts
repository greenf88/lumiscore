import test from 'node:test';
import assert from 'node:assert/strict';
import {PAID_ADS,PAID_CAMPAIGN,paidAdForLanding,paidTagManifest} from './paid-campaign.ts';
import {BROWSER_METRIC_EVENTS,campaignContext,parseMetric,parseMetricContext} from './contract.ts';
import {signupMeasurement} from './signup.ts';
import {paidMeasurementReport} from './paid-report.ts';

test('exact five native destinations and UTM proposal; invalid/duplicate/free tags fail closed',()=>{
 const manifest=paidTagManifest();assert.equal(manifest.items.length,5);
 for(const item of manifest.items){
  assert.equal(paidAdForLanding(item.proposed_tagged_destination),item.ad_id);
  const c=campaignContext(item.proposed_tagged_destination+'&fbclid=PRIVATE','','nl',null,'production');
  assert.equal(c.ad_id,item.ad_id);assert.ok(parseMetricContext(c));assert.equal(c.campaign,PAID_CAMPAIGN);
  for(const suffix of ['&utm_content='+item.ad_id,'&utm_source=meta','&utm_term=PRIVATE'])assert.equal(paidAdForLanding(item.proposed_tagged_destination+suffix),null);
  for(const url of [item.proposed_tagged_destination.replace(item.ad_id,'123'),item.proposed_tagged_destination.replace(item.original_destination,'https://lumisco.re/nl/search')])assert.equal(paidAdForLanding(url),null);
  assert.doesNotMatch(JSON.stringify(c),/PRIVATE|fbclid|https|utm_|email/);
  const next=campaignContext('https://lumisco.re/en/login?next=PRIVATE','','en',c,'production');
  assert.equal(next.ad_id,item.ad_id);assert.equal(next.surface,'login');assert.equal(next.locale,'en');
  assert.equal(campaignContext('https://lumisco.re/en?utm_content=PRIVATE','','en',c,'production').ad_id,undefined);
  assert.equal(campaignContext('https://lumisco.re/en','','en',c,'synthetic').ad_id,undefined);
  assert.equal(parseMetricContext({...c,ad_id:'123'}),null);
  assert.equal(parseMetricContext({...c,medium:'organic_social'}),null);
  assert.equal(parseMetricContext({...c,email:'PRIVATE'}),null);
  assert.equal(parseMetricContext({...c,source:'direct_unknown',medium:'unknown',campaign:'none'}),null);
 }
});
test('paid report distinguishes unavailable, real zero, consent windows and Auth accounts',()=>{
 const period={from:'2026-11-28',through:'2026-11-28'},ad=PAID_ADS[0];
 const c=campaignContext(paidTagManifest().items[0].proposed_tagged_destination,'','nl',null,'production');
 const input={period,readSucceeded:true,activatedAt:'2026-11-28T22:00:00Z',taggedAt:{[ad.id]:'2026-11-28T23:00:00Z'},rows:[{day:period.from,event:'guest_round_completed',dimensions:c,n:2}]};
 const report=paidMeasurementReport(input);
 assert.equal(report.ads[0].measuredArrivals,0);assert.equal(report.ads[0].guestTasteCompletions,2);assert.equal(report.ads[0].conversionRate,null);assert.equal(report.ads[0].uniquePeople,null);
 assert.equal(report.ads[1].measuredArrivals,null);assert.equal(report.ads[0].activeFrom,'2026-11-28T23:00:00.000Z');
 assert.equal(paidMeasurementReport({...input,readSucceeded:false}).ads[0].guestTasteCompletions,null);
 assert.equal(paidMeasurementReport({...input,activatedAt:null}).ads[0].measuredArrivals,null);
 assert.equal(paidMeasurementReport({...input,taggedAt:{}}).ads[0].measuredArrivals,null);
 assert.equal(report.coverage.metaLandingPageViewsComparable,false);
});
test('signup is only a consented bounded metadata channel; browser cannot report an account',()=>{
 const c=campaignContext(paidTagManifest().items[0].proposed_tagged_destination,'','nl',null,'synthetic'),grant=crypto.randomUUID();
 const data=signupMeasurement(JSON.stringify(c),grant,'synthetic');assert.deepEqual(data,{lumiscore_measurement_v1:{grant,context:c}});
 for(const event of ['account_created','account_email_confirmed'] as const){
  assert.ok(parseMetric({event_id:crypto.randomUUID(),event,properties:c}));
  assert.equal(BROWSER_METRIC_EVENTS.includes(event),false);
 }
 for(const args of [[null,grant,'synthetic'],[JSON.stringify(c),null,'synthetic'],[JSON.stringify(c),grant,'production'],[JSON.stringify({...c,email:'PRIVATE'}),grant,'synthetic'],['x'.repeat(513),grant,'synthetic']] as const)assert.deepEqual(signupMeasurement(args[0],args[1],args[2]),{});
 assert.equal(PAID_ADS.length,5);
});
