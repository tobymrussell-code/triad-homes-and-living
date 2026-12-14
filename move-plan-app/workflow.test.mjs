import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import worker,{drain,findPhotoByAddress} from './worker.mjs';
import {reviewSummary,planPage} from './views.mjs';
import {generatePlan,locate,localBounds,tightBounds,placeLookupKey,preferNearestPlace,chainQuery,chainLabel,chooseBranches,routeStaysDirect,normalizeLiveHome,pickSpreadHomes,keepClosestDrives} from './engine.mjs';
import {ORIGIN,LEGACY_ORIGIN,fields,eligible,rankAndChoose,approvalProblems,CONTACT_CONSENT,CONTACT_CONSENT_TEXT,PREAPPROVAL_FIELD,PREAPPROVED,LENDER_FIELD,LEGACY_HOME_SEARCH,BUDGET_FIELD,BEDROOM_FIELD,SEARCH_START,buyer,cleanInput,displayName,displayPlace,openingLine,buyerFacingUrl,parsePlaces,withNamedStops,cityUndecided,choosePlanAreas,areaFitReason,cleanShortlist,listingPhoto,extractListingPhoto,cardImageUrl,priceBand,inPriceBand,photoFromListingHtml} from './core.mjs';
class D1 {
 constructor(){this.db=new DatabaseSync(':memory:');this.db.exec(readFileSync(new URL('./schema.sql',import.meta.url),'utf8'));}
 prepare(sql){const db=this.db;let args=[];return {bind(...values){args=values;return this;},async first(){return db.prepare(sql).get(...args)||null;},async all(){return {results:db.prepare(sql).all(...args)};},async run(){const x=db.prepare(sql).run(...args);return {meta:{changes:Number(x.changes)}};}};}
 async batch(statements){this.db.exec('BEGIN');try{const results=[];for(const s of statements)results.push(await s.run());this.db.exec('COMMIT');return results;}catch(e){this.db.exec('ROLLBACK');throw e;}}
}
const sample=Object.fromEntries(fields.map(([k,,type])=>[k,Array.isArray(type)?type[0]:type==='number'?'3':'Test']));
Object.assign(sample,{firstname:'Toby',lastname:'Russell',email:'tobymrussell@gmail.com',phone:'',buyer_guide__area_of_interest:'Lexington, NC',buyer_guide__work_address_or_city:'2 N Main St, Lexington, NC',buyer_guide___maximum_home_budget:'450000',buyer_guide__maximum_commute_minutes:'60',buyer_guide___everyday_places:'Food Lion, Lexington NC',buyer_guide__main_priority:'More home for the money',buyer_guide__home_type:'Existing single-family home',buyer_guide__yard_preference:'Open to different lot sizes'});
sample[CONTACT_CONSENT]='yes';
const seed=[{id:'a',lat:35.82,lon:-80.25,city:'Lexington'},{id:'b',lat:35.87,lon:-80.28,city:'Lexington'},{id:'c',lat:35.88,lon:-80.08,city:'Thomasville'},{id:'d',lat:36.02,lon:-80.21,city:'Winston Salem'}].map(a=>({...a,title:a.id,address:a.id+' NC',price:430000,beds:4,acres:0.5,sqft:2000,homeType:'Existing single-family home',source:'https://www.zillow.com/',checkedAt:new Date().toISOString().slice(0,10),active:true}));
const originalFetch=globalThis.fetch;
test('private access, approval and durable delivery through normal APIs',async()=>{
 const sent=[],pending=[],hubspot=[],env={DB:new D1(),AI:{run:async()=>({response:JSON.stringify({welcome:'Here is your plan.',notes:seed.map(a=>({id:a.id,note:'This example fits your home needs and regular trips.'}))})})},EMAIL:{send:async message=>{sent.push(message);return {messageId:'message-'+sent.length};}}};
 const ctx={waitUntil(p){pending.push(p);}};
 async function scheduled(){await worker.scheduled({},env,ctx);await settle();}
 async function settle(){while(pending.length)await Promise.all(pending.splice(0));}
 async function req(path,data,cookie){return worker.fetch(new Request(ORIGIN+path,{method:data?'POST':'GET',headers:{...(data?{'Content-Type':'application/json',Origin:ORIGIN}:{}),...(cookie?{Cookie:cookie}:{})},body:data?JSON.stringify(data):undefined}),env,ctx);}
 globalThis.fetch=async (url,options)=>{
  if(String(url).includes('api.hsforms.com')){
   hubspot.push(Object.fromEntries(JSON.parse(options.body).fields.map(({name,value})=>[name,value])));
   return Response.json({inlineMessage:'Thanks'});
  }
  const endpoint=new URL(url);
  if(endpoint.pathname.includes('/table/')){
   const rows=endpoint.searchParams.get('sources').split(';');
   const cols=endpoint.searchParams.get('destinations').split(';');
   return Response.json({code:'Ok',durations:rows.map(()=>cols.map((_,i)=>600+i*60)),distances:rows.map(()=>cols.map((_,i)=>9000+i*1000))});
  }
  if(endpoint.pathname.includes('/route/'))return Response.json({code:'Ok',routes:[{duration:600,distance:9000,geometry:{type:'LineString',coordinates:[[-80.25,35.82],[-80.28,35.87]]}}]});
  throw new Error('Unexpected outbound URL '+url);
 };
 try{
  const anchor={lat:36.0998,lon:-80.2441},workplace={lat:36.1199,lon:-80.0737},routeFetch=globalThis.fetch;
  globalThis.fetch=async url=>{
   const endpoint=new URL(url);
   assert.equal(endpoint.hostname,'nominatim.openstreetmap.org');
   assert.equal(endpoint.searchParams.get('limit'),'10');
   return Response.json([
    {lat:'36.0687',lon:'-79.8204',display_name:'The Home Depot, 4425 West Wendover Avenue, Greensboro'},
    {lat:'36.0984',lon:'-80.2422',display_name:'The Home Depot, Winston-Salem'}
   ]);
  };
  const nearest=await locate(new D1(),'home depot',localBounds(anchor),[anchor,workplace]);
  assert.match(nearest.label,/Winston-Salem/);
  assert.ok(Math.abs(nearest.lat-36.0984)<0.001);
  globalThis.fetch=routeFetch;
  for(const a of seed)await env.DB.prepare('INSERT INTO areas VALUES(?,?,?)').bind(a.id,JSON.stringify(a),Date.now()).run();
  const place={lat:35.824,lon:-80.253,label:'2 N Main St Lexington NC',input:sample.buyer_guide__work_address_or_city,approximate:false};
  await env.DB.prepare('INSERT INTO geo_cache VALUES(?,?,?)').bind('geo:'+sample.buyer_guide__work_address_or_city.toLowerCase()+':',JSON.stringify(place),Date.now()+100000).run();
  // Avoid unnecessary external POI lookup in the unit flow.
  const body={...sample,[PREAPPROVAL_FIELD]:PREAPPROVED,[LENDER_FIELD]:'Yes, please introduce me to a lender',[LEGACY_HOME_SEARCH]:'Yes, please set up my customized search',request_key:'request-key-valid-1234'};
  const bounds='-81.35,36.65,-79.25,35.38';
  const city={...place,lat:35.823,lon:-80.252,label:'Lexington, NC',approximate:true};
  async function cachedPlace(q,bounds,point,anchors){
   await env.DB.prepare('INSERT INTO geo_cache VALUES(?,?,?)').bind(placeLookupKey(q,bounds,anchors),JSON.stringify({...point,input:q}),Date.now()+100000).run();
  }
  await cachedPlace('Lexington, NC',bounds,city);
  await cachedPlace('Thomasville, NC',bounds,seed[2]);
  await cachedPlace('Winston Salem, NC',bounds,seed[3]);
  const nearBox=localBounds(city);
  await cachedPlace('Food Lion',nearBox,{...place,lat:35.83,lon:-80.27},[city,place]);
  await cachedPlace('Lexington NC',nearBox,city,[city,place]);
  const bad=new Request(ORIGIN+'/api/intake',{method:'POST',headers:{Origin:'https://bad.example','Content-Type':'application/json'},body:JSON.stringify(body)});
  assert.equal((await worker.fetch(bad,env,ctx)).status,403);
  for(const consent of [undefined,'no',true]){
   const rejected=await req('/api/intake',{...body,[CONTACT_CONSENT]:consent});
   assert.equal(rejected.status,400);
   assert.match((await rejected.json()).error,/may contact you about your personalized Move Plan/);
  }
  assert.equal((await req('/api/intake',{...body,buyer_guide___everyday_places:''})).status,400);
  assert.equal((await env.DB.prepare('SELECT count(*) n FROM leads').first()).n,0);
  assert.equal(sent.length,0);
  let r=await req('/api/intake',body);assert.equal(r.status,201);const result=await r.json();await settle();
  const stored=await env.DB.prepare('SELECT data,created_at FROM leads WHERE id=?').bind(result.id).first();
  assert.deepEqual(JSON.parse(stored.data)[CONTACT_CONSENT],{text:CONTACT_CONSENT_TEXT,acceptedAt:new Date(stored.created_at).toISOString()});
  assert.equal(JSON.parse(stored.data)[LENDER_FIELD],'');
  for(const field of [CONTACT_CONSENT,LENDER_FIELD,LEGACY_HOME_SEARCH])assert.ok(!(field in hubspot[0]));
  assert.equal(hubspot[0][BUDGET_FIELD],'450000');
  const simultaneous=await Promise.all([req('/api/intake',{...body,request_key:'concurrent-request-123'}),req('/api/intake',{...body,request_key:'concurrent-request-123'})]);assert.deepEqual(simultaneous.map(r=>r.status).sort(),[200,201]);await settle();
  const extra=await env.DB.prepare('SELECT id FROM leads WHERE request_key=?').bind('concurrent-request-123').first();await env.DB.prepare('DELETE FROM leads WHERE id=?').bind(extra.id).run();
  const duplicate=await req('/api/intake',body);assert.equal((await duplicate.json()).id,result.id);
  assert.equal((await env.DB.prepare('SELECT count(*) n FROM leads').first()).n,1);
  assert.equal(sent.length,2);assert.equal(sent[0].to,sample.email);
  assert.equal((await req('/api/admin/overview')).status,401);
  assert.ok((await (await req('/move-plan/'+result.id)).text()).includes('Open your private Move Plan'));
  const verifyToken=sent[0].text.match(/#token=([a-f0-9]+)/)[1];
  r=await req('/api/verify',{token:verifyToken});assert.equal(r.status,200);const buyerCookie=r.headers.get('Set-Cookie').split(';')[0];await settle();
  assert.equal((await env.DB.prepare('SELECT status FROM leads WHERE id=?').bind(result.id).first()).status,'NEW');
  await scheduled();
  const lead=await env.DB.prepare('SELECT * FROM leads WHERE id=?').bind(result.id).first();assert.equal(lead.status,'DRAFT');assert.equal(lead.hubspot_status,'confirmed');
  const draft=JSON.parse(lead.plan);
  assert.equal(draft.areas.length,4);assert.equal(draft.warnings.length,0);
  assert.equal(draft.tripGuide.originKind,'work');
  assert.equal(draft.tripGuide.origin.label,place.label);
  assert.equal(draft.tripGuide.search.label,'Lexington, NC');
  assert.equal(draft.tripGuide.commute.miles,5.6);
  assert.equal(draft.tripGuide.destinations.filter(p=>p.kind==='city').length,2);
  assert.ok(draft.tripGuide.destinations.some(p=>p.kind==='city'&&/Thomasville/.test(p.name)));
  assert.ok(!draft.tripGuide.destinations.some(p=>/High Point/.test(p.name||'')));
  assert.ok(draft.tripGuide.destinations.every(p=>Number.isFinite(p.miles)&&Number.isFinite(p.minutes)));
  assert.deepEqual(approvalProblems({...draft,areas:[]},buyer(JSON.parse(lead.data))),[]);
  const guideOnly=await planPage({...lead,plan:JSON.stringify({...draft,areas:[]})}).text();
  assert.match(guideOnly,/Driving distances from your workplace/);
  assert.match(guideOnly,/Drive to work/);
  assert.match(guideOnly,/Food Lion/);
  assert.match(guideOnly,/Best-fit areas/);
  assert.match(guideOnly,/Nothing on this page meets every item you named/);
  assert.match(guideOnly,/Talk to Toby/);
  assert.doesNotMatch(guideOnly,/reference home on file/i);
  assert.doesNotMatch(guideOnly,/Toby checks these/i);
  assert.doesNotMatch(guideOnly,/Thomasville/);
  assert.doesNotMatch(guideOnly,/High Point/);
  assert.doesNotMatch(guideOnly,/Locations worth a closer look/);
  const searchPoint={...city,label:'200 Main Street, Lexington, NC',approximate:false};
  const searchInput='200 Main Street, Lexington, NC';
  await cachedPlace(searchInput,bounds,searchPoint);
  const addressed=await generatePlan(env,{data:JSON.stringify({...JSON.parse(lead.data),[SEARCH_START]:searchInput,[BUDGET_FIELD]:'under'})});
  assert.equal(addressed.areas.length,0);
  assert.equal(addressed.tripGuide.originKind,'search');
  assert.equal(addressed.tripGuide.origin.label,searchPoint.label);
  assert.deepEqual(approvalProblems(addressed,buyer(JSON.parse(lead.data))),[]);
  assert.equal((await req('/api/verify',{token:verifyToken})).status,400);
  assert.equal((await req('/move-plan/'+result.id,undefined,buyerCookie)).status,404);
  await req('/api/admin-login',{});await settle();const adminToken=sent.findLast(s=>s.subject.includes('dashboard')).text.match(/#token=([a-f0-9]+)/)[1];
  r=await req('/api/verify',{token:adminToken});const adminCookie=r.headers.get('Set-Cookie').split(';')[0];
  assert.equal((await req('/api/admin/overview',undefined,adminCookie)).status,200);
  const review=await (await req('/api/admin/lead/'+lead.id,undefined,adminCookie)).json();assert.match(review.reviewHtml,/What this client asked for/);assert.match(review.reviewHtml,/Their personalized Move Plan/);assert.match(review.reviewHtml,/All questionnaire answers/);assert.match(review.reviewHtml,/\$450,000/);assert.match(review.reviewHtml,/Open full buyer page and map/);assert.equal((review.reviewHtml.match(/<article/g)||[]).length,4);
  const escaped=reviewSummary({...lead,data:JSON.stringify({...JSON.parse(lead.data),firstname:'<img src=x onerror=alert(1)>'}),plan:JSON.stringify({...JSON.parse(lead.plan),welcome:'<script>alert(1)</script>'})});assert.ok(!escaped.includes('<script>'));assert.ok(escaped.includes('&lt;script&gt;'));
  assert.equal((await req('/api/admin/area',{...seed[0],id:'new-area'},adminCookie)).status,200);
  assert.equal((await req('/api/admin/city',{id:'lexington',name:'Lexington',guide:'https://triadhomesliving.com/guides/moving-to-lexington-nc/',resources:[{title:'Official city',url:'https://www.lexingtonnc.gov/'}]},adminCookie)).status,200);
  assert.equal((await req('/api/admin/area',{...seed[0],source:'javascript:alert(1)'},adminCookie)).status,400);
  assert.equal((await req('/api/admin/city',{id:'bad',name:'Bad',resources:[{title:'Bad',url:'javascript:alert(1)'}]},adminCookie)).status,400);
  const plan=JSON.parse(lead.plan);
  const draftSave={id:lead.id,revision:1,plan,note:'Looking forward to comparing these with you.'};
  const home={address:'12 Test Street',price:420000,features:'3 bedrooms · 2 bathrooms · 0.4 acre',notes:'Compare the commute.',url:'https://triadhomesandliving.com/homes/12-test-street',driveMinutes:18};
  const portalHome={address:'99 Portal Street',price:440000,features:'3 bedrooms · 0.3 acre',notes:'',url:'https://www.zillow.com/homedetails/secret'};
  assert.equal((await req('/api/admin/save',{...draftSave,shortlist:[{...home,url:'javascript:alert(1)'}]},adminCookie)).status,400);
  assert.equal((await req('/api/admin/save',{...draftSave,shortlist:[home,home]},adminCookie)).status,400);
  assert.equal((await req('/api/admin/save',{...draftSave,propertySite:'https://www.zillow.com/homes/'},adminCookie)).status,400);
  const save=await req('/api/admin/save',{...draftSave,shortlist:[home,portalHome]},adminCookie);
  assert.equal(save.status,200);
  assert.equal((await req('/api/admin/approve',{id:lead.id,revision:1},adminCookie)).status,409);
  const outcomes=await Promise.all([req('/api/admin/approve',{id:lead.id,revision:2,deliverAt:Date.now()+100000},adminCookie),req('/api/admin/approve',{id:lead.id,revision:2,deliverAt:Date.now()+100000},adminCookie)]);
  assert.deepEqual(outcomes.map(r=>r.status).sort(),[200,409]);await settle();
  assert.equal((await env.DB.prepare("SELECT count(*) n FROM outbox WHERE type='plan'").first()).n,1);
  const buyerPage=await req('/move-plan/'+lead.id,undefined,buyerCookie);
  assert.match(buyerPage.headers.get('Content-Security-Policy'),/img-src[^;]+tile\.openstreetmap\.org/);
  const buyerHTML=await buyerPage.text();
  assert.match(buyerHTML,/Best-fit areas/);
  assert.match(buyerHTML,/Homes that match now/);
  assert.match(buyerHTML,/Talk to Toby/);
  assert.doesNotMatch(buyerHTML,/zillow/i);
  assert.doesNotMatch(buyerHTML,/Choose the locations you’d like to explore/);
  assert.ok(buyerHTML.includes('href="/homes/'+lead.id+'">Open your property shortlist'));
  assert.match(buyerHTML,/data-map-focus="all" aria-pressed="true"/);
  assert.doesNotMatch(buyerHTML,/data-map-focus="commute" aria-pressed="true"/);
  assert.ok(buyerHTML.indexOf('id="costs"')<buyerHTML.indexOf('id="homes"'));
  assert.match(buyerHTML,/data-map-focus="destination-0"/);
  const publicShortlist=await (await req('/homes/'+lead.id)).text();
  assert.match(publicShortlist,/Open your private property shortlist/);
  assert.doesNotMatch(publicShortlist,/12 Test Street/);
  const homePage=await req('/homes/'+lead.id,undefined,buyerCookie);
  assert.equal(homePage.status,200);
  const homesHTML=await homePage.text();
  assert.match(homesHTML,/12 Test Street/);
  assert.match(homesHTML,/\$420,000/);
  assert.match(homesHTML,/About 18 min to work/);
  assert.match(homesHTML,/href="https:\/\/triadhomesandliving.com\/homes\/12-test-street"/);
  assert.match(homesHTML,/Ask Toby about this home/);
  assert.doesNotMatch(homesHTML,/zillow/i);
  assert.ok(homesHTML.includes('href="/move-plan/'+lead.id+'">'));
  assert.doesNotMatch(await (await req('/homes/'+'e'.repeat(64),undefined,buyerCookie)).text(),/12 Test Street/);
  await req('/api/resend',{id:lead.id,email:sample.email,view:'homes'});
  await settle();
  const homeToken=sent.at(-1).text.match(/#token=([a-f0-9]+)&view=homes/)[1];
  assert.equal((await (await req('/api/verify',{token:homeToken,view:'homes'})).json()).path,'/homes/'+lead.id);
  assert.ok((await (await req('/move-plan/'+'e'.repeat(64),undefined,buyerCookie)).text()).includes('Open your private Move Plan'));
  await env.DB.prepare("UPDATE outbox SET available_at=0 WHERE type='plan'").run();
  env.EMAIL.send=async()=>{throw new Error('Delivery refused');};await drain(env);
  assert.equal((await env.DB.prepare('SELECT status FROM leads').first()).status,'APPROVED');
  assert.equal((await env.DB.prepare("SELECT state FROM outbox WHERE type='plan'").first()).state,'failed');
  env.EMAIL.send=async m=>{sent.push(m);return {messageId:'plan-sent'};};
  const job=await env.DB.prepare("SELECT id FROM outbox WHERE type='plan'").first();
  await req('/api/admin/retry-delivery',{id:job.id},adminCookie);await settle();
  assert.equal((await env.DB.prepare('SELECT status FROM leads').first()).status,'SENT');
  assert.ok(sent.at(-1).text.includes('Looking forward to comparing these with you.'));
  const planOpen=sent.at(-1).text.match(/#token=([a-f0-9]{64})/);
  assert.ok(planOpen,'plan email includes a one-time open link');
  assert.doesNotMatch(sent.at(-1).text,/confirm your email to open it/i);
  const opened=await req('/api/verify',{token:planOpen[1]});
  assert.equal((await opened.json()).path,'/move-plan/'+lead.id);
  const freshCookie=opened.headers.get('Set-Cookie').split(';')[0];
  assert.equal((await req('/move-plan/'+lead.id,undefined,freshCookie)).status,200);
  assert.match(await (await req('/move-plan/'+'e'.repeat(64),undefined,freshCookie)).text(),/Open your private Move Plan/);
  const failed=await req('/api/intake',{...body,request_key:'failed-generation-1234',buyer_guide__work_address_or_city:'999 Unknown Avenue Lexington NC'});const failedId=(await failed.json()).id;await settle();const ft=sent.findLast(m=>m.subject==='Confirm your email for your Move Plan').text.match(/#token=([a-f0-9]+)/)[1];await req('/api/verify',{token:ft});await scheduled();
  const failedLead=await env.DB.prepare('SELECT status,error FROM leads WHERE id=?').bind(failedId).first();assert.equal(failedLead.status,'DRAFT');assert.ok(failedLead.error);assert.ok(sent.some(m=>m.subject==='Move Plan request needs attention'));
  const legacy=new Request(LEGACY_ORIGIN+'/api/intake',{method:'POST',headers:{Origin:LEGACY_ORIGIN,'Content-Type':'application/json'},body:JSON.stringify(body)});assert.equal((await worker.fetch(legacy,env,ctx)).status,200);
  const crossHost=new Request(LEGACY_ORIGIN+'/api/intake',{method:'POST',headers:{Origin:ORIGIN,'Content-Type':'application/json'},body:JSON.stringify(body)});assert.equal((await worker.fetch(crossHost,env,ctx)).status,403);
 }finally{globalThis.fetch=originalFetch;}
});

test('buyer-facing names, portal links, and nearest place',async()=>{
 assert.equal(displayName('jimmy'),'Jimmy');
 assert.equal(displayPlace('winston salem'),'Winston-Salem');
 assert.equal(displayPlace('winston salem, nc'),'Winston-Salem, NC');
 assert.equal(openingLine('Hi jimmy, here’s a starting point for your move to winston salem.'),'Here’s a starting point for your move to Winston-Salem.');
 assert.equal((openingLine('Hi Jimmy.').match(/Hi/g)||[]).length,0);
 assert.equal(buyerFacingUrl('https://www.zillow.com/homedetails/1'),'');
 assert.equal(buyerFacingUrl('https://triadhomesandliving.com/search/'),'https://triadhomesandliving.com/search/');
 assert.equal(buyerFacingUrl('https://example.com/listing'),'');
 const near=preferNearestPlace([
  {lat:36.0687,lon:-79.8204,label:'The Home Depot, Greensboro'},
  {lat:36.0984,lon:-80.2422,label:'The Home Depot, Winston-Salem'}
 ],[{lat:36.0998,lon:-80.2441},{lat:36.1199,lon:-80.0737}]);
 assert.equal(near.label,'The Home Depot, Winston-Salem');
 const html=await planPage({id:'b'.repeat(64),status:'SENT',data:JSON.stringify({firstname:'jimmy',buyer_guide__area_of_interest:'winston salem',buyer_guide__work_address_or_city:'Kernersville, NC',buyer_guide__maximum_commute_minutes:'15',[BUDGET_FIELD]:'350000',[BEDROOM_FIELD]:'3',buyer_guide___everyday_places:'home depot',buyer_guide__home_type:'Existing single-family home',buyer_guide__yard_preference:'A good-sized yard',move_plan_shortlist:[{address:'1 Example St',price:300000,features:'3 bedrooms · 0.4 acre',url:'https://www.zillow.com/homedetails/secret',driveMinutes:16},{address:'2 Example St',price:320000,features:'3 bedrooms · 0.5 acre',url:'https://triadhomesandliving.com/search/'}]}),plan:JSON.stringify({welcome:'Hi jimmy, here’s a starting point for your move to winston salem.',areas:[{id:'west',label:'A',group:'Your preferred city',title:'West side',city:'Winston-Salem',note:'Fits the yard and the work drive.',price:280000,beds:3,sqft:1500,acres:0.4,address:'1 Ref Rd',lat:36.1,lon:-80.3,source:'https://www.zillow.com/homedetails/ref',workRoute:{minutes:16,miles:10.7},stops:[{label:'home depot',minutes:12}]}],work:{lat:36.12,lon:-80.07,label:'Kernersville, NC'},tripGuide:{originKind:'work',origin:{label:'Kernersville, NC',lat:36.12,lon:-80.07},search:{label:'winston salem',lat:36.1,lon:-80.24},commute:{miles:10.7,minutes:16},destinations:[{kind:'place',name:'home depot',label:'The Home Depot, Winston-Salem',miles:8,minutes:14},{kind:'city',name:'Lexington',label:'Lexington, NC',miles:29,minutes:41},{kind:'city',name:'Thomasville',label:'Thomasville, NC',miles:19,minutes:33},{kind:'city',name:'High Point',label:'High Point, NC',miles:16,minutes:25}]}})}).text();
 assert.match(html,/Hi Jimmy\./);
 assert.equal((html.match(/Hi Jimmy/g)||[]).length,1);
 assert.match(html,/Winston-Salem/);
 assert.doesNotMatch(html,/>winston salem</);
 assert.match(html,/About 1 minute past the 15-minute drive/);
 assert.doesNotMatch(html,/min over your/);
 assert.doesNotMatch(html,/zillow/i);
 assert.match(html,/Ask Toby about this home/);
 assert.match(html,/https:\/\/triadhomesandliving.com\/search\//);
 assert.doesNotMatch(html,/Lexington/);
 assert.doesNotMatch(html,/Thomasville/);
 assert.doesNotMatch(html,/High Point/);
 assert.match(html,/Best-fit areas/);
 assert.match(html,/Homes that match now/);
 assert.match(html,/Talk to Toby/);
 assert.doesNotMatch(html,/Choose the locations you’d like to explore/);
 assert.doesNotMatch(html,/OpenStreetMap road data/);
 assert.equal((html.match(/buyer guide/gi)||[]).length,0);
});
test('optional answers, budget choices and historical data work with plan matching',()=>{
 const optional=['buyer_guide__moving_from','buyer_guide__home_type','buyer_guide__yard_preference','buyer_guide__main_priority','buyer_guide__moving_timeline',PREAPPROVAL_FIELD,LENDER_FIELD];
 const body={...sample};
 for(const key of optional)delete body[key];
 for(const key of optional)assert.equal(cleanInput(body)[key],'');
 assert.throws(()=>cleanInput({...body,[LENDER_FIELD]:'invalid'}),/lender introduction/);
 const blank=buyer(cleanInput({...body,[BUDGET_FIELD]:'unsure',[BEDROOM_FIELD]:'0'}));
 assert.equal(blank.beds,0);
 assert.equal(blank.budget,null);
 assert.equal(blank.home,'Open to more than one type');
 assert.ok(eligible(seed[0],blank));
 assert.ok(eligible(seed[0],buyer(cleanInput({...body,[BUDGET_FIELD]:'over'}))));
 assert.ok(!eligible(seed[0],buyer(cleanInput({...body,[BUDGET_FIELD]:'under'}))));
 assert.equal(buyer({...sample,[BUDGET_FIELD]:'462000',[LEGACY_HOME_SEARCH]:'Yes, please set up my customized search'}).budget,462000);
 const legacyReview=reviewSummary({id:'historical',data:{...sample,[CONTACT_CONSENT]:undefined,[LEGACY_HOME_SEARCH]:'Just the buyer guide for now'}});
 assert.match(legacyReview,/Just the buyer guide for now/);
 assert.match(legacyReview,/Move Plan contact permission<\/dt><dd>Not recorded/);
});
test('named stops stay on the plan, chains use the nearest store, and an unmatched place is flagged',async()=>{
 assert.deepEqual(parsePlaces('Food Lion, Lexington NC').places,['Food Lion','Lexington NC']);
 assert.deepEqual(parsePlaces('home depot\nHarris Teeter, Publix').places,['home depot','Harris Teeter','Publix']);
 assert.equal(chainQuery('home depot','Winston-Salem, NC'),'Home Depot, Winston-Salem, NC');
 assert.equal(chainQuery('walmart','Kernersville, NC'),'Walmart, Kernersville, NC');
 assert.equal(chainLabel('Starbuscks'),'Starbucks');
 assert.equal(chainLabel('harristeeter'),'Harris Teeter');
 assert.equal(chainQuery('Starbuscks','Winston-Salem, NC'),'Starbucks, Winston-Salem, NC');
 const raw='home depot\nHarris Teeter\nPublix';
 const reconciled=withNamedStops({destinations:[{kind:'place',name:'home depot',input:'home depot',lat:36.1,lon:-80.2,label:'The Home Depot'}]},raw);
 assert.deepEqual(reconciled.destinations.filter(stop=>stop.unmatched).map(stop=>stop.name),['Harris Teeter','Publix']);
 const shown=await planPage({id:'c'.repeat(64),status:'DRAFT',data:JSON.stringify({...sample,buyer_guide___everyday_places:raw,buyer_guide__area_of_interest:'Winston-Salem, NC'}),plan:JSON.stringify({welcome:'Here is your plan.',areas:[],work:{lat:36.12,lon:-80.07,label:'Kernersville, NC'},tripGuide:{originKind:'work',origin:{lat:36.12,lon:-80.07,label:'Kernersville, NC'},search:{lat:36.1,lon:-80.24,label:'Winston-Salem, NC'},commute:{miles:10,minutes:16},destinations:[{kind:'place',name:'home depot',input:'home depot',lat:36.1,lon:-80.2,label:'The Home Depot, Winston-Salem',miles:8,minutes:14}]}})}).text();
 assert.match(shown,/home depot/i);
 assert.doesNotMatch(shown,/Toby will check it/);
 assert.doesNotMatch(shown,/Harris Teeter/);
 assert.doesNotMatch(shown,/Publix/);
 const review=reviewSummary({id:'c'.repeat(64),data:{...sample,buyer_guide___everyday_places:raw},plan:{welcome:'Here is your plan.',areas:[],work:{lat:36.12,lon:-80.07,label:'Kernersville'},tripGuide:{originKind:'work',origin:{label:'Kernersville',lat:36.12,lon:-80.07},commute:{miles:10,minutes:16},destinations:[{kind:'place',input:'home depot',name:'home depot',lat:36.1,lon:-80.2,label:'Depot'}]}},note:''});
 assert.match(review,/Stops to correct before approval/);
 assert.match(review,/Couldn(?:'|&#39;)t pin this one, Toby will check it/);
 assert.match(review,/data-place-fix="Harris Teeter"/);
 assert.match(review,/data-place-fix="Publix"/);
 const db=new D1();
 const work={lat:36.12,lon:-80.07,label:'Kernersville, NC',input:'Kernersville, NC',approximate:false};
 const searchPoint={lat:36.1,lon:-80.24,label:'Winston-Salem, NC',input:'Winston-Salem, NC',approximate:true};
 const far={lat:36.068,lon:-79.82,label:'The Home Depot, Greensboro',input:'home depot',approximate:true};
 const near={lat:36.099,lon:-80.25,label:'The Home Depot, Winston-Salem',input:'Home Depot, Winston-Salem, NC',approximate:true};
 const walmart={lat:36.08,lon:-80.26,label:'Walmart, Winston-Salem',input:'walmart',approximate:true};
 const anchors=[searchPoint,work];
 const box=localBounds(searchPoint);
 const tight=tightBounds(searchPoint);
 async function seed(query,bounds,points,value){
  await db.prepare('INSERT INTO geo_cache VALUES(?,?,?)').bind(placeLookupKey(query,bounds,points),JSON.stringify(value),Date.now()+1e8).run();
 }
 await seed('Kernersville, NC','',null,work);
 await seed('Winston-Salem, NC','-81.35,36.65,-79.25,35.38',null,searchPoint);
 await seed('home depot',box,anchors,far);
 await seed('Home Depot, Winston-Salem, NC',tight,anchors,near);
 await seed('Home Depot, Kernersville, NC',tight,anchors,null);
 await seed('Home Depot, Kernersville, NC',box,anchors,null);
 await seed('walmart',box,anchors,walmart);
 for(const query of ['Walmart, Winston-Salem, NC','Walmart, Kernersville, NC']){
  await seed(query,tight,anchors,null);
  await seed(query,box,anchors,null);
 }
 await seed('mystery shop',box,anchors,null);
 const live=[searchPoint];
 const second={lat:36.11,lon:-80.1,label:'The Home Depot, Kernersville',approximate:true};
 const walmartNear={lat:36.105,lon:-80.12,label:'Walmart, Kernersville',approximate:true};
 async function seedList(query,value){
  await db.prepare('INSERT INTO geo_cache VALUES(?,?,?)').bind('list:'+placeLookupKey(query,box,live),JSON.stringify(value),Date.now()+1e8).run();
 }
 await seedList('Home Depot, Winston-Salem, NC',[near,second]);
 await seedList('Home Depot, Kernersville, NC',[second]);
 await seedList('Walmart, Winston-Salem, NC',[walmart,walmartNear]);
 await seedList('Walmart, Kernersville, NC',[walmartNear]);
 for(const point of [near,second,walmart,walmartNear]){
  await db.prepare('INSERT INTO geo_cache VALUES(?,?,?)').bind(`drive:${searchPoint.lon},${searchPoint.lat};${point.lon},${point.lat}`,JSON.stringify({miles:4.2,minutes:9,path:{type:'LineString',coordinates:[[searchPoint.lon,searchPoint.lat],[point.lon,point.lat]]},lat:point.lat,lon:point.lon,label:point.label}),Date.now()+1e8).run();
 }
 const commute={minutes:16,miles:10.7,path:{type:'LineString',coordinates:[[searchPoint.lon,searchPoint.lat],[work.lon,work.lat]]},checkedAt:new Date().toISOString()};
 await db.prepare('INSERT INTO geo_cache VALUES(?,?,?)').bind(`guide-route:${searchPoint.lon},${searchPoint.lat};${work.lon},${work.lat}`,JSON.stringify(commute),Date.now()+1e8).run();
 const matrixKey=`matrix:${work.lon},${work.lat};${near.lon},${near.lat};${walmart.lon},${walmart.lat}`;
 await db.prepare('INSERT INTO geo_cache VALUES(?,?,?)').bind(matrixKey,JSON.stringify({durations:[[600,660]],distances:[[9000,10000]],checkedAt:new Date().toISOString()}),Date.now()+1e8).run();
 const data={...sample,buyer_guide__area_of_interest:'Winston-Salem, NC',buyer_guide__work_address_or_city:'Kernersville, NC',buyer_guide___everyday_places:'home depot\nwalmart\nmystery shop',buyer_guide__maximum_commute_minutes:'40'};
 const env={DB:db,AI:{run:async()=>({response:JSON.stringify({welcome:'Here is your plan.',notes:[]})})}};
 const plan=await generatePlan(env,{data:JSON.stringify(data)});
 const stops=plan.tripGuide.destinations.filter(stop=>stop.kind==='place');
 assert.deepEqual(stops.map(stop=>stop.input),['home depot','walmart','mystery shop']);
 assert.match(stops[0].label,/Winston-Salem/);
 assert.equal(stops[0].unmatched,false);
 assert.equal(stops[2].unmatched,true);
 assert.ok(plan.warnings.some(warning=>/mystery shop/i.test(warning)&&/pin/i.test(warning)));
 assert.ok(approvalProblems(plan,buyer(data)).some(problem=>/mystery shop/i.test(problem)));
 const html=await planPage({id:'d'.repeat(64),status:'DRAFT',data:JSON.stringify(data),plan:JSON.stringify(plan)}).text();
 assert.match(html,/home depot/i);
 assert.match(html,/walmart/i);
 assert.doesNotMatch(html,/mystery shop/i);
 assert.doesNotMatch(html,/Toby will check it/);
 assert.doesNotMatch(html,/Greensboro/);
});
test('secondary areas, undecided buyers, and listing photos stay on real records',async()=>{
 assert.equal(cityUndecided(''),true);
 assert.equal(cityUndecided('not sure'),true);
 assert.equal(cityUndecided("I'm not sure"),true);
 assert.equal(cityUndecided('open'),true);
 assert.equal(cityUndecided('Winston-Salem, NC'),false);
 const home=(id,city,minutes,stopMinutes,price,lat,lon=-80.2)=>({id,title:city+' reference',city,address:id+' NC',price,beds:3,acres:0.4,sqft:1600,lat,lon,workRoute:{minutes,miles:Math.round(minutes/2)},stopMinutes,stops:[{label:'home depot',minutes:stopMinutes}]});
 const namedBuyer={city:'Winston-Salem',commute:15,budget:350000,priority:'A balance of these priorities',beds:3,home:'Existing single-family home',yard:'A good-sized yard'};
 const named=choosePlanAreas([home('ws','Winston Salem',14,20,300000,36.1,-80.24)],[home('kv','Kernersville',22,8,280000,36.12,-80.08)],namedBuyer);
 assert.equal(named.find(area=>area.city==='Winston Salem').group,'Your preferred city');
 const secondary=named.find(area=>area.group==='Also worth a look');
 assert.equal(secondary.city,'Kernersville');
 const reason=areaFitReason(secondary,namedBuyer,named[0]);
 assert.match(reason,/Closer to the stops you named/);
 assert.match(reason,/past your 15-minute target/);
 assert.match(reason,/\$280,000/);
 assert.doesNotMatch(reason,/median|average price|typical home/i);
 const openAreas=choosePlanAreas([
  home('a','Winston Salem',12,10,290000,36.1),
  home('b','Thomasville',18,14,270000,35.88),
  home('c','Lexington',25,20,260000,35.82)
 ],[],{...namedBuyer,city:'not sure'});
 assert.ok(openAreas.length>=2&&openAreas.length<=4);
 assert.ok(openAreas.every(area=>area.group==='Suggested area'));
 assert.equal(new Set(openAreas.map(area=>area.city)).size,openAreas.length);
 const kept=cleanShortlist([{address:'1 Example',price:280000,features:'3 bedrooms',notes:'',url:'https://triadhomesandliving.com/search/',photo:'https://triadhomesandliving.com/assets/area-winston-salem.webp'}]);
 assert.equal(kept[0].photo,'https://triadhomesandliving.com/assets/area-winston-salem.webp');
 assert.throws(()=>cleanShortlist([{address:'1 Example',price:280000,features:'',notes:'',url:'https://triadhomesandliving.com/a',photo:'https://photos.zillowstatic.com/fp/x.jpg'}]),/Portal photos/);
 assert.equal(listingPhoto('https://www.zillow.com/photo.jpg'),'');
 const areas=named.map((area,index)=>({...area,note:'Reference home on file.',reason:areaFitReason(area,namedBuyer,index?named[0]:null)}));
 const html=await planPage({id:'e'.repeat(64),status:'SENT',data:JSON.stringify({...sample,buyer_guide__area_of_interest:'Winston-Salem',buyer_guide___everyday_places:'home depot',move_plan_shortlist:[{address:'With photo',price:420000,features:'3 bedrooms · 0.4 acre',notes:'',url:'https://triadhomesandliving.com/search/',photo:'https://triadhomesandliving.com/assets/area-winston-salem.webp'},{address:'No photo',price:440000,features:'3 bedrooms',notes:'',url:'https://www.zillow.com/homedetails/secret'}]}),plan:JSON.stringify({welcome:'Here is your plan.',areas,work:{lat:36.12,lon:-80.07,label:'Kernersville'},tripGuide:{originKind:'work',origin:{lat:36.12,lon:-80.07,label:'Kernersville'},search:{lat:36.1,lon:-80.24,label:'Winston-Salem'},commute:{miles:10,minutes:14},destinations:[{kind:'place',name:'home depot',input:'home depot',lat:36.1,lon:-80.22,label:'Home Depot',miles:8,minutes:12}]}})}).text();
 assert.match(html,/Also worth a look/);
 assert.match(html,/Kernersville/);
 assert.match(html,/src="https:\/\/triadhomesandliving.com\/assets\/area-winston-salem.webp"/);
 assert.match(html,/Photo coming/);
 assert.match(html,/Ask Toby about this home/);
 assert.doesNotMatch(html,/zillow/i);
});
test('listing pages yield their main photo and portal images stay off the card',async()=>{
 const page='https://tobyrussell.northgroupre.com/property/104-1238052-170-virginia-dare-drive-lexington-NC-27295';
 const main='https://d36xftgacqn2p.cloudfront.net/listingphotos104/1238052-1.jpg?v=1';
 const html=`<html><head><meta property="og:image" content="${main}"><meta property="og:image" content="https://www.zillow.com/a.jpg"></head><img src="https://d36xftgacqn2p.cloudfront.net/listingphotos104/thumbnails/1238052-1.jpg"><script>"photo":"https://d36xftgacqn2p.cloudfront.net/listingphotos104/999-1.jpg"</script></html>`;
 assert.equal(extractListingPhoto(html,page),main);
 assert.equal(extractListingPhoto('<title>Just a moment...</title><p>cf-mitigated</p>',page),'');
 assert.equal(extractListingPhoto('<meta property="og:image" content="https://triadhomesandliving.com/assets/triad-homes-social.webp">','https://triadhomesandliving.com/search/'),'');
 assert.equal(extractListingPhoto('<p>No photo</p>','https://triadhomesandliving.com/search/'),'');
 assert.match(cardImageUrl(main),/^\/listing-photo\?img=/);
 assert.equal(cardImageUrl('https://triadhomesandliving.com/assets/area-winston-salem.webp'),'https://triadhomesandliving.com/assets/area-winston-salem.webp');
 assert.equal(listingPhoto('https://photos.zillowstatic.com/fp/x.jpg'),'');
 const pageHtml='<html><title>2705 Midpines Drive</title><body><a href="/property/104-1239152-2705-midpines-drive">2705 Midpines Drive</a></body></html>';
 assert.equal(photoFromListingHtml(pageHtml,'https://tobyrussell.northgroupre.com/index.php','2705 Midpines Dr, Winston-Salem, NC 27127'),'https://d36xftgacqn2p.cloudfront.net/listingphotos104/1239152-1.jpg');
 assert.equal(photoFromListingHtml('<title>Just a moment...</title><p>cf-mitigated</p>','https://tobyrussell.northgroupre.com/index.php','2705 Midpines Dr'),'');
 assert.deepEqual(priceBand(350000),{min:300000,max:Math.round(350000*1.045)});
 assert.equal(inPriceBand(189900,350000),false);
 assert.equal(inPriceBand(285000,350000),false);
 assert.equal(inPriceBand(320000,350000),true);
 assert.equal(inPriceBand(365000,350000),true);
 const bandBuyer={budget:350000,beds:3,home:'Existing single-family home',yard:'A good-sized yard',city:'Winston-Salem',priority:'A balance of these priorities'};
 assert.equal(eligible({...seed[0],price:285000,acres:0.4,beds:3},bandBuyer),false);
 assert.equal(eligible({...seed[0],price:320000,acres:0.4,beds:3},bandBuyer),true);
 const branches=chooseBranches([
  {lat:36.07,lon:-79.82,label:'Home Depot, Greensboro'},
  {lat:36.10,lon:-80.22,label:'Home Depot, Winston-Salem'},
  {lat:36.12,lon:-80.08,label:'Home Depot, Kernersville'},
  {lat:36.11,lon:-80.09,label:'Home Depot, Kernersville east'}
 ],'Home Depot',[{lat:36.09,lon:-80.25}],{type:'LineString',coordinates:[[-80.25,36.09],[-80.07,36.12]]},3);
 assert.deepEqual(branches.map(branch=>branch.label),['Home Depot, Winston-Salem']);
 assert.equal(routeStaysDirect({lat:36.1,lon:-80.24},{lat:36.12,lon:-80.31},{type:'LineString',coordinates:[[-80.24,36.1],[-80.28,36.11],[-80.31,36.12]]},6),true);
 assert.equal(routeStaysDirect({lat:36.1,lon:-80.24},{lat:36.12,lon:-80.31},{type:'LineString',coordinates:[[-80.24,36.1],[-80.24,35.95],[-80.35,35.95],[-80.31,36.12]]},14),false);
 const live=normalizeLiveHome({address:'220 Carter Circle',city:'Winston-Salem',zip:'27106',price:347500,beds:3,baths:2,acreage:1.22,footage:1601,location:[-80.3085,36.1212],mlsid:'1239843',image_urls:['https://d36xftgacqn2p.cloudfront.net/listingphotos104/1239843-1.jpg']});
 assert.equal(live.photo.endsWith('1239843-1.jpg'),true);
 assert.equal(eligible(live,{budget:350000,beds:3,home:'Existing single-family home',yard:'A good-sized yard',city:'Winston-Salem'}),true);
 const spread=pickSpreadHomes([
  {city:'Winston-Salem',lat:36.12,lon:-80.31,price:347500,workRoute:{minutes:26}},
  {city:'Winston-Salem',lat:36.121,lon:-80.309,price:340000,workRoute:{minutes:20}},
  {city:'Kernersville',lat:36.12,lon:-80.08,price:331000,workRoute:{minutes:8}}
 ],{city:'Winston-Salem'});
 assert.equal(spread.length,1);
 assert.equal(spread[0].city,'Winston-Salem');
 const clustered=pickSpreadHomes([
  {city:'Winston-Salem',lat:36.15,lon:-80.15,price:354900,workRoute:{minutes:12}},
  {city:'Winston-Salem',lat:36.155,lon:-80.19,price:335000,workRoute:{minutes:14}},
  {city:'Winston-Salem',lat:36.06,lon:-80.14,price:334900,workRoute:{minutes:14}},
  {city:'Winston-Salem',lat:36.10,lon:-80.34,price:347500,workRoute:{minutes:26}}
 ],{city:'Winston-Salem',priority:'A shorter drive to work'});
 assert.equal(clustered.length,2);
 assert.ok(clustered.every(home=>home.lat>36.14));
 assert.deepEqual(keepClosestDrives([{minutes:14,miles:7.1,label:'near'},{minutes:14,miles:7.3,label:'also near'},{minutes:16,miles:8.1,label:'across town'}],3).map(item=>item.label),['near','also near']);
 const bandPage=await planPage({id:'f'.repeat(64),status:'SENT',data:JSON.stringify({...sample,firstname:'jimmy',buyer_guide__area_of_interest:'Winston-Salem',[BUDGET_FIELD]:'350000',buyer_guide___everyday_places:'Starbuscks\nhome depot',move_plan_shortlist:[{address:'2705 Midpines Dr, Winston-Salem, NC 27127',price:285000,features:'3 bedrooms',notes:'',url:'https://www.zillow.com/homedetails/secret',lat:36.06,lon:-80.22},{address:'320 Example Rd, Winston-Salem, NC',price:320000,features:'3 bedrooms',notes:'',url:'https://triadhomesandliving.com/search/',lat:36.08,lon:-80.24,photo:'https://d36xftgacqn2p.cloudfront.net/listingphotos104/1239152-1.jpg'}]}),plan:JSON.stringify({welcome:'Here is your plan.',areas:[],work:{lat:36.12,lon:-80.07,label:'Kernersville'},homePins:[],tripGuide:{originKind:'work',origin:{lat:36.12,lon:-80.07,label:'Kernersville'},search:{lat:36.1,lon:-80.24,label:'Winston-Salem'},commute:{miles:10,minutes:16,path:{type:'LineString',coordinates:[[-80.24,36.1],[-80.07,36.12]]}},destinations:[{kind:'place',name:'home depot',input:'home depot',lat:36.1,lon:-80.22,label:'Home Depot, Winston-Salem',miles:4.2,minutes:9,branches:[{lat:36.1,lon:-80.22,label:'Home Depot, Winston-Salem',miles:4.2,minutes:9,path:{type:'LineString',coordinates:[[-80.24,36.1],[-80.22,36.1]]}},{lat:36.12,lon:-80.08,label:'Home Depot, Kernersville',miles:2.1,minutes:5,path:{type:'LineString',coordinates:[[-80.24,36.1],[-80.08,36.12]]}}]}]}})}).text();
 assert.doesNotMatch(bandPage,/2705 Midpines/);
 assert.doesNotMatch(bandPage,/\$285,000/);
 assert.match(bandPage,/320 Example Rd/);
 assert.match(bandPage,/\$300,000 to \$365,750/);
 assert.match(bandPage,/listing-photo\?img=/);
 assert.match(bandPage,/2 nearby/);
 const namedStops=await planPage({id:'9'.repeat(64),status:'SENT',data:JSON.stringify({...sample,buyer_guide___everyday_places:'harristeeter'}),plan:JSON.stringify({welcome:'Here is your plan.',areas:[],work:{lat:36.12,lon:-80.07,label:'Kernersville'},tripGuide:{originKind:'work',origin:{lat:36.12,lon:-80.07,label:'Kernersville'},search:{lat:36.1,lon:-80.24,label:'Winston-Salem'},commute:{miles:10,minutes:16},destinations:[{kind:'place',name:'harristeeter',input:'harristeeter',lat:36.12,lon:-80.31,label:'Harris Teeter, Whitaker Road',miles:1,minutes:3}]}})}).text();
 assert.match(namedStops,/Harris Teeter/);
 assert.doesNotMatch(namedStops,/harristeeter/);
 assert.match(bandPage,/Map legend/);
 assert.doesNotMatch(bandPage,/zillow/i);
 assert.ok(bandPage.indexOf('id="costs"')<bandPage.indexOf('Homes that match now'));
 const outsideReview=reviewSummary({id:'f'.repeat(64),data:{...sample,[BUDGET_FIELD]:'350000',move_plan_shortlist:[{address:'2705 Midpines Dr',price:285000,url:'https://triadhomesandliving.com/search/'}]},plan:{welcome:'Here',areas:[],tripGuide:{destinations:[]}},note:''});
 assert.match(outsideReview,/Homes outside the search range/);
 assert.match(outsideReview,/2705 Midpines Dr/);
});
test('a shortlist address can fill its listing photo without a buyer session',async()=>{
 const original=globalThis.fetch;
 globalThis.fetch=async url=>{
  const href=String(url);
  if(href.includes('northgroupre.com'))return new Response('<html><title>2705 Midpines Drive</title><a href="/property/104-1239152-2705-midpines-drive">2705 Midpines Drive, Winston-Salem</a></html>',{headers:{'content-type':'text/html'}});
  if(href.includes('listingphotos104/1239152'))return new Response(Uint8Array.from([0xff,0xd8,0xff]),{status:200,headers:{'content-type':'image/jpeg'}});
  throw new Error('Unexpected '+href);
 };
 try{
  const photo=await findPhotoByAddress(new D1(),'2705 Midpines Dr, Winston-Salem, NC 27127');
  assert.equal(photo,'https://d36xftgacqn2p.cloudfront.net/listingphotos104/1239152-1.jpg');
  const img=await worker.fetch(new Request(ORIGIN+'/listing-photo?img='+encodeURIComponent(photo)),{DB:new D1()},{waitUntil(){}});
  assert.equal(img.status,200);
  assert.match(img.headers.get('content-type'),/image\/jpeg/);
 }finally{globalThis.fetch=original;}
});
test('stale evidence, budget, yard and separation prevent unsupported matches',()=>{
 const b={budget:400000,beds:3,home:'Existing single-family home',yard:'An acre or more',city:'Lexington',priority:'A shorter drive to work'};
 assert.equal(eligible(seed[0],b),false);
 assert.equal(eligible({...seed[0],acres:2,checkedAt:'2020-01-01'},b),false);
 const c=seed.map((a,i)=>({...a,workRoute:{minutes:20-i},stopMinutes:10}));
 const chosen=rankAndChoose([...c,{...c[0],id:'too-close'}],b);assert.equal(chosen.length,4);assert.equal(chosen.filter(x=>x.id==='too-close').length,0);
 assert.ok(approvalProblems({welcome:'Hello',areas:[]}).length);
});
