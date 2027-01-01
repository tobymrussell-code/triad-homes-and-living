const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const site=require('../config/site'),b=require('../config/brokerage'),c=require('../lib/content');
const pages=[...c.pages,...c.guides().map(g=>({...g,url:'/guides/'+g.slug+'/'}))];
const prefix=new URL(site.origin).pathname.replace(/\/$/,'');
function stripPrefix(url){assert(!prefix||url.startsWith(prefix+'/'),'Internal URL lacks project prefix: '+url);return prefix?url.slice(prefix.length):url;}
const titles=new Set(),descs=new Set(),keywords=new Set();let checkedLinks=0,faqPages=0;
const words=t=>String(t).trim().split(/\s+/).filter(Boolean).length;
const typesOf=n=>[].concat(n['@type']||[]);
const quotableFaq=new Set(['/','/about/','/areas/','/buy/','/sell/','/search/',...c.areas.map(a=>`/areas/${a.slug}/`),...['buying-home-north-carolina','due-diligence-fees-nc','buyer-agency-agreements-nc','first-time-home-buyer-nc','closing-costs-north-carolina','home-inspection-north-carolina','north-carolina-buyer-beware','pricing-triad-home','selling-house-needs-repairs-nc','fix-up-house-before-selling','home-staging-tips-nc','selling-inherited-house-davidson-county','cleaning-out-house-before-selling'].map(slug=>`/guides/${slug}/`)]);
assert.equal(new URL(site.origin).hostname,'triadhomesandliving.com','Canonical host must be triadhomesandliving.com');
function decode(s){return s.replaceAll('&amp;','&').replaceAll('&#39;',"'").replaceAll('&quot;','"').replaceAll('&lt;','<').replaceAll('&gt;','>');}
for(const p of pages){
 const file='dist'+(p.url==='/'?'/index.html':p.url+'index.html'),html=fs.readFileSync(file,'utf8');
 if(p.redirect||/http-equiv="refresh"/.test(html))continue;
 const title=decode(html.match(/<title>(.*?)<\/title>/s)[1]);const desc=decode(html.match(/<meta name="description" content="(.*?)">/s)[1]);
 assert.equal(title,p.title,`Title mismatch: ${p.url}`);assert(title.length<=60,`Long title: ${p.url}`);assert(!titles.has(title),`Duplicate title ${title}`);titles.add(title);
 assert.equal(desc,p.description,`Description mismatch: ${p.url}`);assert(desc.length>=110&&desc.length<=170,`Description ${desc.length}: ${p.url}`);assert(!descs.has(desc),`Duplicate description ${p.url}`);descs.add(desc);
 assert.equal((html.match(/<h1(?:\s|>)/g)||[]).length,1,`h1: ${p.url}`);
 assert(html.includes(`<link rel="canonical" href="${site.origin+p.url}">`),`canonical ${p.url}`);
 let previous=0;for(const h of html.matchAll(/<h([1-6])(?:\s|>)/g)){const level=Number(h[1]);assert(level<=previous+1,`Skipped heading ${p.url}`);previous=level;}
 for(const img of html.matchAll(/<img\s+([^>]+)>/g)){assert(/alt="[^"\s][^"]*"/.test(img[1]),`alt ${p.url}`);assert(/width="\d+"/.test(img[1])&&/height="\d+"/.test(img[1]),`dimensions ${p.url}`);const src=stripPrefix(img[1].match(/src="(.*?)"/)[1]);assert(fs.existsSync('dist'+src),`missing ${src}`);}
 for(const match of html.matchAll(/href="(\/[^"]*)"/g)){const href=stripPrefix(decode(match[1]).split('#')[0]);const target='dist'+href+(href.endsWith('/')?'index.html':'');assert(fs.existsSync(target),`Broken link ${p.url} -> ${href}`);checkedLinks++;}
 for(const phone of html.matchAll(/\b\d{3}[-.]\d{3}[-.]\d{4}\b/g))assert.equal(phone[0],site.phone,`Wrong phone ${p.url}`);
 for(const tel of html.matchAll(/href="tel:([^"]+)"/g))assert.equal(tel[1].replace(/\D/g,''),site.phone.replace(/\D/g,''));
 const graph=JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1]);assert.equal(graph['@context'],'https://schema.org');assert(graph['@graph'].every(n=>!Array.isArray(n['@type'])||!(n['@type'].includes('Person')&&n['@type'].includes('RealEstateAgent'))),'Do not conflate person and local business');const crumbs=graph['@graph'].find(n=>n['@type']==='BreadcrumbList');if(crumbs)assert.equal(new Set(crumbs.itemListElement.map(x=>x.item)).size,crumbs.itemListElement.length,'Duplicate breadcrumb URL');
 assert(graph['@graph'].some(n=>n['@type']==='Organization'&&n.name===b.brokerageName));assert(graph['@graph'].some(n=>n['@type']==='WebSite'));
 if(p.url!=='/')assert(graph['@graph'].some(n=>n['@type']==='BreadcrumbList'));
 const faq=graph['@graph'].find(n=>n['@type']==='FAQPage');if(faq){faqPages++;assert.equal(faq.mainEntity.length,(html.match(/<details><summary>/g)||[]).length);for(const f of faq.mainEntity){assert(html.includes(f.name.replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]))));assert.equal(f.acceptedAnswer['@type'],'Answer');if(quotableFaq.has(p.url)){const n=words(f.acceptedAnswer.text);assert(n>=40&&n<=60,`FAQ ${n} words on ${p.url}: ${f.name}`);assert(!/america home buyers|cash offer|\binvestor\b/i.test(`${f.name} ${f.acceptedAnswer.text}`),`Off-brand FAQ ${p.url}: ${f.name}`);}}}
 if(quotableFaq.has(p.url))assert(faq,`Missing FAQPage ${p.url}`);
 const business=graph['@graph'].find(n=>typesOf(n).includes('RealEstateAgent'));assert(business,`RealEstateAgent missing ${p.url}`);assert(typesOf(business).includes('LocalBusiness'),`LocalBusiness missing ${p.url}`);assert.equal(business.name,site.name);assert.equal(business.telephone,site.phone);assert.equal(business.url,site.origin+'/');assert.equal(business.address&&business.address.addressLocality,'Thomasville');assert.equal(business.address.addressRegion,'NC');assert.equal(business.address.addressCountry,'US');if(!b.brokeragePostalAddress)assert.equal(business.address.streetAddress,undefined);assert.equal(business.aggregateRating,undefined);assert(!graph['@graph'].some(n=>n.aggregateRating||typesOf(n).includes('Review')||typesOf(n).includes('AggregateRating')));const served=business.areaServed.map(a=>a.name);for(const place of ['Thomasville, North Carolina','Lexington, North Carolina','Davidson County, North Carolina','High Point, North Carolina','Winston-Salem, North Carolina','Greensboro, North Carolina'])assert(served.includes(place),`areaServed missing ${place}`);for(const profile of ['https://www.youtube.com/@TobyRussell','https://www.tiktok.com/@toby.russell.real','https://www.zillow.com/profile/tobyrussell','https://www.linkedin.com/in/toby-russell-6baa0678/','https://www.instagram.com/tobyrussell336_realtor/'])assert(business.sameAs.includes(profile),profile);assert(!business.sameAs.some(u=>new RegExp(['north','group'].join(''),'i').test(u)));assert.equal(business.parentOrganization['@id'],site.origin+'/#brokerage');assert.equal(graph['@graph'].find(n=>n['@id']===site.origin+'/#brokerage').name,b.brokerageName);
 if(p.primaryKeyword){assert(/^\d{4}-\d{2}-\d{2}$/.test(p.datePublished)&&/^\d{4}-\d{2}-\d{2}$/.test(p.dateModified),'Guide dates');for(const a of p.areas)assert(c.areas.find(x=>x.slug===a)?.guides.includes(p.slug),'Missing area backlink '+p.slug);const key=p.primaryKeyword.toLowerCase().replace(/[^a-z0-9]/g,'');assert(!keywords.has(key),`duplicate keyword ${p.primaryKeyword}`);keywords.add(key);assert.equal(p.relatedGuides.length>=2&&p.relatedGuides.length<=4,true);for(const rel of p.relatedGuides)assert(c.guides().some(g=>g.slug===rel));const article=graph['@graph'].find(n=>n['@type']==='Article');assert(article&&typeof article.image==='string'&&article.image.startsWith(site.origin+'/'),`Article image missing ${p.url}`);const hero=html.match(/<div class="container guide-hero">[\s\S]*?<img\s+([^>]+)>/);if(hero){assert(/fetchpriority="high"/.test(hero[1])&&/loading="eager"/.test(hero[1]),`Guide hero should load eagerly ${p.url}`);}}
 assert(html.includes(b.brokerageName)&&html.includes(b.brokerageDisclosure));
}
let files=[];function scan(d){for(const e of fs.readdirSync(d,{withFileTypes:true})){if(['node_modules','dist','.git','.sites-runtime','.github'].includes(e.name))continue;const f=path.join(d,e.name);if(e.isDirectory())scan(f);else if(/\.(js|njk|md|json|css|txt)$/.test(f))files.push(f);}}scan('.');
const branded=files.filter(f=>fs.readFileSync(f,'utf8').includes(b.brokerageName));assert.deepEqual(branded,['config/brokerage.js']);
const stale=new RegExp(['north','group'].join('')+'|'+['keller','\\s*','williams'].join(''),'i');
const htmlEscape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function withoutApprovedSearch(text){if(!b.homeSearchUrl)return text;return text.split(b.homeSearchUrl).join('').split(htmlEscape(b.homeSearchUrl)).join('');}
for(const f of files)assert(!stale.test(withoutApprovedSearch(fs.readFileSync(f,'utf8'))),`Stale brokerage reference in ${f}`);
for(const f of files)for(const phone of fs.readFileSync(f,'utf8').matchAll(/\b\d{3}[-.]\d{3}[-.]\d{4}\b/g))assert.equal(phone[0],site.phone,`Phone in ${f}`);
const sitemap=fs.readFileSync('dist/sitemap.xml','utf8');const indexablePages=pages.filter(p=>p.slug!=='404'&&!p.noindex);for(const p of pages.filter(p=>p.noindex)){assert(!sitemap.includes(site.origin+p.url),'noindex page in sitemap '+p.url);assert(fs.readFileSync('dist'+p.url+'index.html','utf8').includes('content="noindex,follow"'),'noindex meta missing '+p.url);}assert(fs.readFileSync('dist/blog/index.html','utf8').includes('/guides/'),'blog should link to moving guides');assert(sitemap.includes(site.origin+'/blog/'),'blog must be in sitemap');assert.equal((sitemap.match(/<loc>/g)||[]).length,indexablePages.length);for(const p of indexablePages)assert(sitemap.includes(site.origin+p.url));assert(!sitemap.includes(site.origin+'/404/'),'404 must not be in sitemap');assert(fs.readFileSync('dist/404.html','utf8').includes('content="noindex,follow"'),'404 must not be indexed');
assert(fs.readFileSync('dist/robots.txt','utf8').includes('User-agent: CCBot\nAllow: /'));assert(fs.readFileSync('dist/llms.txt','utf8').includes(b.brokerageName));assert(!fs.readFileSync('dist/llms.txt','utf8').includes('Contact Toby to confirm brokerage office details'));assert(fs.existsSync('dist/favicon.ico'),'favicon.ico missing');
assert(fs.readFileSync('dist/reviews/index.html','utf8').includes('https://g.page/r/CWZx4_KNnwVjEAI/review'),'reviews page missing Google review URL');
assert(fs.readFileSync('dist/buy/index.html','utf8').includes('href="/search/"'),'buy page should link to /search/');
assert(fs.readFileSync('dist/index.html','utf8').includes('href="/search/"'),'footer should link to /search/');
for(const area of c.areas){const html=fs.readFileSync(`dist/areas/${area.slug}/index.html`,'utf8');assert(html.includes('href="/search/"'),`area page should link to /search/: ${area.slug}`);assert(html.includes('Nearby areas'),`area page missing nearby areas: ${area.slug}`);}
for(const block of sitemap.matchAll(/<lastmod>(.*?)<\/lastmod>/g))assert(/^\d{4}-\d{2}-\d{2}$/.test(block[1]),'sitemap lastmod');
function walkDist(dir,acc=[]){for(const e of fs.readdirSync(dir,{withFileTypes:true})){const f=path.join(dir,e.name);if(e.isDirectory())walkDist(f,acc);else acc.push(f);}return acc;}
for(const f of walkDist('dist')){if(!/\.(html|xml|txt)$/.test(f))continue;const text=fs.readFileSync(f,'utf8');const cleaned=withoutApprovedSearch(text);assert(!stale.test(cleaned),`Stale brokerage reference in ${f}`);assert(!text.includes('triadhomesliving.com'),`Old domain in ${f}`);assert(!cleaned.includes(['north','groupre.com'].join('')),`Old search host in ${f}`);}
const homeHtml=fs.readFileSync('dist/index.html','utf8');
const searchHref=`href="${htmlEscape(b.homeSearchUrl)}" target="_blank" rel="noopener"`;
assert(homeHtml.includes(searchHref), 'Homepage Search homes link must open the approved search URL in a new tab');
assert(sitemap.startsWith('<?xml')&&sitemap.includes(`<loc>${site.origin}/</loc>`));

// Exercise the actual general lead listener with synthetic in-memory events only.
// This does not load HubSpot, contact the CRM, or submit any test lead.
{
 const vm=require('node:vm');
 const source=fs.readFileSync('src/assets/app.js','utf8');
 const start=source.indexOf('// General HubSpot lead tracking');
 assert(start>=0,'Lead tracking block missing');
 const clickStart=source.indexOf(" document.addEventListener('click',event=>{");
 assert(clickStart>=0,'Click tracking block missing');
 let clickHandler;const clickEvents=[];
 vm.runInNewContext(source.slice(clickStart,start),{
  document:{addEventListener:(name,fn)=>{clickHandler=fn;}},
  location:{pathname:'/'},track:event=>clickEvents.push(event)
 });
 const click=(href,label,button=false)=>clickHandler({target:{closest:()=>({getAttribute:()=>href,textContent:label,classList:{contains:()=>button}})}});
 click('/home-value/','Home-value review');click('/search/','Browse properties');click('https://example.com/listings','Search homes',true);click('/guides/','Browse guides');
 assert.deepEqual(clickEvents,['valuation_click','property_search_click','property_search_click'],'Track internal valuation and property search CTAs by their actual routes');
 const leadSource=source.slice(start,source.lastIndexOf('})();'));
 const general='87a347c6-6db2-4e54-8680-6f7a938a85af', valuation='913e3a91-8da1-4a52-9a4a-fda0af21f6d0';
 const simulate=({embedded=general,consent='accepted',specialized=false}={})=>{
  const handlers={},events=[];
  let clock=1000;
  vm.runInNewContext(leadSource,{
   HUBSPOT_FORM_ID:general,window:{addEventListener:(name,fn)=>handlers[name]=fn},
   document:{querySelector:selector=>selector.startsWith('[data-relocation-city]')?(specialized?{}:null):selector.includes(embedded)?{}:null},
   getChoice:()=>consent,track:(event,params)=>events.push({event,...params}),location:{pathname:'/contact/'},Date:{now:()=>clock}
  });
  return {events,modern:id=>handlers['hs-form-event:on-submission:success']({detail:{formId:id}}),legacy:(id,origin='https://forms.hsforms.com',name='onFormSubmitted')=>handlers.message({origin,data:{type:'hsFormCallback',eventName:name,id}}),advance:()=>{clock+=6000;}};
 };
 const generalTest=simulate();generalTest.modern(general);generalTest.legacy(general);assert.equal(generalTest.events.length,1,'Modern and legacy events must be deduplicated');assert.equal(generalTest.events[0].event,'generate_lead');generalTest.advance();generalTest.legacy(general);assert.equal(generalTest.events.length,2,'A later successful submission can be counted');
 const valueTest=simulate({embedded:valuation});valueTest.modern(valuation);assert.equal(valueTest.events.length,1);assert.equal(valueTest.events[0].service,'seller_valuation');
 for(const settings of [{consent:'rejected'},{specialized:true},{embedded:valuation}]){const t=simulate(settings);t.modern(general);t.legacy(general);assert.equal(t.events.length,0,'Do not count an excluded, unconsented or non-embedded form');}
 const invalid=simulate();invalid.legacy(general,'https://example.com');invalid.legacy(general,'https://forms.hsforms.com','onFormSubmit');invalid.modern('unknown');assert.equal(invalid.events.length,0,'Ignore untrusted, incomplete or unknown events');
 const videoId='tehB4DNdy4o';
 const sellerGuideHtml=fs.readFileSync('dist/guides/selling-house-needs-repairs-nc/index.html','utf8');
 assert.equal((sellerGuideHtml.match(new RegExp('youtube-nocookie\\.com/embed/'+videoId,'g'))||[]).length,1,'Seller guide must have exactly one matching video embed');
 assert.equal(c.guides().filter(g=>g.youtubeVideoId===videoId).length,1,'Avoid duplicate guide video embeds');
}

console.log(JSON.stringify({pages:pages.length,guideKeywords:keywords.size,faqPages,checkedInternalLinks:checkedLinks,brokerageSourceFiles:branded,checks:'PASS'},null,2));
