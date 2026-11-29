import {parseMetric} from './contract.ts';
import {PAID_ADS,PAID_CAMPAIGN} from './paid-campaign.ts';
import type {CounterRow} from './report.ts';
/** Operator-only aggregate rendering. No reader joins, credentials or network access. */
export function paidMeasurementReport(input:{period:{from:string;through:string};readSucceeded:boolean;activatedAt:string|null;taggedAt:Partial<Record<typeof PAID_ADS[number]['id'],string>>;rows:CounterRow[];knownRejected?:number}){
 const {from,through}=input.period;
 if(!/^\d{4}-\d{2}-\d{2}$/.test(from)||!/^\d{4}-\d{2}-\d{2}$/.test(through)||from>through)throw Error('Explicit UTC date range required');
 const rows=input.rows.filter(r=>r.dimensions.traffic==='production'&&r.dimensions.campaign===PAID_CAMPAIGN);
 for(const r of rows)if(r.day<from||r.day>through||!Number.isSafeInteger(r.n)||r.n<0||!parseMetric({event_id:'b0000000-0000-4000-8000-000000000001',event:r.event,properties:r.dimensions}))throw Error('Invalid paid aggregate row');
 const timestamp=(s:string|null|undefined)=>s&&/^\d{4}-\d{2}-\d{2}T/.test(s)&&Number.isFinite(Date.parse(s))?s:null;
 return {
  period:{from,through,timeZone:'UTC',granularity:'day'},campaignId:PAID_CAMPAIGN,
  ads:PAID_ADS.map(ad=>{
   const activation=timestamp(input.activatedAt),tagged=timestamp(input.taggedAt[ad.id]);
   const activeFrom=activation&&tagged?new Date(Math.max(Date.parse(activation),Date.parse(tagged))).toISOString():null;
   const available=input.readSucceeded&&!!activeFrom&&Date.parse(activeFrom)<Date.parse(through+'T23:59:59.999Z');
   const sum=(event:string)=>available?rows.filter(r=>r.dimensions.ad_id===ad.id&&r.event===event).reduce((n,r)=>n+r.n,0):null;
   return {adId:ad.id,destination:`https://lumisco.re${ad.path}`,status:available?'measurable':'unavailable',activeFrom,firstDayPartial:!!activeFrom&&activeFrom.slice(0,10)>=from,
    measuredArrivals:sum('paid_arrival'),guestTasteStarts:sum('guest_round_started'),guestTasteCompletions:sum('guest_round_completed'),
    accountRatingRoundStarts:sum('taste_round_started'),accountRatingRoundCompletions:sum('taste_round_completed'),
    accountsCreated:sum('account_created'),accountsEmailConfirmed:sum('account_email_confirmed'),
    denominator:null,conversionRate:null,uniquePeople:null,consentCoverage:null,
    units:{measuredArrivals:'consent windows with a tagged document entry and already active opt-in; at most one per grant/ad',guestTaste:'consent windows with a real guest decision/completion; at most one per grant/ad/event',accountRatingRounds:'confirmed database round transitions, not guests or unique accounts',accounts:'actual new Auth rows; confirmation separately, only within the same unrevoked consent window'},
   };
  }),
  attribution:{windowMinutes:30,model:'bounded last valid tagged landing, same browser tab; expires with existing consent grant',confirmationWindowMinutes:30,crossDevice:false},
  coverage:{knownRejected:input.knownRejected??null,complete:false,metaLandingPageViewsComparable:false},
  limitations:[
   'Not a linked person funnel. Guest windows, database rounds and accounts have different units; do not add them as unique people.',
   'New consent does not replay arrival or earlier actions. Later consented actions can have attribution without a counted arrival.',
   'Refusals, DNT/GPC, untagged arrivals, expired context, blocked JS, delivery loss and confirmations after expiry are unknown.',
   'No backfill before verified activation/tagging. Null means unavailable; zero requires successful aggregate read and documented activation/tagging.',
   'Existing storage is UTC daily aggregates. A flight or activation boundary within a day is partial; no exact intraday funnel or Meta LPV denominator.',
   'Do not divide these opt-in actions by Meta landing-pageviews as though they are the same linked population.',
   'Aggregate counts and canonical transition receipts expire after 90 days. Pending signup attribution expires within 30 minutes and is cleaned by the existing job; physical deletion can lag if that job fails.',
  ],
 };
}
