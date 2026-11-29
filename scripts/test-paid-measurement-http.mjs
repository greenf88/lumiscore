// Real application handlers and Supabase SSR client, loopback-only provider simulation.
// No hosted accounts, mail, ratings, secrets or production requests.
import assert from 'node:assert/strict';
import {createServer as createHttpServer} from 'node:http';
import {createServer} from 'vite';
import vinext from 'vinext';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {analysisChoiceValue,CHOICE_COOKIE,GRANT_COOKIE} from '../lib/product-metrics/consent.ts';
import {campaignContext} from '../lib/product-metrics/contract.ts';
import {paidTagManifest} from '../lib/product-metrics/paid-campaign.ts';
const root=fileURLToPath(new URL('../',import.meta.url)).replaceAll('\\','/'),calls=[],checks=[];
let capability='ready';
const provider=createHttpServer(async(req,res)=>{
 let text='';for await(const part of req)text+=part;
 const data=text?JSON.parse(text):{},path=new URL(req.url,'http://localhost').pathname;
 calls.push({path,data});res.setHeader('Content-Type','application/json');
 if(path.endsWith('/product_analysis_consent_test_v3')){
  if(capability==='unavailable'){res.writeHead(503);res.end('{}');return;}
  if(capability==='timeout')await new Promise(resolve=>setTimeout(resolve,500));
  res.end(JSON.stringify({active:true,expires:Date.now()+60_000,...(capability==='missing'?{}:{paid_signup_version:1})}));return;
 }
 if(path.endsWith('/signup')){
  if(data.email==='failed@example.test'){res.writeHead(429);res.end(JSON.stringify({code:'over_request_rate_limit'}));return;}
  res.end(JSON.stringify({id:'11111111-1111-4111-8111-111111111111',identities:[],email_confirmed_at:null,user_metadata:{display_name:data.data?.display_name},created_at:new Date().toISOString()}));return;
 }
 if(path.endsWith('/record_product_events_test_v1')){res.end(JSON.stringify(data.p_events.map(()=> 'counted')));return;}
 res.writeHead(404);res.end('{}');
});
await new Promise(resolve=>provider.listen(0,'127.0.0.1',resolve));
const local='http://127.0.0.1:'+provider.address().port,testOrigin='https://hlvujbrmfdlrfxdjwsmb.supabase.co';
for(const key of Object.keys(process.env))if(/SUPABASE|GOOGLE_BOOKS|DATABASE|PRODUCT_ANALYSIS/.test(key))delete process.env[key];
process.env.NEXT_PUBLIC_SUPABASE_URL=testOrigin;process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY='sb_publishable_synthetic_test_only';
const modules={
 'lib/supabase/proxy.ts':`import {NextResponse} from 'next/server';export async function refreshSupabaseSession(){return NextResponse.next()}`,
 'lib/supabase/server.ts':(await readFile(new URL('../lib/supabase/server.ts',import.meta.url),'utf8')).replace('return { url, publishableKey };',`return {url:${JSON.stringify(local)},publishableKey};`),
 'lib/product-metrics/server.ts':`const optionalFixtureFetch=(url,options)=>{if(!String(url).startsWith(${JSON.stringify(testOrigin+'/rest/v1/rpc/')}))throw Error('Unexpected fixture network target');return fetch(String(url).replace(${JSON.stringify(testOrigin)},${JSON.stringify(local)}),options)};\n`+(await readFile(new URL('../lib/product-metrics/server.ts',import.meta.url),'utf8')).replaceAll('await fetch(', 'await optionalFixtureFetch('),
};
const server=await createServer({root,configFile:false,envFile:false,cacheDir:root+'outputs/node_modules/.vite-paid-http',resolve:{alias:{'@':root}},plugins:[{name:'paid-loopback-fixture',enforce:'pre',load(id){return modules[id.replaceAll('\\','/').replace(root,'').split('?')[0]]??null}},vinext()],server:{host:'127.0.0.1',port:0,strictPort:true,watch:{ignored:['**/outputs/**']}}});
await server.listen();const origin=server.resolvedUrls.local[0].replace(/\/$/,''),grant=crypto.randomUUID();
const cookies=`${CHOICE_COOKIE}=${analysisChoiceValue('accepted')}; ${GRANT_COOKIE}=${grant}.${Date.now()+1800_000}`;
const post=(form,headers={})=>fetch(origin+'/auth/sign-up',{method:'POST',redirect:'manual',headers:{origin,cookie:cookies,...headers},body:new URLSearchParams({email:'synthetic@example.test',password:'Synthetic-test-only-123!',displayName:'  Synthetic reader  ',next:'/nl/taste-test',...form}),signal:AbortSignal.timeout(60_000)});
try{
 for(const locale of ['nl','en'])for(const item of paidTagManifest().items){
  const c=campaignContext(item.proposed_tagged_destination,'',locale,null,'synthetic');
  const before=calls.filter(c=>c.path.endsWith('/signup')).length,r=await post({next:`/${locale}/taste-test`,productContext:JSON.stringify(c)});
  assert.equal(r.status,303);assert.match(r.headers.get('cache-control'),/private.*no-store/);
  assert.equal(new URL(r.headers.get('location')).searchParams.get('message'),'check_email');
  const signup=calls.filter(c=>c.path.endsWith('/signup'));assert.equal(signup.length-before,1);
  assert.deepEqual(signup.at(-1).data.data,{display_name:'Synthetic reader',lumiscore_measurement_v1:{grant,context:c}});
  checks.push({locale,adId:item.ad_id,signupRequests:1,attribution:'bounded exact context'});
 }
 const context=campaignContext(paidTagManifest().items[0].proposed_tagged_destination,'','nl',null,'synthetic');
 const form={productContext:JSON.stringify(context)};
 for(const headers of [{cookie:''},{DNT:'1'},{'Sec-GPC':'1'},{cookie:`${CHOICE_COOKIE}=${analysisChoiceValue('denied')}`}]){
  await post(form,headers);assert.deepEqual(calls.filter(c=>c.path.endsWith('/signup')).at(-1).data.data,{display_name:'Synthetic reader'});
 }
 for(const state of ['missing','unavailable','timeout']){
  capability=state;const r=await post(form);assert.equal(r.status,303);
  assert.deepEqual(calls.filter(c=>c.path.endsWith('/signup')).at(-1).data.data,{display_name:'Synthetic reader'});
  checks.push({capability:state,registration:'continues without attribution'});
 }
 capability='ready';const fail=await post({...form,email:'failed@example.test'});assert.equal(new URL(fail.headers.get('location')).searchParams.get('error'),'signup_rate_limited');
 const event={event_id:crypto.randomUUID(),event:'account_created',properties:context};
 const forged=await fetch(origin+'/api/product-metrics',{method:'POST',headers:{origin,cookie:cookies,'Content-Type':'application/json'},body:JSON.stringify({events:[event]})});assert.equal(forged.status,400);
 const allowed=await fetch(origin+'/api/product-metrics',{method:'POST',headers:{origin,cookie:cookies,'Content-Type':'application/json'},body:JSON.stringify({events:[{...event,event:'paid_arrival'}]})});assert.equal(allowed.status,202);
 checks.push({accountEventForgery:'rejected',paidArrival:'existing bounded collector'});
 const output=new URL('../outputs/paid-conversion-20261128/',import.meta.url);await mkdir(output,{recursive:true});
 await writeFile(new URL('http-proof.json',output),JSON.stringify({at:new Date().toISOString(),environment:'loopback provider simulation, actual app handlers; no hosted email delivery claim',checks,privateValuesLogged:false},null,2));
 console.log(JSON.stringify({passed:true,checks:checks.length,source:'outputs/paid-conversion-20261128/http-proof.json'}));
}finally{await server.close();await new Promise(resolve=>provider.close(resolve));}
