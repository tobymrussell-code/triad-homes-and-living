export const OWNER = 'tobymrussell@gmail.com';
export const ORIGIN = 'https://move.triadhomesandliving.com';
export const LEGACY_ORIGIN = 'https://move.triadhomesliving.com';
export const GUIDE = 'https://triadhomesandliving.com/guides/moving-to-the-triad-checklist/';
export const PREAPPROVED = 'Yes, already preapproved';
export const PREAPPROVAL_FIELD = 'buyer_guide__preapproval_status';
export const LENDER_FIELD = 'buyer_guide__lender_introduction';
export const LEGACY_HOME_SEARCH = 'buyer_guide__custom_home_search_request';
export const CONTACT_CONSENT = 'move_plan_contact_consent';
export const CONTACT_CONSENT_TEXT = 'I agree that Toby Russell may contact me about my personalized Move Plan.';
export const BUDGET_FIELD = 'buyer_guide___maximum_home_budget';
export const BEDROOM_FIELD = 'buyer_guide__minimum_bedrooms';
export const SEARCH_START = 'move_plan_search_start';
export function cleanShortlist(items){
 if(!Array.isArray(items)||items.length>12)throw new Error('Add up to 12 properties.');
 const sources=new Set();
 return items.map(item=>{
  if(!item||typeof item!=='object')throw new Error('Check the property details.');
  const address=String(item.address??'').trim();
  const notes=String(item.notes??'').trim();
  const features=String(item.features??'').trim();
  const price=item.price===undefined||item.price===''||item.price===null?null:Number(item.price);
  let source;
  try{source=new URL(String(item.url??''));}catch{throw new Error('Enter a valid HTTPS listing link.');}
  if(source.protocol!=='https:'||source.username||source.password||source.href.length>1000)throw new Error('Enter a valid HTTPS listing link.');
  if(!address||address.length>220||notes.length>600||features.length>180||
    (price!==null&&(!Number.isInteger(price)||price<1||price>50000000)))throw new Error('Check the property address, price and notes.');
  if(sources.has(source.origin+source.pathname))throw new Error('Each listing can be added once.');
  sources.add(source.origin+source.pathname);
  let driveMinutes=null;
  if(item.driveMinutes!==undefined&&item.driveMinutes!==null&&String(item.driveMinutes).trim()!==''){
   driveMinutes=Number(item.driveMinutes);
   if(!Number.isInteger(driveMinutes)||driveMinutes<1||driveMinutes>240)throw new Error('Check the drive time to work.');
  }
  let photo='';
  const rawPhoto=String(item.photo??'').trim();
  if(rawPhoto){
   let pic;
   try{pic=new URL(rawPhoto);}catch{throw new Error('Use an HTTPS photo or a listing page on your site, or leave the photo blank.');}
   if(pic.protocol!=='https:'||pic.username||pic.password||pic.href.length>1000)throw new Error('Use an HTTPS photo or a listing page on your site, or leave the photo blank.');
   if(isListingPortal(pic.href))throw new Error('Portal photos are not shown to buyers. Use your own listing page, or leave the photo blank.');
   if(!isListingImage(pic.href)&&!isOwnListingPage(pic.href))throw new Error('Use a photo from your site, or paste your listing page in the listing link and leave this blank.');
   photo=pic.href;
  }
  const lat=Number(item.lat),lon=Number(item.lon);
  const located=Number.isFinite(lat)&&Number.isFinite(lon)&&lat>=33&&lat<=37&&lon>=-84&&lon<=-75;
  return {address,price,features,notes,url:source.href,...(driveMinutes?{driveMinutes}:{}),...(photo?{photo}:{}),...(located?{lat,lon}:{})};
});
}
export const BUDGET_MIN = 125000;
export const BUDGET_MAX = 1000000;
export const BUDGET_STEP = 25000;
export const BUDGET_UNDER = 'under';
export const BUDGET_OVER = 'over';
export const BUDGET_UNSURE = 'unsure';
export const fields = [
 ['firstname','First name','text'], ['lastname','Last name','text'], ['email','Email','email'], ['phone','Phone (optional)','tel',false],
 ['buyer_guide__area_of_interest','Triad city or area you’re most interested in','text'],
 ['buyer_guide__moving_from','Current state','text',false],
 ['buyer_guide__work_address_or_city','Work address or city','text'],
 ['buyer_guide__maximum_commute_minutes','Maximum one-way commute in minutes','number'],
 ['buyer_guide___everyday_places','Places you visit most','textarea'],
 [BUDGET_FIELD,'Maximum home budget','number'],
 [BEDROOM_FIELD,'Minimum bedrooms','number'],
 ['buyer_guide__home_type','Home type',['Existing single-family home','New construction single-family home','Townhome','Condo','Open to more than one type'],false],
 ['buyer_guide__yard_preference','Yard preference',['Low maintenance or little yard','A good-sized yard','An acre or more','Several acres','Open to different lot sizes'],false],
 ['buyer_guide__main_priority','What matters most?',['A shorter drive to work','Convenience to everyday stops','More home for the money','More yard or land','New construction','A balance of these priorities'],false],
 [PREAPPROVAL_FIELD,'Pre-approval status',[PREAPPROVED,'Not yet','Paying cash'],false],
 [LENDER_FIELD,'Would you like a lender introduction?',['Yes, please introduce me to a lender','No, thank you','Not applicable - preapproved or paying cash'],false],
 ['buyer_guide__moving_timeline','Moving timeline',['Within 3 months','3-6 months','6-12 months','More than a year','Just starting to explore'],false],
 ['buyer_guide__must_haves_and_routine','Anything else about the home or your routine?','textarea',false]
];
export function cleanInput(input) {
 if (input?.[CONTACT_CONSENT] !== 'yes') throw new Error('Please agree that Toby Russell may contact you about your personalized Move Plan.');
 const out = {};
 for (const [key,label,type,required = true] of fields) {
  if (key === LENDER_FIELD && out[PREAPPROVAL_FIELD] === PREAPPROVED) {
   out[key] = '';
   continue;
  }
  let value = String(input[key] ?? '').trim();
  if (value.length > (type === 'textarea' ? 2000 : 300)) throw new Error(`${label} is too long.`);
  if (required && !value) throw new Error(`Please fill in ${label.toLowerCase()}.`);
  if (Array.isArray(type) && value && !type.includes(value)) throw new Error(`Please choose ${label.toLowerCase()}.`);
  const flexibleBudget = key === BUDGET_FIELD && [BUDGET_UNDER,BUDGET_OVER,BUDGET_UNSURE].includes(value);
  if (type === 'number' && !flexibleBudget) {
   const number = Number(value);
   const max = key === BUDGET_FIELD ? 50000000 : key === BEDROOM_FIELD ? 30 : 240;
   const min = key === BEDROOM_FIELD ? 0 : 1;
   if (!Number.isInteger(number) || number < min || number > max) throw new Error(`Please check ${label.toLowerCase()}.`);
   value = String(number);
  }
  out[key] = value;
 }
 out.email = out.email.toLowerCase();
 if (!/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(out.email)) throw new Error('Please enter a valid email.');
 if (out.phone) {
  const digits = out.phone.replace(/\D/g, '').replace(/^1(?=\d{10}$)/,'');
  if (!/^[2-9]\d{2}[2-9]\d{6}$/.test(digits) || /^(\d)\1{9}$/.test(digits) || digits.slice(3,6)==='555') throw new Error('Please enter a valid 10-digit phone number or leave it blank.');
  out.phone = digits;
 }
 if (/^(home|home work|work from home|n\/?a|none)$/i.test(out.buyer_guide__work_address_or_city)) throw new Error('Please enter your work city or street address so Toby can compare routes.');
 const searchStart=String(input[SEARCH_START]??'').trim();
 if(searchStart.length>300)throw new Error('The search starting point is too long.');
 if(searchStart)out[SEARCH_START]=searchStart;
 return out;
}
export const UNPINNED = "Couldn't pin this one, Toby will check it.";
const PLACE_LIMIT = 12;
export function parsePlaces(text) {
 const places = [];
 const seen = new Set();
 for (const line of String(text ?? '').split(/[\n\r;]+/)) {
  for (const piece of line.split(',')) {
   const name = piece.trim().replace(/^[-*•·]\s*/, '');
   if (!name) continue;
   const key = name.toLowerCase();
   if (seen.has(key)) continue;
   seen.add(key);
   places.push(name);
  }
 }
 return {places: places.slice(0, PLACE_LIMIT), omitted: places.slice(PLACE_LIMIT)};
}
export function withNamedStops(trip, rawText) {
 const parsed = parsePlaces(rawText);
 const base = trip || {destinations: []};
 const destinations = [...(base.destinations || [])];
 const foundPlaces = destinations.filter(d => d.kind === 'place' || (!d.kind && (d.input || d.name)));
 const others = destinations.filter(d => d.kind && d.kind !== 'place');
 const used = new Set();
 const match = name => {
  const key = name.toLowerCase();
  const index = foundPlaces.findIndex((place, i) => !used.has(i) && String(place.input || place.name || '').trim().toLowerCase() === key);
  if (index < 0) return null;
  used.add(index);
  return foundPlaces[index];
 };
 const rows = [];
 for (const name of [...parsed.places, ...parsed.omitted]) {
  const found = match(name);
  if (!found || found.unmatched || !Number.isFinite(Number(found.lat))) rows.push({kind: 'place', name, input: name, unmatched: true, label: found?.label || ''});
  else rows.push({...found, kind: 'place', name: found.name || name, input: found.input || name, unmatched: false});
 }
 foundPlaces.forEach((place, index) => { if (!used.has(index)) rows.push(place); });
 return {...base, destinations: [...rows, ...others]};
}
export function buyer(data) {
 const budgetChoice = data[BUDGET_FIELD];
 const budget = budgetChoice === BUDGET_UNDER ? BUDGET_MIN-1 : [BUDGET_OVER,BUDGET_UNSURE].includes(budgetChoice) ? null : Number(budgetChoice);
 return {first:data.firstname, last:data.lastname,email:data.email,city:data.buyer_guide__area_of_interest, work:data.buyer_guide__work_address_or_city,commute:Number(data.buyer_guide__maximum_commute_minutes),budget,budgetChoice,beds:Number(data[BEDROOM_FIELD]),home:data.buyer_guide__home_type||'Open to more than one type',yard:data.buyer_guide__yard_preference||'Open to different lot sizes',priority:data.buyer_guide__main_priority||'A balance of these priorities',places:parsePlaces(data.buyer_guide___everyday_places||'').places,timeline:data.buyer_guide__moving_timeline,preapproval:data[PREAPPROVAL_FIELD],search:data[LEGACY_HOME_SEARCH]||'',lender:data[LENDER_FIELD]||''};
}
export function distance(a,b) {
 const radians = n=>n*Math.PI/180;
 const dlat=radians(b.lat-a.lat),dlon=radians(b.lon-a.lon);
 const v=Math.sin(dlat/2)**2+Math.cos(radians(a.lat))*Math.cos(radians(b.lat))*Math.sin(dlon/2)**2;
 return 3958.8*2*Math.atan2(Math.sqrt(v),Math.sqrt(1-v));
}
export const cityKey = text => text.toLowerCase().replace(/[^a-z]/g,'').replace(/northcarolina$|nc$/,'').replace('winstonsalem','winston');
const PLACE_LABELS = [
 ['winston salem','Winston-Salem'],['high point','High Point'],['rural hall','Rural Hall'],['oak ridge','Oak Ridge'],['bermuda run','Bermuda Run'],
 ['kernersville','Kernersville'],['thomasville','Thomasville'],['lexington','Lexington'],['greensboro','Greensboro'],['archdale','Archdale'],
 ['trinity','Trinity'],['wallburg','Wallburg'],['welcome','Welcome'],['midway','Midway'],['denton','Denton'],['asheboro','Asheboro'],
 ['summerfield','Summerfield'],['clemmons','Clemmons'],['lewisville','Lewisville'],['walkertown','Walkertown'],['jamestown','Jamestown'],['mocksville','Mocksville']
];
export function polishProse(text){
 let out=String(text??'');
 for(const [key,label] of PLACE_LABELS){
  const pattern=key.split(' ').join('[\\s-]+');
  out=out.replace(new RegExp(`\\b${pattern}\\b`,'gi'),label);
 }
 return out;
}
export function displayName(value){
 return String(value??'').trim().replace(/[A-Za-z]+(?:'[A-Za-z]+)?/g,word=>word.charAt(0).toUpperCase()+word.slice(1).toLowerCase());
}
export function displayPlace(value){
 const text=String(value??'').replace(/\s+/g,' ').trim();
 if(!text)return '';
 const known=polishProse(text);
 if(/[A-Z]/.test(text))return known;
 return known.replace(/[A-Za-z]+(?:'[A-Za-z]+)?/g,word=>{
  if(word.toLowerCase()==='nc')return 'NC';
  if(word!==word.toLowerCase())return word;
  return word.charAt(0).toUpperCase()+word.slice(1).toLowerCase();
 });
}
export function openingLine(welcome){
 let text=String(welcome??'').trim().replace(/^(?:hi|hello|hey)\b[^,.\n]*[,.]?\s*/i,'').trim();
 text=polishProse(text).trim();
 if(!text)return '';
 return text.charAt(0).toUpperCase()+text.slice(1);
}
const LISTING_PORTAL=/(^|\.)(zillow|zillowstatic|trulia|redfin|realtor|homes)\.com$/i;
const PHOTO_HOSTS=new Set(['triadhomesandliving.com','www.triadhomesandliving.com','triadhomesliving.com','www.triadhomesliving.com']);
const OWN_LISTING_HOSTS=new Set(['triadhomesandliving.com','www.triadhomesandliving.com','triadhomesliving.com','www.triadhomesliving.com','tobyrussell.northgroupre.com','www.northgroupre.com','northgroupre.com']);
const GENERIC_SITE_IMAGE=/\/assets\/(?:triad-homes-social|toby-headshot|favicon|homesmart|brokerage-logo|equal-housing)/i;
function httpsUrl(url){
 try{
  const parsed=new URL(String(url??'').trim());
  if(parsed.protocol!=='https:'||parsed.username||parsed.password)return null;
  return parsed;
 }catch{return null;}
}
export function isListingPortal(url){
 const parsed=httpsUrl(url);
 return LISTING_PORTAL.test(parsed?parsed.hostname:String(url??''));
}
// Buyer-facing listing links stay on Toby's site, or on a host he configures per plan.
// Portal URLs are kept in the database for his review and are never written into the buyer page.
export function buyerFacingUrl(url,propertySite=''){
 const listing=httpsUrl(url);
 if(!listing||isListingPortal(listing.href))return '';
 const host=listing.hostname.toLowerCase();
 if(OWN_LISTING_HOSTS.has(host))return listing.href;
 const site=httpsUrl(propertySite);
 if(site&&!isListingPortal(site.href)&&host===site.hostname.toLowerCase())return listing.href;
 return '';
}
export function isOwnListingPage(url){
 const parsed=httpsUrl(url);
 return !!parsed&&OWN_LISTING_HOSTS.has(parsed.hostname.toLowerCase());
}
export function isListingImage(url){
 const parsed=httpsUrl(url);
 if(!parsed||isListingPortal(parsed.href)||GENERIC_SITE_IMAGE.test(parsed.pathname))return false;
 const host=parsed.hostname.toLowerCase();
 if(PHOTO_HOSTS.has(host))return /\.(?:jpe?g|png|webp|gif|avif)(?:$|\?)/i.test(parsed.pathname+parsed.search);
 return host.endsWith('.cloudfront.net')&&/\/listingphotos\d*\//i.test(parsed.pathname);
}
export function listingPhoto(url){
 const parsed=httpsUrl(url);
 if(!parsed||isListingPortal(parsed.href)||!PHOTO_HOSTS.has(parsed.hostname.toLowerCase())||!isListingImage(parsed.href))return '';
 return parsed.href;
}
function attrUrl(tag){
 const content=String(tag||'').match(/content\s*=\s*["']([^"']+)["']/i);
 return content?content[1].replace(/&amp;/g,'&').replace(/\\\//g,'/'):'';
}
function absUrl(value,base){
 try{return new URL(String(value||'').replace(/&amp;/g,'&').replace(/\\\//g,'/'),base).href;}catch{return '';}
}
export function extractListingPhoto(html,pageUrl){
 const text=String(html||'');
 if(/Just a moment|cf-mitigated/i.test(text)&&!/og:image/i.test(text))return '';
 const found=[];
 const add=value=>{
  const abs=absUrl(value,pageUrl);
  if(abs&&isListingImage(abs)&&!found.includes(abs))found.push(abs);
 };
 for(const tag of text.match(/<meta\b[^>]*>/gi)||[]){
  if(!/og:image|twitter:image/i.test(tag))continue;
  add(attrUrl(tag));
 }
 for(const match of text.matchAll(/"photo"\s*:\s*"([^"]+)"/gi))add(match[1]);
 for(const match of text.matchAll(/<img\b[^>]*\bsrc\s*=\s*["']([^"']+)["'][^>]*>/gi))add(match[1]);
 return found.find(url=>/\/listingphotos/i.test(url)&&!/\/thumbnails\//i.test(url))||found[0]||'';
}
export function cardImageUrl(photo){
 const own=listingPhoto(photo);
 if(own)return own;
 if(isListingImage(photo))return '/listing-photo?img='+encodeURIComponent(photo);
 return '';
}
const STREET_SKIP=new Set(['drive','dr','road','rd','street','st','avenue','ave','lane','ln','court','ct','circle','cir','boulevard','blvd','way','place','pl','north','south','east','west','winston','salem','kernersville','greensboro','high','point','carolina','the','and']);
export function streetParts(address){
 const text=String(address??'').toLowerCase().replace(/\./g,' ');
 const num=(text.match(/\b\d{2,6}\b/)||[])[0]||'';
 const name=text.replace(/[^a-z0-9\s]/g,' ').split(/\s+/).find(word=>word.length>3&&word!==num&&!STREET_SKIP.has(word))||'';
 return {num,name};
}
export function htmlMentionsAddress(html,address){
 const {num,name}=streetParts(address);
 if(!num||!name)return false;
 const text=String(html??'').toLowerCase();
 return text.includes(num)&&text.includes(name);
}
export function mlsPhotoUrl(mlsId){
 if(!/^\d{5,10}$/.test(String(mlsId??'')))return '';
 return `https://d36xftgacqn2p.cloudfront.net/listingphotos104/${mlsId}-1.jpg`;
}
export function mlsIdFromUrl(url){
 const match=String(url??'').match(/\/property\/104-(\d{5,10})(?:-|$)/i);
 return match?match[1]:'';
}
export function photoFromListingHtml(html,pageUrl,address=''){
 const text=String(html||'');
 if(/Just a moment|cf-mitigated/i.test(text)&&!/og:image/i.test(text))return '';
 if(address&&!htmlMentionsAddress(text,address))return '';
 if(address){
  const {num,name}=streetParts(address);
  const lower=text.toLowerCase();
  let from=0;
  while(from<lower.length){
   const at=lower.indexOf(num,from);
   if(at<0)break;
   const slice=text.slice(Math.max(0,at-2500),at+2500);
   if(slice.toLowerCase().includes(name)){
    const near=extractListingPhoto(slice,pageUrl);
    if(near)return near;
    const nearby=slice.match(/\/property\/104-(\d{5,10})-/i);
    if(nearby)return mlsPhotoUrl(nearby[1]);
   }
   from=at+num.length;
  }
 }
 const ids=[...new Set([...text.matchAll(/\/property\/104-(\d{5,10})-/gi)].map(match=>match[1]))];
 if(ids.length===1)return mlsPhotoUrl(ids[0]);
 if(!address)return extractListingPhoto(text,pageUrl);
 const title=(text.match(/<title>([^<]*)<\/title>/i)||[])[1]||'';
 const {num,name}=streetParts(address);
 if(num&&name&&title.toLowerCase().includes(num)&&title.toLowerCase().includes(name))return extractListingPhoto(text,pageUrl)||mlsPhotoUrl(ids[0]||'');
 return '';
}
// Homes are picked from $50,000 under the stated maximum to about 4.5% over it.
export function priceBand(budget){
 if(!Number.isFinite(budget)||budget<BUDGET_MIN)return null;
 return {min:budget-50000,max:Math.round(budget*1.045)};
}
export function inPriceBand(price,budget){
 const band=priceBand(budget);
 if(!band)return true;
 if(!(Number(price)>0))return true;
 return price>=band.min&&price<=band.max;
}
export function buyerSearchUrl(propertySite=''){
 const site=httpsUrl(propertySite);
 if(site&&!isListingPortal(site.href))return site.href;
 return 'https://triadhomesandliving.com/search/';
}
export function cityUndecided(city){
 const text=String(city??'').toLowerCase().replace(/[^a-z\s']/g,' ').replace(/\s+/g,' ').trim();
 if(!text)return true;
 if(/^(not sure|not sure yet|unsure|uncertain|open|open to anything|open to suggestions|open to areas|anywhere|any area|any city|no preference|undecided|dont know|don t know|do not know|i don t know|i dont know|idk|tbd|na|n a|none|whatever|flexible|you decide|help me decide)$/.test(text))return true;
 return /\b(not sure|no preference|undecided|dont know|don t know)\b/.test(text);
}
const dollars=n=>'$'+Math.round(Number(n)).toLocaleString('en-US');
export function compareAreas(b){
 const priority=b?.priority;
 return (a,c)=>{
  if(priority==='A shorter drive to work')return a.workRoute.minutes-c.workRoute.minutes||a.price-c.price;
  if(priority==='Convenience to everyday stops')return a.stopMinutes-c.stopMinutes||a.workRoute.minutes-c.workRoute.minutes;
  if(priority==='More yard or land')return c.acres-a.acres||a.price-c.price;
  return a.price-c.price||c.sqft-a.sqft||c.acres-a.acres||a.workRoute.minutes-c.workRoute.minutes;
 };
}
function takeAreas(chosen,pool,count){
 for(const area of pool){
  if(chosen.length>=count)break;
  if(!chosen.includes(area)&&chosen.every(other=>distance(other,area)>=2))chosen.push(area);
 }
}
export function choosePlanAreas(fitting,stretch,b){
 const sort=pool=>[...pool].sort(compareAreas(b));
 if(cityUndecided(b.city)){
  const ranked=sort(fitting).concat(sort(stretch));
  const chosen=[];
  const seen=new Set();
  for(const area of ranked){
   if(chosen.length>=4)break;
   if(chosen.some(other=>distance(other,area)<2))continue;
   const key=cityKey(area.city);
   if(seen.has(key))continue;
   seen.add(key);
   chosen.push(area);
  }
  if(chosen.length<2)takeAreas(chosen,ranked,4);
  return chosen.slice(0,4).map((area,index)=>({...area,label:String.fromCharCode(65+index),group:'Suggested area'}));
 }
 const home=cityKey(b.city);
 const inCity=pool=>pool.filter(area=>cityKey(area.city)===home);
 const elsewhere=pool=>pool.filter(area=>cityKey(area.city)!==home);
 const chosen=[];
 takeAreas(chosen,sort(inCity(fitting)),2);
 if(!chosen.length)takeAreas(chosen,sort(inCity(stretch)),1);
 const before=chosen.length;
 takeAreas(chosen,sort(elsewhere(fitting)),before+1);
 if(chosen.length===before)takeAreas(chosen,sort(elsewhere(stretch)),before+1);
 takeAreas(chosen,sort(fitting),4);
 takeAreas(chosen,sort(stretch),4);
 let markedOther=false;
 return chosen.slice(0,4).map((area,index)=>{
  const other=cityKey(area.city)!==home;
  let group='Your preferred city';
  if(other){group=markedOther?'Nearby option':'Also worth a look';markedOther=true;}
  else if(area.workRoute?.minutes>b.commute)group='Your city, longer drive';
  return {...area,label:String.fromCharCode(65+index),group};
 });
}
export function areaFitReason(area,b,baseline){
 const parts=[];
 const minutes=area.workRoute?.minutes;
 const baseMinutes=baseline?.workRoute?.minutes;
 if(baseline&&Number.isFinite(area.stopMinutes)&&Number.isFinite(baseline.stopMinutes)&&area.stopMinutes+1<baseline.stopMinutes)parts.push('Closer to the stops you named than the other reference home on this plan');
 if(baseline&&Number.isFinite(minutes)&&Number.isFinite(baseMinutes)&&minutes<baseMinutes)parts.push(`Shorter drive to work than the other reference home (${minutes} min versus ${baseMinutes} min)`);
 else if(Number.isFinite(minutes)&&Number.isFinite(Number(b?.commute)))parts.push(minutes<=b.commute?`About ${minutes} minutes to work, inside your ${b.commute}-minute target`:`About ${minutes} minutes to work, past your ${b.commute}-minute target`);
 const nearest=[...(area.stops||[])].filter(stop=>Number.isFinite(stop.minutes)).sort((a,c)=>a.minutes-c.minutes)[0];
 if(nearest)parts.push(`${displayPlace(nearest.label)} is about ${nearest.minutes} minutes away`);
 if(area.price>0&&b?.budget!=null)parts.push(area.price<=b.budget?`${dollars(area.price)} reference home, under your ${dollars(b.budget)} budget`:`${dollars(area.price)} reference home, above your ${dollars(b.budget)} budget`);
 else if(area.price>0)parts.push(`${dollars(area.price)} reference home on file`);
 return parts.length?parts.slice(0,4).join('. ')+'.':'';
}
export function eligible(area,b,now=Date.now()) {
 if (!area.active || !area.source || !Number.isFinite(Date.parse(area.checkedAt)) || Date.parse(area.checkedAt)>now+86400000 || now - Date.parse(area.checkedAt)>30*86400000 || !Number.isFinite(area.lat) || !Number.isFinite(area.lon)) return false;
 const band=priceBand(b.budget);
 if (!(area.price>0) || area.beds<b.beds) return false;
 if (band && (area.price<band.min || area.price>band.max)) return false;
 if (!band && b.budget!==null && area.price>b.budget) return false;
 if (!b.home.startsWith('Open') && area.homeType!==b.home && !(area.homeType==='Single-family home' && b.home.includes('single-family'))) return false;
 const minLot = {'A good-sized yard':0.25,'An acre or more':1,'Several acres':3}[b.yard] || 0;
 if (minLot && !(area.acres>=minLot)) return false;
 if (b.yard==='Low maintenance or little yard' && area.acres>0.25) return false;
 return true;
}
export function rankAndChoose(candidates,b) {
 const sorted=[...candidates].sort(compareAreas(b));
 const preferred=sorted.filter(a=>cityKey(a.city)===cityKey(b.city));
 const nearby=sorted.filter(a=>cityKey(a.city)!==cityKey(b.city));
 const chosen=[];
 function take(pool,count) {
  for (const a of pool) {
   if (chosen.length>=count) break;
   if (!chosen.includes(a) && chosen.every(c=>distance(c,a)>=2)) chosen.push(a);
  }
 }
 take(preferred,2);take(nearby,4);take(sorted,4);
 return chosen.map((a,i)=>({...a,label:String.fromCharCode(65+i),group:cityKey(a.city)===cityKey(b.city)?'Your preferred city':'Nearby option'}));
}
export function validateArea(input) {
 const a={...input};
 if (!/^[\w-]{1,80}$/.test(a.id||'')) throw new Error('Use a short area ID with letters, numbers, or hyphens.');
 for (const k of ['title','city','address','source','checkedAt','homeType']) if (typeof a[k]!=='string'||!a[k].trim()||a[k].length>600) throw new Error(`Area needs ${k}.`);
 if (!/^https:\/\//.test(a.source)) throw new Error('Source must be an HTTPS link.');
 if (!Number.isFinite(Date.parse(a.checkedAt))) throw new Error('Set the evidence date.');
 for (const k of ['lat','lon','price','beds','acres','sqft']) if (!Number.isFinite(a[k])) throw new Error(`Area needs a numeric ${k}.`);
 if (a.lat<33||a.lat>37||a.lon< -84||a.lon> -75||a.price<1||a.beds<1||a.acres<0||a.sqft<1) throw new Error('Check the area coordinates and home figures.');
 a.active = a.active===true;
 return a;
}
export function approvalProblems(plan,b) {
 const problems=[];
 if (!plan?.welcome?.trim()) problems.push('Add a personal welcome.');
 if(plan?.tripGuide){
  const {origin,search,commute,destinations}=plan.tripGuide;
  if(!origin||!plan.work)problems.push('Confirm the workplace and distance starting point.');
  if(!search)problems.push('Confirm the buyer’s search area.');
  if(!commute?.path?.coordinates?.length||!Number.isFinite(commute?.miles)||!Number.isFinite(commute?.minutes))problems.push('Calculate the road route from the search area to work.');
  if(!destinations?.some(d=>Number.isFinite(d.miles)))problems.push('Calculate a drive to a regular stop or a recommended area.');
  if(b?.places){
   const pinned=new Set((destinations||[]).filter(d=>d.kind==='place'&&!d.unmatched&&Number.isFinite(Number(d.lat))).map(d=>String(d.input||d.name||'').trim().toLowerCase()));
   for(const name of b.places) if(!pinned.has(name.toLowerCase())) problems.push(`Pin “${name}” before approving. ${UNPINNED}`);
  }
 }else{
  if ((plan?.areas?.length||0)<4) problems.push('Choose at least four supported sample locations.');
  if (!plan?.areas?.some(a=>a.group==='Nearby option')) problems.push('Include a nearby-city option.');
 }
 for (const a of plan?.areas||[]) {
  try{validateArea(a);}catch{problems.push('Check the sample location data.');}
  if(b&&(!eligible(a,b)||a.workRoute?.minutes>b.commute))problems.push('A location no longer fits the buyer’s criteria.');
  if(!a.path?.coordinates?.length||!Number.isFinite(a.workRoute?.minutes)||!Number.isFinite(Date.parse(a.workRoute?.checkedAt)))problems.push('Each location needs a calculated road route.');
  if (!a.note?.trim()||!a.workRoute?.minutes||!a.source||!a.checkedAt||Date.now()-Date.parse(a.checkedAt)>30*86400000) problems.push(`Refresh the evidence and route for ${a.title}.`);
 }
 for(let i=0;i<(plan?.areas?.length||0);i++) for(let j=0;j<i;j++) if(distance(plan.areas[i],plan.areas[j])<2) problems.push('Sample locations must be at least two miles apart.');
 if (plan?.warnings?.length) problems.push('Resolve the draft warnings by updating the area data and regenerating, or editing the plan after checking each item.');
 return [...new Set(problems)];
}
