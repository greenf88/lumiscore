/** Fixed, reviewed campaign vocabulary. No reader identity or arbitrary URL is retained. */
export const PAID_CAMPAIGN = '120251100627690621' as const;
export const PAID_ADS = [
  {id:'120251100627700621',path:'/nl/taste-test'},
  {id:'120251104418340621',path:'/nl/book/114'},
  {id:'120251104418350621',path:'/nl/collection/suzanne-vermeer'},
  {id:'120251104418310621',path:'/nl/book/1435'},
  {id:'120251104418330621',path:'/nl/book/10473'},
] as const;
export type PaidAdId = typeof PAID_ADS[number]['id'];
export const isPaidAdId = (value:unknown):value is PaidAdId => PAID_ADS.some(ad=>ad.id===value);
/** The same ad's existing destination, with exactly four unambiguous UTM keys. */
export function paidAdForLanding(url:string):PaidAdId|null {
  try {
    const u=new URL(url),keys=[...u.searchParams.keys()].filter(k=>k.startsWith('utm_'));
    if(keys.length!==4||new Set(keys).size!==4||keys.some(k=>!['utm_source','utm_medium','utm_campaign','utm_content'].includes(k)))return null;
    if(u.searchParams.get('utm_source')!=='meta'||u.searchParams.get('utm_medium')!=='paid_social'||u.searchParams.get('utm_campaign')!==PAID_CAMPAIGN)return null;
    return PAID_ADS.find(ad=>ad.id===u.searchParams.get('utm_content')&&ad.path===u.pathname)?.id??null;
  }catch{return null;}
}
export function paidTagManifest(){
  return {status:'proposed_not_applied',campaign_id:PAID_CAMPAIGN,items:PAID_ADS.map(ad=>{
    const parameters=new URLSearchParams({utm_source:'meta',utm_medium:'paid_social',utm_campaign:PAID_CAMPAIGN,utm_content:ad.id}).toString();
    return {ad_id:ad.id,original_destination:`https://lumisco.re${ad.path}`,proposed_url_parameters:parameters,proposed_tagged_destination:`https://lumisco.re${ad.path}?${parameters}`};
  })};
}
