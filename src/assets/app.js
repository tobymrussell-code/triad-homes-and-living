(() => {
 const root=document.documentElement;
 try { const pref=localStorage.getItem('toby-theme');if(pref==='light'||pref==='dark')root.dataset.theme=pref;}catch{}
 const themeButton=document.querySelector('.theme-button');const isDark=()=>root.dataset.theme?root.dataset.theme==='dark':matchMedia('(prefers-color-scheme:dark)').matches;const labelTheme=()=>{if(!themeButton)return;const dark=isDark();themeButton.textContent=dark?'Light mode':'Dark mode';themeButton.removeAttribute('aria-label');};labelTheme();themeButton?.addEventListener('click',()=>{root.dataset.theme=isDark()?'light':'dark';try{localStorage.setItem('toby-theme',root.dataset.theme);}catch{}labelTheme();});
 const query=document.querySelector('#guide-query'),category=document.querySelector('#guide-category');
 if(query&&category){const filter=()=>{let count=0;const q=query.value.trim().toLowerCase(),c=category.value;document.querySelectorAll('[data-guide]').forEach(card=>{card.hidden=!!((q&&!card.dataset.search.includes(q))||(c&&card.dataset.category!==c));if(!card.hidden)count++;});document.querySelector('#guide-count').textContent=`${count} ${count===1?'guide':'guides'} to explore`;document.querySelector('#no-guides').hidden=count!==0;};query.addEventListener('input',filter);category.addEventListener('change',filter);}
 document.querySelectorAll('[data-load-map]').forEach(button=>button.addEventListener('click',()=>{const host=button.closest('[data-map-url]'),frame=document.createElement('iframe');frame.src=host.dataset.mapUrl;frame.title=host.dataset.mapTitle;frame.referrerPolicy='no-referrer-when-downgrade';frame.allowFullscreen=true;host.replaceChildren(frame);}));
 const navToggle=document.querySelector('.nav-toggle');const siteHeader=document.querySelector('.site-header');navToggle?.addEventListener('click',()=>{const open=siteHeader.classList.toggle('is-open');navToggle.setAttribute('aria-expanded',String(open));navToggle.textContent=open?'Close':'Menu';});
const guideToc=document.querySelector('.guide-toc');if(guideToc&&matchMedia('(max-width:760px)').matches)guideToc.open=false;
document.querySelectorAll('.guide-body table, .prose table').forEach(table=>{if(table.parentElement?.classList.contains('table-scroll'))return;const wrap=document.createElement('div');wrap.className='table-scroll';wrap.tabIndex=0;wrap.setAttribute('role','region');wrap.setAttribute('aria-label','Table, scroll sideways if needed');table.replaceWith(wrap);wrap.append(table);table.querySelectorAll('th').forEach(th=>{if(!th.hasAttribute('scope'))th.scope=th.parentElement?.parentElement?.tagName==='THEAD'?'col':'col';});table.querySelectorAll('tbody tr, tr').forEach(row=>{if(row.parentElement?.tagName==='THEAD')return;const first=row.cells?.[0];if(first&&first.tagName==='TD'&&row.cells.length>2){const th=document.createElement('th');th.scope='row';th.innerHTML=first.innerHTML;first.replaceWith(th);}});});
document.querySelectorAll('[data-review-carousel]').forEach(carousel=>{const track=carousel.querySelector('.review-track'),cards=[...track.children],controls=carousel.querySelector('.review-controls'),pause=carousel.querySelector('[data-review-pause]');let index=0,paused=matchMedia('(prefers-reduced-motion: reduce)').matches;carousel.classList.add('enhanced');controls.hidden=false;const show=n=>{index=(n+cards.length)%cards.length;track.scrollTo({left:cards[index].offsetLeft-cards[0].offsetLeft,behavior:'auto'});};const update=()=>{pause.textContent=paused?'Play reviews':'Pause reviews';pause.setAttribute('aria-pressed',String(paused));};pause.addEventListener('click',()=>{paused=!paused;update();});carousel.querySelector('[data-review-prev]').addEventListener('click',()=>{paused=true;update();show(index-1);});carousel.querySelector('[data-review-next]').addEventListener('click',()=>{paused=true;update();show(index+1);});carousel.addEventListener('focusin',()=>{paused=true;update();});setInterval(()=>{if(!paused&&!document.hidden)show(index+1);},2000);window.addEventListener('resize',()=>show(index));update();});

 // Analytics is opt-in. No Google request is made until the visitor accepts.
 const GTM_ID='GTM-W6HWXD37', CONSENT_KEY='triad-analytics-consent', HUBSPOT_FORM_ID='87a347c6-6db2-4e54-8680-6f7a938a85af';
 let memoryChoice=null,gtmLoaded=false;
 window.dataLayer=window.dataLayer||[];
 const getChoice=()=>{try{return localStorage.getItem(CONSENT_KEY)||memoryChoice;}catch{return memoryChoice;}};
 const setChoice=value=>{memoryChoice=value;try{localStorage.setItem(CONSENT_KEY,value);}catch{}};
 const loadGtm=()=>{if(gtmLoaded)return;gtmLoaded=true;window.dataLayer.push({'gtm.start':Date.now(),event:'gtm.js'});const script=document.createElement('script');script.async=true;script.src='https://www.googletagmanager.com/gtm.js?id='+encodeURIComponent(GTM_ID);document.head.appendChild(script);};
 const track=(event,params={})=>{if(getChoice()==='accepted')window.dataLayer.push({event,...params});};
 const banner=document.createElement('section');
 banner.className='privacy-banner';banner.hidden=true;banner.setAttribute('role','region');banner.setAttribute('aria-labelledby','privacy-banner-title');
 banner.innerHTML='<div class="privacy-banner__copy"><h2 id="privacy-banner-title" class="sr-only">Analytics choice</h2><p>Optional analytics? Form entries stay private. <a href="/privacy/">Privacy</a></p></div><div class="privacy-banner__actions"><button type="button" data-consent-reject>No thanks</button><button type="button" data-consent-accept>Allow</button></div>';
 const settings=document.createElement('button');settings.type='button';settings.className='privacy-settings-button';settings.textContent='Privacy settings';
 const legalNav=document.querySelector('nav[aria-label="Legal information"]');settings.className='privacy-settings-link';document.body.append(banner);(legalNav||document.body).append(settings);
 const updateConsentUI=()=>{const open=!getChoice();banner.hidden=!open;settings.hidden=false;document.body.classList.toggle('consent-open',open);};
 const choose=value=>{const wasLoaded=gtmLoaded;setChoice(value);updateConsentUI();if(value==='accepted'){loadGtm();if(document.querySelector('.guide-body'))track('view_article',{content_type:'guide',page_path:location.pathname});}else if(wasLoaded){location.reload();}else settings.focus();}
 banner.querySelector('[data-consent-accept]').addEventListener('click',()=>choose('accepted'));
 banner.querySelector('[data-consent-reject]').addEventListener('click',()=>choose('rejected'));
 settings.addEventListener('click',()=>{banner.hidden=false;document.body.classList.add('consent-open');banner.querySelector('[data-consent-accept]').focus();});
 if(getChoice()==='accepted'){loadGtm();if(document.querySelector('.guide-body'))track('view_article',{content_type:'guide',page_path:location.pathname});}
 else updateConsentUI();

 document.addEventListener('click',event=>{
  const link=event.target.closest('a[href]');if(!link)return;
  const href=link.getAttribute('href')||'',label=(link.textContent||'').trim().toLowerCase();
  const localPath=href.startsWith('/')&&!href.startsWith('//')?href.split(/[?#]/)[0]:null;
  if(href.startsWith('tel:'))track('phone_click',{page_path:location.pathname});
  else if(href.startsWith('sms:'))track('text_click',{page_path:location.pathname});
  else if(localPath==='/home-value/'||label.includes('valuation'))track('valuation_click',{page_path:location.pathname});
  else if(label.includes('market report'))track('market_report_click',{page_path:location.pathname});
  else if(localPath==='/search/'||(label.includes('search')&&(/\/search\//.test(href)||link.classList.contains('button'))))track('property_search_click',{page_path:location.pathname});
 },true);

 // General HubSpot lead tracking (specialized landing pages own their analytics).
 const HOME_VALUE_FORM_ID='913e3a91-8da1-4a52-9a4a-fda0af21f6d0';
 const recentLeadEvents=new Map();
 const trackLead=formId=>{
  if(document.querySelector('[data-relocation-city], [data-seller-plan]'))return;
  if(formId!==HUBSPOT_FORM_ID&&formId!==HOME_VALUE_FORM_ID)return;
  if(!document.querySelector(`.hs-form-frame[data-form-id="${formId}"]`))return;
  if(getChoice()!=='accepted')return;
  const now=Date.now(),previous=recentLeadEvents.get(formId);
  // Some forms emit both the current and legacy success event.
  if(previous!==undefined&&now-previous<5000)return;
  recentLeadEvents.set(formId,now);
  track('generate_lead',{form_id:formId,form_location:location.pathname,...(formId===HOME_VALUE_FORM_ID?{service:'seller_valuation'}:{})});
 };
 const handleHubSpotMessage=data=>{
  if(!data||data.type!=='hsFormCallback'||data.eventName!=='onFormSubmitted')return;
  trackLead(data.id||data.formId);
 };
 window.addEventListener('hs-form-event:on-submission:success',event=>trackLead(event.detail?.formId));
 window.addEventListener('message',event=>{
  if(!/^https:\/\/(?:[a-z0-9-]+\.)*(?:hsforms|hubspot)\.com$/i.test(event.origin))return;
  let data=event.data;if(typeof data==='string'){try{data=JSON.parse(data);}catch{return;}}
  handleHubSpotMessage(data);
 });
 window.addEventListener('hsFormCallback',event=>handleHubSpotMessage(event.detail));
})();
