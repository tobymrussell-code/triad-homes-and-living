const fs=require('node:fs');
const {execFileSync}=require('node:child_process');
const site=require('../config/site');
const b=require('../config/brokerage');
const c=require('../lib/content');

const guides=c.guides();
const sharedSources=['lib/render.js','lib/content.js','lib/relocation.js','lib/seller-plan.js','lib/lead-tools.js','config/site.js','config/brokerage.js','config/reviews.json','config/area-photos.json','src/assets/styles.css','src/assets/app.js'];

function gitDate(files){
 try{
  const out=execFileSync('git',['log','-1','--format=%cs','--',...files],{encoding:'utf8'}).trim();
  return /^\d{4}-\d{2}-\d{2}$/.test(out)?out:null;
 }catch{
  return null;
 }
}
function later(a,b){if(!a)return b;if(!b)return a;return a>b?a:b;}
function lastmodFor(page){
 const files=[...sharedSources];
 if(page.guide)files.push('src/guides/'+page.slug+'.md');
 return later(gitDate(files),page.dateModified||site.dateModified);
}

const all=[
 ...c.pages.filter(p=>p.slug!=='404'&&!p.noindex).map(p=>({url:p.url,dateModified:lastmodFor(p)})),
 ...guides.map(g=>({url:`/guides/${g.slug}/`,dateModified:lastmodFor({...g,guide:true})}))
];
const xmlEscape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;');
fs.writeFileSync('dist/sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${all.map(p=>`<url><loc>${xmlEscape(site.origin+p.url)}</loc><lastmod>${p.dateModified}</lastmod></url>`).join('')}</urlset>`);
fs.writeFileSync('dist/robots.txt',['Googlebot','bingbot','OAI-SearchBot','ChatGPT-User','PerplexityBot','Claude-SearchBot','Claude-User','Amazonbot','CCBot','*'].map(bot=>`User-agent: ${bot}\nAllow: /\n`).join('\n')+`\nSitemap: ${site.origin}/sitemap.xml\n`);
fs.writeFileSync('dist/llms.txt',`# Toby Russell — Triad North Carolina real estate\n\nToby Russell is a REALTOR® and North Carolina real estate broker, license ${site.license}, licensed since ${site.licensedSince}, affiliated with ${b.brokerageName}. His telephone number is ${site.phone}. ${b.brokerageOfficeAddress?`His office of record is ${b.brokerageOfficeAddress}.`:'He is based in Thomasville, North Carolina.'}\n\nHe serves ${site.markets.join(', ')} in North Carolina. He helps with traditional listings, buyer representation, relocation, new construction, and traditional home sales. No purchase offer or outcome is guaranteed.\n\nSite: ${site.origin}\n## Local guides and articles\n\n${guides.map(g=>`- [${g.title.split(' | ')[0]}](${site.origin}/guides/${g.slug}/): ${g.description}`).join('\n')}\n\n## Area pages\n\n${c.areas.map(a=>`- [${a.name} NC](${site.origin}/areas/${a.slug}/): ${a.intro}`).join('\n')}\n\n## Site sections\n\n- [Area guides](${site.origin}/areas/)\n- [How to search homes](${site.origin}/search/)\n- [Contact](${site.origin}/contact/)\n- [About Toby](${site.origin}/about/)\n- [Search homes](${site.origin}/search/) — ${b.homeSearchUrl ? 'property search opens the brokerage platform.' : 'ask Toby to set up a current search. A verified brokerage search link is not published on this site yet.'}\n`);
fs.copyFileSync('dist/404/index.html','dist/404.html');
if(fs.existsSync('src/assets/favicon.ico')){
 fs.copyFileSync('src/assets/favicon.ico','dist/favicon.ico');
 fs.copyFileSync('src/assets/favicon.ico','dist/assets/favicon.ico');
}
console.log('Generated sitemap, robots, llms and static 404.');

fs.writeFileSync('dist/.nojekyll','');
const customDomain=process.env.CUSTOM_DOMAIN;
if(customDomain){if(!/^[a-z0-9.-]+$/.test(customDomain)||customDomain!==new URL(site.origin).hostname)throw Error('CUSTOM_DOMAIN must match SITE_ORIGIN');fs.writeFileSync('dist/CNAME',customDomain+'\n');}else if(fs.existsSync('dist/CNAME'))fs.unlinkSync('dist/CNAME');
