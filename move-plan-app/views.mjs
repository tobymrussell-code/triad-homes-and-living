import {fields,GUIDE,OWNER,buyer,PREAPPROVED,PREAPPROVAL_FIELD,LENDER_FIELD,LEGACY_HOME_SEARCH,CONTACT_CONSENT,CONTACT_CONSENT_TEXT,BUDGET_FIELD,BUDGET_MIN,BUDGET_MAX,BUDGET_STEP,BUDGET_UNDER,BUDGET_OVER,BUDGET_UNSURE,BEDROOM_FIELD,SEARCH_START} from './core.mjs';
export const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safeURL=url=>typeof url==='string'&&/^https:\/\//.test(url)?esc(url):GUIDE;
const link=(url,label)=>`<a href="${safeURL(url)}" target="_blank" rel="noopener">${esc(label)} ↗</a>`;
const money=n=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0}).format(n);
const budgetOptions=[
 ...Array.from({length:(BUDGET_MAX-BUDGET_MIN)/BUDGET_STEP+1},(_,i)=>{
  const amount=BUDGET_MIN+i*BUDGET_STEP;
  return [String(amount),money(amount)];
 }),
 [BUDGET_UNDER,`Under ${money(BUDGET_MIN)}`],
 [BUDGET_OVER,`Over ${money(BUDGET_MAX)}`],
 [BUDGET_UNSURE,'Not sure yet']
];
const bedroomOptions=[['0','No minimum'],...Array.from({length:10},(_,i)=>[String(i+1),String(i+1)])];
const budgetDescription=b=>{
 if ([BUDGET_UNDER,BUDGET_OVER,BUDGET_UNSURE].includes(b.budgetChoice)) return budgetOptions.find(([value])=>value===b.budgetChoice)[1];
 return 'Up to '+money(b.budget);
};
const bedroomDescription=b=>b.beds?`${b.beds}+ bedrooms`:'No minimum bedrooms';
export function page(title,body,status=200){return new Response(`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>${esc(title)} | Toby Russell</title><link rel="icon" href="https://triadhomesandliving.com/assets/favicon.svg"><style>
:root{--navy:#102341;--ink:#243330;--paper:#fbfaf6;--gold:#bd9135;--muted:#596660;--line:#d9d8cd}*{box-sizing:border-box}body{margin:0;background:var(--paper);color:var(--ink);font:17px/1.7 system-ui,sans-serif}header{background:var(--navy);color:#fff;padding:21px max(5vw,24px);display:flex;gap:20px;justify-content:space-between;align-items:center}header strong{font:30px Georgia,serif}header small{display:block;font-size:10px;letter-spacing:.14em}header a{color:white;font-size:14px}main{max-width:1180px;margin:auto;padding:42px 25px 70px}h1,h2,h3{font-family:Georgia,serif;line-height:1.15;font-weight:500}h1{font-size:clamp(2.2rem,5vw,3.6rem);margin:12px 0 20px}h2{font-size:2rem}h3{font-size:1.5rem}.eyebrow{font:700 11px/1.6 system-ui,sans-serif;letter-spacing:.15em;text-transform:uppercase;color:var(--muted)}.panel{background:white;border:1px solid var(--line);border-top:3px solid var(--gold);padding:clamp(20px,4vw,38px);margin:24px 0}.narrow{max-width:700px;margin:25px auto}.intro{display:grid;grid-template-columns:1fr 1fr;gap:38px;align-items:center}.intro p{max-width:580px}.video{aspect-ratio:16/9;background:var(--navy)}iframe{width:100%;height:100%;border:0}.form-grid{display:grid;grid-template-columns:1fr 1fr;gap:22px}label{display:block;font-size:15px;font-weight:650}input,select,textarea{display:block;width:100%;margin-top:7px;padding:12px;border:1px solid #79877f;border-radius:3px;background:white;color:var(--ink);font:16px/1.5 system-ui,sans-serif}textarea{min-height:110px}input[type=checkbox]{width:auto;display:inline}.full{grid-column:1/-1}.note,figcaption{font-size:14px;color:var(--muted)}button,.button{display:inline-flex;align-items:center;justify-content:center;background:var(--navy);color:white;padding:13px 21px;min-height:48px;border:1px solid var(--navy);border-radius:3px;text-decoration:none;font:650 15px/1.5 system-ui,sans-serif;cursor:pointer}button:hover,.button:hover{background:#254461}button:disabled{opacity:.6;cursor:wait}a{color:inherit;text-underline-offset:4px}.actions{display:flex;gap:14px;flex-wrap:wrap;align-items:center;margin-top:22px}.secondary{background:transparent;color:var(--navy)}.error,.warnings{padding:16px;border-left:3px solid #a54d24;background:#fff3e9}.success{padding:16px;background:#edf5ed}.trap{position:absolute;left:-10000px}footer{background:var(--navy);padding:28px;color:white;font-size:13px}.author{display:flex;gap:20px;align-items:center}.author img{width:95px;height:95px;object-fit:cover;border-radius:50%}.pill{display:inline-block;padding:4px 10px;background:#ede9dc;border-radius:4px;font-size:13px}.cards{display:grid;grid-template-columns:1fr 1fr;gap:23px}.cards .panel{margin:0}dl{display:grid;grid-template-columns:1fr 1fr;gap:10px}dt{font-weight:650}dd{margin:0}.map{height:570px;border:1px solid var(--line);background:#f0eee5}.legend{display:flex;flex-wrap:wrap;gap:10px;margin:16px 0}.legend span{border:2px solid var(--navy);padding:8px 12px;background:white}.marker{width:46px;height:46px;border:3px solid white;box-shadow:0 2px 8px #0008;border-radius:50%;display:grid;place-items:center;color:white;font:bold 19px system-ui}.maplibregl-popup-content{color:var(--ink);font:14px/1.5 system-ui,sans-serif;padding:15px!important;max-width:250px}.table-wrap{overflow:auto}table{width:100%;border-collapse:collapse;font-size:14px}td,th{text-align:left;border-bottom:1px solid var(--line);padding:12px;vertical-align:top}.tabs{display:flex;gap:10px;flex-wrap:wrap}pre{white-space:pre-wrap}.json-editor{min-height:340px;font:14px/1.6 monospace}.admin-grid{display:grid;grid-template-columns:250px minmax(0,1fr);gap:25px}.lead-button{width:100%;text-align:left;justify-content:flex-start;flex-direction:column;align-items:flex-start;margin-bottom:8px}.admin-edit{margin-top:20px}.review-needs{display:grid;grid-template-columns:1fr 1fr;gap:14px 22px}.review-needs>div{min-width:0;overflow-wrap:anywhere}.review-needs dd{font-size:15px}.review-locations .panel{padding:22px}.review-summary h4{font:600 21px/1.3 Georgia,serif;margin:12px 0}.review-answers{margin:26px 0}.lead-button[aria-current=true]{outline:3px solid var(--gold)}summary{cursor:pointer}#message:empty{display:none}[hidden]{display:none!important}:focus-visible{outline:3px solid var(--gold);outline-offset:4px}@media(max-width:760px){.intro,.form-grid,.cards,.admin-grid{grid-template-columns:1fr}.map{height:440px}header{align-items:flex-start}header strong{font-size:24px}.form-grid{gap:20px}.review-needs{grid-template-columns:1fr}main{padding-inline:18px}.author{align-items:flex-start}.author img{width:75px;height:75px}dl{grid-template-columns:1fr}dd{margin-bottom:12px}}
#intake input::placeholder,#intake textarea::placeholder,#intake select:has(option[value=""]:checked){color:var(--muted);opacity:1}
#intake select option{color:var(--ink)}
#intake .contact-consent{display:flex;align-items:baseline;gap:.65rem;margin:1.25rem 0;cursor:pointer}
#intake .contact-consent input{width:auto;margin:0}
.journey-summary{display:flex;justify-content:space-between;align-items:center;gap:1rem;flex-wrap:wrap;padding:14px 18px;background:#edf3fc;border-left:4px solid #2357b5;border-radius:5px}.journey-summary p{margin:0}.journey-summary strong{font-size:1.65rem;line-height:1.25;color:var(--navy)}
.travel-distances th,.travel-distances td{vertical-align:top}.travel-distances small{display:block;color:var(--muted);font-weight:normal}
#plan-map .marker{padding:0;margin:0;border:2px solid white;box-shadow:0 2px 7px #10234166}
[data-map-focus][aria-pressed="true"]{outline:2px solid var(--gold);outline-offset:2px}
.journey-map{display:grid;grid-template-columns:250px minmax(0,1fr);gap:18px;margin:1.25rem 0}
.map-stage{min-width:0}.map-stage #plan-map{height:520px;overflow:hidden;border-radius:10px;border:1px solid var(--line);background:#eaece5}
.map-stage #map-status{min-height:1.6rem;margin:6px 0 0}
.map-options{max-height:520px;overflow:auto;padding:10px 12px 14px;background:var(--paper);border:1px solid var(--line);border-radius:10px}
.map-group{margin:0 0 14px}.map-group h3{font:700 .85rem/1.4 system-ui;margin:8px 6px;color:var(--muted)}
.map-group button{display:block;width:100%;margin:4px 0;padding:9px 10px;text-align:left;border:1px solid transparent;background:white;color:var(--navy);border-radius:6px;line-height:1.25}
.map-group button strong,.map-group button small{display:block}.map-group button small{margin-top:4px;color:var(--muted);overflow-wrap:anywhere}
.map-group button[aria-pressed="true"]{background:#e6edf8;border-color:#5279a9;outline:0}
.map-group button:focus-visible{outline:2px solid var(--navy);outline-offset:2px}
#plan-map .marker[hidden]{display:none}#plan-map .marker{width:auto;min-width:32px;height:32px;padding:0 8px;border-radius:16px;font-size:12px;white-space:nowrap}
.property-intro{max-width:800px;margin:0 0 2rem}.property-intro .eyebrow{margin:1.5rem 0 0}
.property-list{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,340px),1fr));gap:1rem}
.property-card{padding:1.35rem;border:1px solid var(--line);border-top:3px solid var(--gold);background:white}
.property-card-top{display:flex;gap:1rem;justify-content:space-between;align-items:baseline;flex-wrap:wrap}.property-card h2{font-size:1.45rem;margin:0}
.property-facts{color:var(--muted);margin:.65rem 0}
.shortlist-edit-row{margin:1rem 0;padding:1rem;border:1px solid var(--line)}
@media(max-width:760px){.journey-map{grid-template-columns:1fr;gap:8px}.map-stage #plan-map{height:365px}.map-options{max-height:240px}.map-group button{min-height:44px}}
</style><script src="/app.js?v=20261212-private-shortlist" defer></script></head><body><header><div><strong>Toby Russell</strong><small>REALTOR® · TRIAD HOMES &amp; LIVING</small></div><a href="${GUIDE}">Read the Triad moving checklist ↗</a></header><main>${body}</main><footer>Toby Russell, REALTOR® · HomeSmart · NC License 305135 · <a href="https://triadhomesandliving.com/privacy/">Privacy</a> · <a href="mailto:${OWNER}">Email Toby</a></footer></body></html>`,{status,headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'}});}
function field([name,label,type,required=true],city){
 const places=name==='buyer_guide___everyday_places';
 const example='Starbucks, Home Depot, Harris Teeter, Publix';
 const help=places?`Separate places with commas. Example: ${example}. Share up to five places. Include a city or street for a specific location.`:name.includes('work_address')?'Use your exact workplace address when possible. A city gives a broader starting point.':name===SEARCH_START?'Include a city. Leave this blank to measure everyday stops and other cities from work.':'';
 const placeholders={firstname:'e.g. Alex',lastname:'e.g. Morgan',email:'you@example.com',phone:'(336) 555-0147',buyer_guide__area_of_interest:'e.g. Thomasville, NC',[SEARCH_START]:'e.g. Downtown Thomasville, NC',buyer_guide__moving_from:'e.g. Virginia',buyer_guide__work_address_or_city:'e.g. Winston-Salem, NC',buyer_guide__maximum_commute_minutes:'e.g. 30',buyer_guide___everyday_places:example};
 const attributes=`name="${name}"${required?' required':''}${help?` aria-describedby="${name}-help"`:''}`;
 const placeholder=placeholders[name]?` placeholder="${esc(placeholders[name])}"`:'';
 const options=name===BUDGET_FIELD?budgetOptions:name===BEDROOM_FIELD?bedroomOptions:Array.isArray(type)?type.map(value=>[value,value]):null;
 const prompt=name===BUDGET_FIELD?'Choose your maximum budget':name===BEDROOM_FIELD?'Choose minimum bedrooms':'Choose one';
 let input;
 if(options)input=`<select ${attributes}><option value="">${prompt}</option>${options.map(([value,option])=>`<option value="${esc(value)}">${esc(option)}</option>`).join('')}</select>`;
 else if(type==='textarea')input=`<textarea ${attributes} maxlength="2000"${placeholder}></textarea>`;
 else input=`<input ${attributes} type="${type}" ${type==='number'?'min="1" step="1"':''} maxlength="300" ${name.includes('area_of_interest')?`value="${esc(city)}"`:''}${placeholder} autocomplete="${{firstname:'given-name',lastname:'family-name',email:'email',phone:'tel'}[name]||'off'}">`;
 return `<div class="${type==='textarea'?'full':''}"${name===LENDER_FIELD?' id="lender-introduction"':''}><label>${esc(label)}${required?' *':''}${input}</label>${help?`<p class="note" id="${name}-help">${esc(help)}</p>`:''}</div>`;
}
export function formPage(city){return page('Build your personalized Move Plan',`<section class="intro"><div><p class="eyebrow">LET’S MAKE THE MAP USEFUL</p><h1>Your everyday life. Your next home.</h1><p>Tell me where you work, the places you visit most, and what you want in a home. I’ll compare supported sample locations and prepare a Move Plan for your review.</p><p class="note">After you submit, confirm your email. I aim to send your plan by the next day, after I’ve checked it.</p></div><div class="video"><iframe referrerpolicy="strict-origin-when-cross-origin" src="https://www.youtube-nocookie.com/embed/hAFA-852miI" title="A welcome from Toby Russell" allow="encrypted-media; picture-in-picture" allowfullscreen></iframe></div></section><section class="panel" id="questionnaire"><h2>Your Move Plan questionnaire</h2><p class="note">Required questions have an asterisk. Your answers are saved securely and sent to Toby through HubSpot.</p><form id="intake"><div class="trap" aria-hidden="true"><label>Website<input name="website" tabindex="-1" autocomplete="off"></label></div><div class="form-grid">${fields.flatMap(f=>[field(f,city),...(f[0]==='buyer_guide__area_of_interest'?[field([SEARCH_START,'Specific address or neighborhood you’re considering','text',false],city)]:[])]).join('')}</div><p class="note">A lender introduction request goes to Toby. Please keep sensitive financial documents out of this form.</p><label class="contact-consent"><input type="checkbox" name="${CONTACT_CONSENT}" value="yes" required><span>${esc(CONTACT_CONSENT_TEXT)} *</span></label><button type="submit">Build my personalized Move Plan</button><p id="message" role="status"></p></form></section>`);}
export function thanksPage(id,verified){return page('Thanks for sharing your plans',`<section class="intro"><div class="video"><iframe referrerpolicy="strict-origin-when-cross-origin" src="https://www.youtube-nocookie.com/embed/piwQ1bwLfo0" title="A thank-you message from Toby Russell" allow="encrypted-media; picture-in-picture" allowfullscreen></iframe></div><div><p class="eyebrow">YOUR NEXT STEP</p><h1>Thanks for sharing your plans!</h1><p>${verified?'Your email is confirmed. I’ll review your personalized Move Plan before I send it.':'Check your email for a confirmation button. That lets me prepare and share your private Move Plan.'}</p><p>While I work on your plan, use my Triad moving checklist to get ready.</p><a class="button" href="${GUIDE}">Read the Triad moving checklist ↗</a><p class="note">My target is the next day. If your criteria need a closer look or a location is unclear, I’ll follow up with you.</p></div></section><section class="panel narrow"><h2>Need a fresh email link?</h2><form data-resend><input type="hidden" name="id" value="${/^[a-f0-9]{64}$/.test(id)?id:''}"><label>Your email<input name="email" type="email" required></label><button>Send confirmation link</button></form><p id="message" role="status"></p><p><a href="/" data-edit>Edit your questionnaire answers</a></p><p class="note">Your last answers can be restored in this browser. Resubmitting creates a fresh request so Toby can review the changes.</p></section>`);}
export function authPage(){return page('Confirm your email',`<section class="panel narrow"><p class="eyebrow">PRIVATE ACCESS</p><h1>Confirm your email</h1><p>Click below to open the request associated with this email link.</p><button id="verify-token">Confirm and continue</button><p id="message" role="status"></p><p><a href="/admin">Toby’s dashboard sign-in</a></p></section>`);}
function directions(origin,destination){
 const location=p=>Number.isFinite(p?.lat)&&Number.isFinite(p?.lon)?p.lat+','+p.lon:p?.address||p?.label||'';
 return `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(location(origin))}&destination=${encodeURIComponent(location(destination))}&travelmode=driving`;
}
const estimate=route=>Number.isFinite(route?.miles)&&Number.isFinite(route?.minutes)?`${route.miles.toFixed(1)} mi · ${route.minutes} min`:'Route unavailable';
function tripSummary(trip,work,maxCommute){
 if(!trip)return '';
 const comparison=Number.isFinite(trip.commute?.minutes)&&Number.isFinite(maxCommute)
  ? trip.commute.minutes>maxCommute
   ? `${trip.commute.minutes-maxCommute} min over your ${maxCommute}-min commute limit`
   : `Within your ${maxCommute}-min commute limit`
  : '';
 return `<div class="journey-summary">
  <div><p class="note">SEARCH AREA TO WORK</p><strong>${estimate(trip.commute)}</strong>${comparison?`<p>${esc(comparison)}</p>`:''}</div>
  ${trip.search&&work?link(directions(trip.search,work),'Open driving directions'):''}
 </div>`;
}
function tripDetails(trip){
 if(!trip)return '';
 const originLabel=trip.originKind==='search'?'Your search starting point':'Your workplace';
 const rows=(trip.destinations||[]).map(p=>`<tr><th scope="row">${esc(p.name)}<small>${esc(p.kind==='city'?'Approximate city center':p.label)}</small></th><td>${estimate(p)}</td><td>${trip.origin?link(directions(trip.origin,p),'Directions'):'—'}</td></tr>`).join('');
 return `<h3>Driving distances from ${originLabel.toLowerCase()}</h3><p class="note">${esc(trip.origin?.label||'Awaiting location match')}</p>
 ${rows?`<div class="table-wrap"><table class="travel-distances"><thead><tr><th scope="col">Destination</th><th scope="col">Drive estimate</th><th scope="col">Map link</th></tr></thead><tbody>${rows}</tbody></table></div>`:'<p>No comparison trips available yet.</p>'}`;
}
function mapOverview(plan,city){
 const trip=plan.tripGuide;
 const option=(id,label,description='',active=false)=>`<button type="button" data-map-focus="${esc(id)}" aria-pressed="${active}"><strong>${esc(label)}</strong>${description?`<small>${esc(description)}</small>`:''}</button>`;
 const groups=['place','city'].map(kind=>{
  const items=(trip?.destinations||[]).map((p,i)=>({...p,i})).filter(p=>p.kind===kind);
  return items.length?`<div class="map-group"><h3>${kind==='place'?'Everyday stops':'Nearby cities'}</h3>${items.map(p=>option('destination-'+p.i,p.name,estimate(p))).join('')}</div>`:'';
 }).join('');
 const homes=plan.areas||[];
 return `<div class="journey-map">
 <aside class="map-options" aria-label="Choose what to show on the map">
 <div class="map-group"><h3>Map views</h3>
 ${trip?.commute?option('commute','Drive to work',estimate(trip.commute),true):''}
 ${option('all','Show all locations','Overview',!trip?.commute)}
 </div>
 <div class="map-group"><h3>Your locations</h3>
 ${plan.work?option('work','Workplace',plan.work.input||plan.work.label):''}
 ${trip?.search?option('search','Search area',city):''}
 </div>
 ${groups}
 ${homes.length?`<div class="map-group"><h3>Reference homes</h3>${homes.map(h=>option('home-'+h.id,h.address,estimate(h.workRoute))).join('')}</div>`:''}
 </aside>
 <div class="map-stage"><div id="plan-map" role="region" aria-label="Interactive driving map"></div><p id="map-status" class="note" role="status">Loading street map…</p></div></div>`;
}

export function shortlistPage(lead){
 const data=JSON.parse(lead.data),b=buyer(data),properties=data.move_plan_shortlist||[];
 const plan=lead.plan?JSON.parse(lead.plan):null;
 const cards=properties.map(home=>`<article class="property-card">
 <div class="property-card-top"><h2>${esc(home.address)}</h2>${home.price?`<strong>${money(home.price)}</strong>`:''}</div>
 ${home.features?`<p class="property-facts">${esc(home.features)}</p>`:''}
 ${home.notes?`<p>${esc(home.notes)}</p>`:''}
 <div class="actions"><a class="button" href="${safeURL(home.url)}" target="_blank" rel="noopener noreferrer">Open listing ↗</a>${plan?.work?link(directions(home,plan.work),'Check drive to work'):''}</div>
 </article>`).join('');
 return page('Your property shortlist',`<section class="property-intro"><a href="/move-plan/${esc(lead.id)}">← Back to your Move Plan</a>
 <p class="eyebrow">TRIAD HOMES &amp; LIVING</p><h1>Your property shortlist</h1><p>Homes selected for your search in ${esc(b.city)}. ${esc(budgetDescription(b))} · ${esc(bedroomDescription(b))}.</p></section>
 ${lead.status==='DRAFT'?'<p class="note">Draft preview for Toby.</p>':''}
 ${cards?`<section class="property-list" aria-label="Selected homes">${cards}</section><p class="note">Open each listing for current price, photos, and availability.</p>`:'<p>No homes have been added to this shortlist yet.</p>'}`);
}

export function planPage(lead,city){
 const data=JSON.parse(lead.data),b=buyer(data),p=JSON.parse(lead.plan),areas=p.areas||[];
 const resources=city?.resources||[];const guide=city?.guide||GUIDE;
 const payload=JSON.stringify({areas,work:p.work,places:p.places||[],alternatives:p.alternatives||[],trip:p.tripGuide}).replace(/</g,'\\u003c');
 return page(`${b.first}’s Move Plan`,`<section class="author"><img src="https://triadhomesandliving.com/assets/toby-headshot-480.webp" alt="Toby Russell, REALTOR®"><div><p class="eyebrow">YOUR PERSONALIZED MOVE PLAN</p><h1>Hi ${esc(b.first)}.</h1><p>${esc(p.welcome)}</p><p class="note">${esc(b.city)} · ${budgetDescription(b)} · ${bedroomDescription(b)} · ${esc(b.home)} · ${esc(b.yard)} · Work trip up to ${b.commute} minutes</p></div></section><div class="actions"><a class="button secondary" href="${safeURL(guide)}">Read your town buyer guide ↗</a>${data.move_plan_shortlist?.length?`<a class="button" href="/homes/${esc(lead.id)}">Open your property shortlist</a>`:''}</div>${lead.status==='DRAFT'?'<p class="warnings">DRAFT · Visible to Toby for review. The buyer’s link opens only after approval.</p>':''}<section class="panel"><h2>Your commute and everyday drives</h2><p>${esc(p.routingNote)}</p>${tripSummary(p.tripGuide,p.work,b.commute)}${mapOverview(p,b.city)}${tripDetails(p.tripGuide)}<noscript><p>Use the directions links on each location card below.</p></noscript><details><summary>Check the matched addresses</summary><ul>${[p.work,...(p.places||[])].filter(Boolean).map(a=>`<li>${esc(a.input)} — ${link('https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(a.label),a.label)}${a.approximate?' · Broad match, confirm the exact entrance':''}</li>`).join('')}</ul></details></section>${areas.length?`<section><h2>Locations worth a closer look</h2><p class="note">These reference homes illustrate locations and home features in the maintained Areas table. Listing details and availability can change. Toby’s MLS search is the next step.</p><div class="cards">${areas.map(a=>`<article class="panel"><span class="pill">${esc(a.label)} · ${esc(a.group)}</span><h3>${esc(a.title)}</h3><p>${esc(a.note)}</p><p><strong>${money(a.price)}</strong> reference price · ${a.beds} bedrooms · ${a.sqft.toLocaleString()} sq. ft. · ${a.acres} acres</p><p>${link('https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(a.address),a.address)}</p><p><strong>About ${a.workRoute.minutes} minutes to work</strong> · ${a.workRoute.miles} road miles</p><p class="note">Calculated ${esc(new Date(a.workRoute.checkedAt).toLocaleDateString('en-US'))} · ${esc(a.workRoute.source)}. ${a.workRoute.approximate?'Work endpoint is approximate.':''}</p><ul>${(a.stops||[]).map(s=>`<li>${esc(s.label)} · ${s.minutes===null?'Route needs checking':'about '+s.minutes+' min'+(Number.isFinite(s.miles)?' · '+s.miles.toFixed(1)+' mi':'')}</li>`).join('')}</ul><div class="actions">${link(directions(a,p.work),'Check the work drive')}${link(a.source,'Reference listing')}</div><p class="note">Reference checked ${esc(a.checkedAt)}${a.schoolDistrict?' · District '+esc(a.schoolDistrict):''}${a.jurisdiction?' · '+esc(a.jurisdiction):''}</p></article>`).join('')}</div></section>`:''}<section class="panel"><h2>Local resources for ${esc(city?.name||b.city)}</h2>${resources.length?`<ul>${resources.map(r=>`<li>${link(r.url,r.title)}</li>`).join('')}</ul>`:'<p>Toby will help confirm the relevant town and county services for the addresses you choose.</p>'}<p>${link(guide,'Full town buyer guide')}</p></section><section class="panel"><h2>Your next steps</h2>${b.preapproval==='Not yet'?`<h3>Start with pre-approval</h3><p>${b.lender.startsWith('Yes')?'You asked for a lender introduction. Reply to Toby to arrange that conversation.':'If you’d like a lender introduction, ask Toby before you start making offers.'}</p>`:''}<h3>Your custom home search</h3><p>${b.search.startsWith('Yes')?'You requested a customized search. Tell Toby which locations you like so he can refine the MLS search.':'Choose the locations you’d like to explore, then ask Toby for a tailored MLS search.'}</p><div class="actions"><a class="button" href="mailto:${OWNER}?subject=${encodeURIComponent('My Move Plan · '+b.first)}">Ask Toby about my home search</a>${city?.bookingUrl?`<a class="button secondary" href="${safeURL(city.bookingUrl)}">Book a call with Toby ↗</a>`:`<a class="button secondary" href="mailto:${OWNER}?subject=${encodeURIComponent('Request a call about my Move Plan')}&amp;body=${encodeURIComponent('Hi Toby, I would like to talk through my Move Plan. A good time to reach me is: \nMy phone number is: \n')}">Request a call with Toby</a>`}</div></section><script type="application/json" id="map-data">${payload}</script><link href="https://unpkg.com/maplibre-gl@5.6.1/dist/maplibre-gl.css" rel="stylesheet"><script src="https://unpkg.com/maplibre-gl@5.6.1/dist/maplibre-gl.js" defer></script><link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"><script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js" defer></script><script src="/map.js?v=20261212-journey-map" defer></script>`);
}
export function reviewSummary(lead){
 const data=typeof lead.data==='string'?JSON.parse(lead.data):lead.data;
 const plan=typeof lead.plan==='string'?JSON.parse(lead.plan):lead.plan;
 const b=buyer(data),areas=plan?.areas||[];
 const displayed={...data,[BUDGET_FIELD]:budgetDescription(b),[BEDROOM_FIELD]:bedroomDescription(b)};
 const answers=fields.map(([key,label])=>[label,displayed[key]]);
 if(data[LEGACY_HOME_SEARCH])answers.push(['Customized home search',data[LEGACY_HOME_SEARCH]]);
 const consent=data[CONTACT_CONSENT];
 answers.push(['Move Plan contact permission',consent?`${consent.text} (Accepted ${consent.acceptedAt})`:'Not recorded']);
 const answerRows=answers.map(([label,value])=>`<div><dt>${esc(label)}</dt><dd>${esc(value||'Not provided')}</dd></div>`).join('');
 const needs=[['Preferred city',b.city],['Search starting point',data[SEARCH_START]||'Workplace for distance comparisons'],['Budget',budgetDescription(b)],['Home needs',bedroomDescription(b)+' · '+b.home],['Yard',b.yard],['Workplace',b.work],['Maximum commute',b.commute+' minutes one way'],['Regular places',data.buyer_guide___everyday_places],['Main priority',b.priority]];
 return `<section class="review-summary" aria-label="Client answers and saved Move Plan"><div class="actions"><a class="button" href="/move-plan/${esc(lead.id)}" target="_blank" rel="noopener">Open full buyer page and map ↗</a></div><p class="note">This is the current saved plan. Delivery status is shown separately. Changes made after delivery create a new draft for approval.</p><h3>What this client asked for</h3><dl class="review-needs">${needs.map(([k,v])=>`<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl><h3>Their personalized Move Plan</h3>${plan?`<p>${esc(plan.welcome||'Welcome needs review.')}</p><p class="note">Prepared ${esc(plan.generatedAt?new Date(plan.generatedAt).toLocaleString('en-US',{timeZone:'America/New_York'}):'date unavailable')} · ${esc(plan.routingNote||'Check route estimates before approval.')}</p>${plan.tripGuide?`<h3>Commute and driving distances</h3>${tripSummary(plan.tripGuide,plan.work,b.commute)}${tripDetails(plan.tripGuide)}`:''}<p><strong>Ranking priority:</strong> ${esc(b.priority)}. The locations below are shown in the saved plan order.</p><div class="review-locations">${areas.map(a=>`<article class="panel"><p class="eyebrow">${esc(a.label)} · ${esc(a.group)}</p><h4>${esc(a.title)} · ${esc(a.city)}</h4><p><strong>Why this fits:</strong> ${esc(a.note||'Needs review.')}</p><div class="table-wrap"><table><thead><tr><th>Client’s answer</th><th>This reference home</th></tr></thead><tbody><tr><td>${budgetDescription(b)}</td><td>${money(a.price)}</td></tr><tr><td>${bedroomDescription(b)}</td><td>${esc(a.beds)} bedrooms · ${esc(a.sqft)} sq. ft.</td></tr><tr><td>${esc(b.home)}</td><td>${esc(a.homeType)}${a.homeType==='Single-family home'&&!b.home.startsWith('Open')?' · Construction status needs checking':''}</td></tr><tr><td>${esc(b.yard)}</td><td>${esc(a.acres)} acres</td></tr><tr><td>Work drive up to ${b.commute} minutes</td><td>${a.workRoute?esc(a.workRoute.minutes)+' min · '+esc(a.workRoute.miles)+' miles':'Not calculated'}</td></tr></tbody></table></div><p>${link('https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(a.address),a.address)}</p>${(a.stops||[]).length?`<p><strong>Their regular stops from here:</strong></p><ul>${a.stops.map(t=>`<li>${esc(t.label)} · ${t.minutes===null?'Route needs checking':esc(t.minutes)+' min'}</li>`).join('')}</ul>`:''}<p>${link(a.source,'View supporting listing')} · Source checked ${esc(a.checkedAt)}</p></article>`).join('')}</div>${!areas.length?'<p class="warnings">There are no matching reference homes in this draft. Review the buyer’s commute and location comparisons above.</p>':''}`:'<p>The plan has not been generated yet. The questionnaire answers are saved below.</p>'}<details open class="review-answers"><summary>All questionnaire answers</summary><dl class="review-needs">${answerRows}</dl></details><h3>Personal note accompanying the plan</h3><p>${esc(lead.note||'No custom note saved. The standard introduction is used.')}</p></section>`;
}
export function adminPage(){return page('Move Plan review dashboard',`<p class="eyebrow">TOBY’S REVIEW DESK</p><h1>Your Move Plans</h1><p>Choose a client to see their questionnaire answers, recommended locations, and the full buyer page with its map. Review drafts here before approving delivery.</p><div class="tabs"><button data-tab="requests">Clients &amp; Move Plans</button><button data-tab="areas">Areas</button><button data-tab="cities">Town resources</button><button data-tab="deliveries">Delivery status</button><button id="logout" class="secondary">Sign out</button></div><p id="message" role="status"></p><section id="admin-content" class="panel" aria-live="polite">Loading your dashboard…</section>`);}
export const clientScript=String.raw`
'use strict';
const $=s=>document.querySelector(s);
function message(text,error=false){const el=$('#message');if(el){el.textContent=text;el.className=error?'error':'success';}}
async function api(path,data){const r=await fetch(path,{method:data?'POST':'GET',headers:data?{'Content-Type':'application/json'}:{},body:data?JSON.stringify(data):undefined});const b=await r.json();if(!r.ok)throw new Error(b.error||'Please try again.');return b;}
async function busy(button,work){button.disabled=true;try{await work();}catch(e){message(e.message,true);}finally{button.disabled=false;}}
const form=$('#intake');
if(form){
 try{const old=JSON.parse(sessionStorage.getItem('move-answers')||'null');if(old&&Date.now()-old.time<3600000)for(const [key,value] of Object.entries(old.fields)){const e=form.elements.namedItem(key);if(e&&e.type!=='checkbox')e.value=value;}}catch{}
 const preapproval=form.elements.namedItem(${JSON.stringify(PREAPPROVAL_FIELD)});
 const lender=form.elements.namedItem(${JSON.stringify(LENDER_FIELD)});
 const lenderGroup=$('#lender-introduction');
 function updateLender(){
  const preapproved=preapproval.value===${JSON.stringify(PREAPPROVED)};
  lenderGroup.hidden=preapproved;
  lender.disabled=preapproved;
  if(preapproved)lender.value='';
 }
 preapproval.addEventListener('change',updateLender);
 addEventListener('pageshow',updateLender);
 updateLender();
 form.addEventListener('submit',event=>{event.preventDefault();busy(form.querySelector('button'),async()=>{const fields=Object.fromEntries(new FormData(form));let key=sessionStorage.getItem('move-request-key');if(!key){key=crypto.randomUUID();sessionStorage.setItem('move-request-key',key);}const b=await api('/api/intake',{...fields,request_key:key});delete fields[${JSON.stringify(CONTACT_CONSENT)}];sessionStorage.setItem('move-answers',JSON.stringify({time:Date.now(),fields}));sessionStorage.removeItem('move-request-key');location.assign('/thanks/'+b.id);});});
}
$('[data-edit]')?.addEventListener('click',()=>sessionStorage.removeItem('move-request-key'));
$('[data-admin-login]')?.addEventListener('click',event=>busy(event.target,async()=>{await api('/api/admin-login',{});message('Check your Gmail for your sign-in button.');}));
$('[data-resend]')?.addEventListener('submit',event=>{event.preventDefault();const f=event.target;busy(f.querySelector('button'),async()=>{await api('/api/resend',Object.fromEntries(new FormData(f)));message('If that email matches this request, a fresh link is on its way.');});});
$('#verify-token')?.addEventListener('click',event=>busy(event.target,async()=>{const params=new URLSearchParams(location.hash.slice(1));const token=params.get('token');if(!token)throw new Error('This link is missing its confirmation code. Request a fresh email.');const b=await api('/api/verify',{token,view:params.get('view')});history.replaceState(null,'','/verify');location.replace(b.path);}));
$('#logout')?.addEventListener('click',async()=>{await api('/api/logout',{});location.reload();});
const admin=$('#admin-content');
let state,currentLead;
function node(tag,text,parent){const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(parent)parent.append(e);return e;}
function button(text,handler,parent){const b=node('button',text,parent);b.type='button';b.addEventListener('click',()=>busy(b,handler));return b;}
async function refresh(tab='requests',id){state=await api('/api/admin/overview');render(tab);if(tab==='requests'&&state.leads.length)await openLead(id||new URLSearchParams(location.search).get('lead')||state.leads[0].id);}
function jsonEditor(value,parent){const e=node('textarea',undefined,parent);e.className='json-editor';e.value=JSON.stringify(value,null,2);e.setAttribute('aria-label','Editable record JSON');return e;}
function render(tab){
 admin.replaceChildren();
 if(tab==='requests'){
  const grid=node('div',undefined,admin);grid.className='admin-grid';const list=node('div',undefined,grid),detail=node('div',undefined,grid);detail.id='lead-detail';
  node('h2','Clients',list);
  if(!state.leads.length)node('p','Your next questionnaire submission will appear here.',list);
  for(const l of state.leads){const b=button(l.data.firstname+' '+l.data.lastname+' · View Move Plan',()=>openLead(l.id),list);b.className='lead-button';b.dataset.leadId=l.id;node('small',l.status+' · '+(l.verified?'Email confirmed':'Awaiting email confirmation'),b);}
  node('p','Choose a request to review its plan.',detail);
 }
 if(tab==='areas'){
  node('h2','Area reference homes',admin);node('p','Keep the source and checked date current. Evidence expires after 30 days. Each price belongs to the reference home shown.',admin);
  const select=node('select',undefined,admin);select.setAttribute('aria-label','Choose area');for(const a of state.areas){const o=node('option',a.title,select);o.value=a.id;}
  const holder=node('div',undefined,admin);
  function editArea(a){
   holder.replaceChildren();const f=node('form',undefined,holder),grid=node('div',undefined,f);grid.className='form-grid';
   const labels={id:'Record ID',title:'Area name',city:'City',address:'Reference home address',lat:'Latitude',lon:'Longitude',price:'Reference asking price',beds:'Bedrooms',acres:'Lot acres',sqft:'Square feet',homeType:'Home type',source:'Listing or market-data source link',checkedAt:'Evidence checked date',schoolDistrict:'School district (only if verified)',jurisdiction:'City or county jurisdiction (only if verified)'};
   for(const [key,label] of Object.entries(labels)){const l=node('label',label,grid);let e;
    if(key==='homeType'){e=node('select',undefined,l);for(const v of ['Single-family home','Existing single-family home','New construction single-family home','Townhome','Condo'])node('option',v,e);}
    else {e=node('input',undefined,l);e.type=['lat','lon','price','beds','acres','sqft'].includes(key)?'number':key==='checkedAt'?'date':key==='source'?'url':'text';if(e.type==='number')e.step='any';}
    e.name=key;e.value=a[key]??'';
   }
   const l=node('label','Use this record for matching ',f),active=node('input',undefined,l);active.type='checkbox';active.checked=!!a.active;
   const noteLabel=node('label','Source notes',f),notes=node('textarea',undefined,noteLabel);notes.value=a.notes||'';
   button('Save area',async()=>{const result=Object.fromEntries(new FormData(f));for(const k of ['lat','lon','price','beds','acres','sqft'])result[k]=Number(result[k]);Object.assign(result,{active:active.checked,notes:notes.value,constructionChecked:result.homeType!=='Single-family home'});await api('/api/admin/area',result);await refresh('areas');message('Area saved. Regenerate affected drafts before approval.');},f);
  }
  select.addEventListener('change',()=>editArea(state.areas.find(a=>a.id===select.value)));editArea(state.areas[0]||{});
  button('Add area',async()=>editArea({id:'new-area',city:'Lexington, NC',checkedAt:new Date().toISOString().slice(0,10),active:false}),admin);
 }
 if(tab==='cities'){
  node('h2','Town resources',admin);node('p','Add the town’s guide, official links and an optional booking page.',admin);
  const select=node('select',undefined,admin);select.setAttribute('aria-label','Choose city');for(const c of state.cities){const o=node('option',c.name,select);o.value=c.id;}
  const holder=node('div',undefined,admin);
  function editCity(c){holder.replaceChildren();const form=node('form',undefined,holder);for(const [key,label]of Object.entries({id:'Town ID',name:'Town name',guide:'Full buyer guide link',bookingUrl:'Call booking link (optional)'})){const l=node('label',label,form),e=node('input',undefined,l);e.name=key;e.value=c[key]||'';}
   const links=node('div',undefined,form);function row(r={}){const line=node('div',undefined,links);line.className='form-grid';for(const [key,label]of Object.entries({title:'Resource name',url:'Official link'})){const l=node('label',label,line),e=node('input',undefined,l);e.name=key;e.value=r[key]||'';e.dataset.resource=key;}}
   (c.resources||[]).forEach(row);button('Add resource link',async()=>row(),form);
   button('Save town',async()=>{const data=Object.fromEntries(new FormData(form));data.resources=[...links.children].map(l=>({title:l.querySelector('[data-resource=title]').value.trim(),url:l.querySelector('[data-resource=url]').value.trim()})).filter(r=>r.title||r.url);await api('/api/admin/city',data);await refresh('cities');message('Town resources saved.');},form);
  }
  select.addEventListener('change',()=>editCity(state.cities.find(c=>c.id===select.value)));editCity(state.cities[0]||{});button('Add town',async()=>editCity({id:'new-town',resources:[]}),admin);
 }
 if(tab==='deliveries'){
  node('h2','Email and HubSpot status',admin);node('p','A failed email needs a review before retrying. A sending state can mean the provider accepted it before confirmation was recorded. Check the provider before any retry.',admin);
  for(const j of state.outbox){const row=node('section',undefined,admin);row.className='panel';const lead=state.leads.find(l=>l.id===j.lead_id);node('strong',(lead?lead.data.firstname+' '+lead.data.lastname+' · ':'')+j.type+' · '+j.state,row);if(j.lead_id)button('View client answers and Move Plan',()=>refresh('requests',j.lead_id),row);node('p',j.error||('Available '+new Date(j.available_at).toLocaleString()),row);if(j.provider_id)node('p','Provider confirmation '+j.provider_id,row);if(j.state==='failed')button('Retry after checking the provider',async()=>{await api('/api/admin/retry-delivery',{id:j.id});await refresh('deliveries');},row);}
 }
}
async function openLead(id){
 currentLead=await api('/api/admin/lead/'+id);const lead=currentLead,p=$('#lead-detail');p.replaceChildren();history.replaceState(null,'','/admin?lead='+encodeURIComponent(id));document.querySelectorAll('[data-lead-id]').forEach(e=>e.setAttribute('aria-current',String(e.dataset.leadId===id)));
 node('h2',lead.data.firstname+' '+lead.data.lastname,p);node('p',lead.email+' · '+lead.status+' · HubSpot '+lead.hubspot_status,p);
 if(lead.error)node('p',lead.error,p).className='warnings';
 p.insertAdjacentHTML('beforeend',lead.reviewHtml); // Server-rendered content escapes all questionnaire and plan strings.
 const edit=node('details',undefined,p);edit.open=lead.status==='DRAFT';node('summary','Edit plan, review checks and schedule delivery',edit);
 if(lead.plan?.warnings?.length){const w=node('div',undefined,edit);w.className='warnings';node('strong','Review before approval',w);for(const warning of lead.plan.warnings)node('p',warning,w);}
 if(!lead.plan){node('p','The draft is being prepared, or needs regeneration. Refresh this request to check progress.',edit);button('Refresh request',()=>openLead(id),edit);}
 const advanced=node('details',undefined,edit);node('summary','Advanced plan data and route corrections',advanced);const editor=jsonEditor(lead.plan||{},advanced);
 const welcomeLabel=node('label','Personal welcome',edit),welcome=node('textarea',undefined,welcomeLabel);welcome.value=lead.plan?.welcome||'';welcome.addEventListener('input',()=>{const o=JSON.parse(editor.value);o.welcome=welcome.value;editor.value=JSON.stringify(o,null,2);});
 for(const area of lead.plan?.areas||[]){const l=node('label',area.label+' · '+area.title+' — why it fits',edit),e=node('textarea',undefined,l);e.value=area.note||'';e.addEventListener('input',()=>{const o=JSON.parse(editor.value);o.areas.find(a=>a.id===area.id).note=e.value;editor.value=JSON.stringify(o,null,2);});}
 if(lead.plan?.warnings?.length)button('Mark listed checks reviewed',async()=>{const o=JSON.parse(editor.value);o.warnings=[];editor.value=JSON.stringify(o,null,2);message('Checks marked reviewed in this editor. Save the draft to record your review. Missing locations or evidence still prevent approval.');},edit);
 const shortlist=node('details',undefined,edit);
 node('summary','Property shortlist',shortlist);
 node('p','Add the homes you want to show on the buyer’s separate shortlist page. Their Move Plan email link gives access to both pages.',shortlist).className='note';
 const propertyRows=node('div',undefined,shortlist);
 function propertyRow(home={}){
  const row=node('fieldset',undefined,propertyRows);row.className='shortlist-edit-row';
  node('legend','Property',row);
  for(const [key,title,type] of [['address','Address','text'],['price','Asking price','number'],['features','Key details','text'],['url','Listing link','url'],['notes','Notes for the buyer','text']]){
   const label=node('label',title,row),input=node('input',undefined,label);
   input.type=type;input.dataset.property=key;input.value=home[key]??'';
  }
  button('Remove property',async()=>row.remove(),row).className='secondary';
 }
 (lead.data.move_plan_shortlist||[]).forEach(propertyRow);
 button('Add property',async()=>{if(propertyRows.children.length<12)propertyRow();},shortlist).className='secondary';
 const shortlistData=()=>[...propertyRows.children].map(row=>Object.fromEntries([...row.querySelectorAll('[data-property]')].map(el=>[el.dataset.property,el.value.trim()]))).filter(home=>Object.values(home).some(Boolean));
 const label=node('label','Personal email note',edit),note=node('textarea',undefined,label);note.value=lead.note||'';note.placeholder='A warm note to send with this buyer’s plan.';
 button('Save draft and note',async()=>{await api('/api/admin/save',{id,revision:currentLead.revision,plan:JSON.parse(editor.value),note:note.value,shortlist:shortlistData()});await openLead(id);message('Draft saved.');},edit);
 button('Regenerate from current area data',async()=>{await api('/api/admin/regenerate',{id,revision:currentLead.revision});message('Generation queued. Refresh this request shortly.');await openLead(id);},edit);
 const when=node('label','Send after approval at',edit),date=node('input',undefined,when);date.type='datetime-local';const target=new Date(Math.max(Date.now()+60000,lead.created_at+86400000));date.value=new Date(target.getTime()-target.getTimezoneOffset()*60000).toISOString().slice(0,16);
 node('p','Save your edits first. Approval sends the saved version at the time above. Choosing the current time sends as soon as the email queue runs.',edit).className='note';
 button('Approve and schedule buyer email',async()=>{if(!confirm('Approve the saved draft and send the buyer’s private link at the selected time?'))return;await api('/api/admin/approve',{id,revision:currentLead.revision,deliverAt:new Date(date.value).getTime()});await openLead(id);message('Approved. The buyer email is scheduled.');},edit);
}
if(admin){document.querySelectorAll('[data-tab]').forEach(b=>b.addEventListener('click',()=>busy(b,()=>refresh(b.dataset.tab))));refresh().catch(e=>message(e.message,true));}
`;
export const mapScript=String.raw`
(()=>{
 const host=document.querySelector('#plan-map'),status=document.querySelector('#map-status');
 if(!host)return;
 const d=JSON.parse(document.querySelector('#map-data').textContent);
 const colors=['#956918','#bf4b30','#187353','#315f9b'];
 const points=[];
 const routes=[];
 function pin(id,location,label,color,name){
  if(location&&Number.isFinite(location.lat)&&Number.isFinite(location.lon))points.push({id,coords:[location.lon,location.lat],label,color,name});
 }
 function addRoute(id,path,color,main=false){
  if(path?.coordinates?.length)routes.push({id,path,color,main});
 }
 pin('work',d.work,'Work','#102341','Workplace · '+d.work?.label);
 if(d.trip){
  pin('search',d.trip.search,'Search area','#075b6e','Search area · '+d.trip.search?.label);
  addRoute('commute',d.trip.commute?.path,'#2357b5',true);
  d.trip.destinations.forEach((p,i)=>pin('destination-'+i,p,p.name,p.kind==='city'?'#38684c':'#713d8f',p.name+' · '+p.label));
 }else{
  d.places.forEach((p,i)=>pin('destination-'+i,p,p.input,'#713d8f',p.input+' · '+p.label));
  d.alternatives.forEach((p,i)=>pin('alternative-'+i,p,p.category||'Nearby stop','#38684c',p.label));
 }
 d.areas.forEach((a,i)=>{
  const color=colors[i%colors.length];
  pin('home-'+a.id,a,a.label,color,a.title+' · '+a.address);
  addRoute('home-'+a.id,a.path,color);
 });
 const buttons=[...document.querySelectorAll('[data-map-focus]')];
 function focus(render){
  const select=id=>{
   buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mapFocus===id)));
   const route=routes.find(r=>r.id===id);
   const point=points.find(p=>p.id===id);
   const context=id==='commute'?['work','search']:route?['work',id]:point?[id]:points.map(p=>p.id);
   const coords=route?.path.coordinates||points.filter(p=>context.includes(p.id)).map(p=>p.coords);
   render(id,coords,context);
   status.textContent=route?'Showing the selected road route.':point?point.name:'Showing all mapped locations. Choose a location to zoom in.';
  };
  buttons.forEach(b=>b.addEventListener('click',()=>select(b.dataset.mapFocus)));
  select(buttons.find(b=>b.getAttribute('aria-pressed')==='true')?.dataset.mapFocus||'all');
 }
 const opacity=(route,id)=>id===route.id?1:0;
 function marker(p){
  const el=document.createElement('button');
  el.type='button';
  el.className='marker';
  el.style.background=p.color;
  el.textContent=p.label.length>24?p.label.slice(0,22)+'…':p.label;
  el.setAttribute('aria-label',p.name);
  const popup=document.createElement('p');
  popup.textContent=p.name;
  return {el,popup};
 }
 try{
  if(!window.maplibregl)throw new Error('Map library unavailable.');
  const map=new maplibregl.Map({container:host,style:'https://tiles.openfreemap.org/styles/liberty',center:[-80.25,35.9],zoom:10});
  map.addControl(new maplibregl.NavigationControl());map.scrollZoom.disable();
  const markers=[];
  for(const p of points){
   const {el,popup}=marker(p);markers.push([p,el]);
   new maplibregl.Marker({element:el}).setLngLat(p.coords).setPopup(new maplibregl.Popup({offset:24}).setDOMContent(popup)).addTo(map);
  }
  map.on('load',()=>{
   for(const r of [...routes].reverse()){
    const id='route-'+r.id;
    map.addSource(id,{type:'geojson',data:{type:'Feature',geometry:r.path}});
    const layout={'line-cap':'round','line-join':'round'};
    map.addLayer({id:id+'-edge',type:'line',source:id,layout,paint:{'line-color':'#fff','line-width':r.main?10:7}});
    map.addLayer({id,type:'line',source:id,layout,paint:{'line-color':r.color,'line-width':r.main?7:4}});
   }
   focus((id,coordinates,visible)=>{
    for(const [p,el] of markers)el.hidden=!visible.includes(p.id);
    for(const r of routes){
     map.setPaintProperty('route-'+r.id,'line-opacity',opacity(r,id));
     map.setPaintProperty('route-'+r.id+'-edge','line-opacity',opacity(r,id));
    }
    if(coordinates.length){
     const bounds=new maplibregl.LngLatBounds();coordinates.forEach(p=>bounds.extend(p));
     map.fitBounds(bounds,{padding:60,maxZoom:14});
    }
   });

  });
  map.on('error',()=>{status.textContent='Some map tiles could not load. You can open the driving directions below.';});
 }catch{fallback();}
 async function fallback(){
  try{
   if(!window.L)throw new Error('Map library unavailable');
   host.replaceChildren();delete host._leaflet_id;
   const map=L.map(host,{preferCanvas:true,scrollWheelZoom:false}).setView([35.85,-80.25],10);
   const tiles=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{
    maxZoom:19,referrerPolicy:'strict-origin-when-cross-origin',
    attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
   }).addTo(map);
   tiles.on('tileerror',()=>{status.textContent='Some street map tiles could not load. Use the driving directions below.';});
   const latlng=([lon,lat])=>[lat,lon];
   const markers=points.map(p=>{
    const {el,popup}=marker(p);
    el.tabIndex=-1;el.setAttribute('aria-hidden','true');
    const markerLayer=L.marker(latlng(p.coords),{title:p.name,alt:p.name,icon:L.divIcon({html:el,className:'',iconSize:null,iconAnchor:[16,16]})}).bindPopup(popup);
    return [p,markerLayer];
   });
   const lines=[...routes].reverse().map(r=>{
    const edge=L.geoJSON(r.path,{style:{color:'#fff',weight:r.main?10:7}}).addTo(map);
    const line=L.geoJSON(r.path,{style:{color:r.color,weight:r.main?7:4}}).addTo(map);
    return [r,edge,line];
   });
   focus((id,coordinates,visible)=>{
    for(const [p,layer] of markers){
     if(visible.includes(p.id))layer.addTo(map);else layer.remove();
    }
    lines.forEach(([r,edge,line])=>{edge.setStyle({opacity:opacity(r,id)});line.setStyle({opacity:opacity(r,id)});});
    if(coordinates.length)map.fitBounds(coordinates.map(latlng),{padding:[45,45],maxZoom:14});
   });
  }catch{status.textContent='Map unavailable. Use the driving directions below.';}
 }
})();
`;
