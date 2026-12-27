/* Shared navigation, site search and on-page filters. Relative paths work on GitHub Pages and custom domains. */
(() => {
  'use strict';
  const script=document.currentScript;
  if(!script||!document.body)return;
  const base=new URL('.',script.src),url=path=>new URL(path,base).href;
  const catalog=Array.isArray(window.HUB_CATALOG)?window.HUB_CATALOG:[];
  const relative=(location.pathname.startsWith(base.pathname)?location.pathname.slice(base.pathname.length):location.pathname.split('/').pop())||'index.html';
  const custom=document.querySelector('[data-portfolio-nav]');
  const portfolio=new Set(['portfolio.html','about.html','experience.html','skills.html','certifications.html','contact.html','case-studies.html']);
  const academy=new Set(['academy-hub.html','programmatic-roadmap.html','programmatic-academy.html','programmatic-academy/dv360.html','dv360.html','ttd-academy.html','cm360-academy.html','gam-academy.html','sql-academy.html','api-academy.html','assessment-center.html']);
  const section=relative==='index.html'?'Home':relative==='projects.html'?'Projects':portfolio.has(relative)?'Portfolio':academy.has(relative)?'Academy':relative==='kpi-lab.html'?'KPI Lab':'AdTech Lab';
  const links=[['Home','index.html'],['Portfolio','index.html#about'],['Projects','projects.html'],['AdTech Lab','adtech-lab.html'],['Academy','academy-hub.html'],['KPI Lab','kpi-lab.html']];
  const el=(tag,cls,value)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(value!=null)n.textContent=value;return n};
  let closeMenu=()=>{};
  const themedHub=document.body.classList.contains('hub-page')&&!custom;
  const themeKey='mithilesh.portfolio.theme.v1';
  let themeToggle=null;
  function applyHubTheme(value,save=false){
    const light=value==='light';
    document.documentElement.setAttribute('data-pf-theme',light?'light':'dark');
    if(themeToggle){
      themeToggle.setAttribute('aria-checked',String(light));
      themeToggle.setAttribute('title',light?'Switch to dark mode':'Switch to light mode');
      themeToggle.setAttribute('aria-label','Light mode');
    }
    const meta=document.querySelector('meta[name="theme-color"]');
    if(meta)meta.setAttribute('content',light?'#f8f7f3':'#101419');
    if(save){try{localStorage.setItem(themeKey,light?'light':'dark')}catch(_){}}
  }
  const searchTriggers=[...document.querySelectorAll('[data-search-open]')];
  if(!custom){
    const staticBar=document.querySelector('[data-hub-static]'),oldMain=document.getElementById('mainNav'),bar=el('div','hub-bar'+(staticBar?' hub-sticky':oldMain?' hub-legacy':''));bar.setAttribute('role','banner');
    const inner=el('div','hub-bar-inner'),brand=el('a','hub-brand');brand.href=url('index.html');brand.setAttribute('aria-label','Mithilesh Mahato — home');brand.append(el('span','hub-mark','MM'));const brandText=el('span',null,'Mithilesh Mahato');brandText.append(el('small',null,'AdTech Innovation Hub'));brand.append(brandText);
    const nav=el('div','hub-links');nav.setAttribute('role','navigation');nav.setAttribute('aria-label','Innovation Hub');nav.id='hub-global-links';
    for(const [title,path] of links){const a=el('a','hub-link'+(title===section?' hub-current':''),title);a.href=url(path);if(title===section)a.setAttribute('aria-current',relative===path?'page':'location');nav.append(a)}
    const search=el('button','hub-search');search.type='button';search.setAttribute('aria-label','Search the website');search.setAttribute('aria-haspopup','dialog');const icon=el('span','hub-search-icon');icon.setAttribute('aria-hidden','true');search.append(icon,el('span',null,'Search'));
    const menu=el('button','hub-menu','Menu');menu.type='button';menu.setAttribute('aria-controls',nav.id);menu.setAttribute('aria-expanded','false');
    closeMenu=()=>{nav.classList.remove('hub-open');menu.setAttribute('aria-expanded','false')};menu.addEventListener('click',()=>{const open=nav.classList.toggle('hub-open');menu.setAttribute('aria-expanded',String(open))});nav.addEventListener('click',closeMenu);
    inner.append(brand,nav,search);
    if(themedHub){
      themeToggle=el('button','hub-theme-switch');
      themeToggle.type='button';themeToggle.setAttribute('role','switch');
      const track=el('span','hub-theme-track');track.setAttribute('aria-hidden','true');
      track.append(el('span','hub-theme-sun','☀'),el('span','hub-theme-moon','☾'),el('span','hub-theme-thumb'));
      themeToggle.append(track);inner.append(themeToggle);
      let saved='dark';try{saved=localStorage.getItem(themeKey)==='light'?'light':'dark'}catch(_){saved=document.documentElement.getAttribute('data-pf-theme')||'dark'}
      applyHubTheme(saved);
      themeToggle.addEventListener('click',()=>applyHubTheme(document.documentElement.getAttribute('data-pf-theme')==='light'?'dark':'light',true));
      window.addEventListener('storage',e=>{if(e.key===themeKey||e.key===null)applyHubTheme(e.newValue==='light'?'light':'dark')});
    }
    inner.append(menu);bar.append(inner);
    if(staticBar)staticBar.replaceWith(bar);else document.body.prepend(bar);
    if(oldMain)oldMain.hidden=true;
    const redundant=['bidarena.html','mediaforge.html','nameforge.html','reconcilex.html','vast-inspector.html'].includes(relative)?document.querySelector('body > header'):relative==='dashboard.html'?document.querySelector('.sitebar'):relative==='optimind.html'?document.querySelector('.header nav'):null;
    if(redundant){redundant.hidden=true;redundant.classList.add('hub-duplicate-nav')}
    searchTriggers.push(search);
  }
  const isMac=/Mac|iPhone|iPad/.test(navigator.platform);
  if(custom&&isMac)searchTriggers.forEach(b=>{const k=b.querySelector('kbd');if(k)k.textContent='⌘ K'});
  const aliases={'portfolio.html':'index.html#about','about.html':'index.html#about','experience.html':'index.html#experience','skills.html':'index.html#skills','certifications.html':'index.html#certifications','contact.html':'index.html#contact'};
  const profileTitles={
    'Home':'Professional portfolio, programmatic advertising, OTT, CTV, YouTube, Mithilesh Kumar Mahato',
    'About':'Professional background, Mechanical Engineering, programmatic campaign operations, website designer, front-end development, responsive UI design',
    'Experience':'WPP Media Mindshare, monthly OTT and YouTube campaigns, Upwork, JLKM 2024 Jharkhand Legislative Assembly election, Accenture, Tech Mahindra, Concentrix, career timeline',
    'Skills':'DV360 TTD The Trade Desk CM360 SA360 Amazon Ads video audio Excel GA4 GTM SQL platforms reach frequency UI design frontend responsive website design',
    'Certifications':'Google Skillshop DV360 CM360 SA360 Amazon Ads Spotify The Trade Desk LinkedIn Learning Udemy',
    'Contact':'Email LinkedIn professional opportunities',
  };
  const records=catalog.filter(x=>x&&typeof x.title==='string'&&typeof x.url==='string').map(x=>({...x,target:aliases[x.url]||x.url,desc:profileTitles[x.title]||x.desc||'',category:x.url==='projects.html'?'Tools':x.group==='Academy'?'Academy':['Home','Portfolio'].includes(x.group)?'Portfolio':'Tools'}));
  if(!records.some(x=>x.title==='Education'))records.push({title:'Education',url:'index.html#education',target:'index.html#education',desc:'Bachelor of Technology, Mechanical Engineering, Technocrats Institute of Technology & Science, Bhopal, First Class with Distinction',group:'Portfolio',category:'Portfolio',status:'live'});
  const dialog=el('dialog','hub-dialog hub-command');dialog.setAttribute('aria-label','Search the portfolio and AdTech tools');
  const head=el('div','hub-command-head');head.append(el('strong',null,'Search the website'));const close=el('button','hub-command-close','Esc');close.type='button';close.setAttribute('aria-label','Close search');head.append(close);
  const field=el('div','hub-command-field'),mag=el('span','hub-search-icon');mag.setAttribute('aria-hidden','true');
  const input=el('input');input.type='search';input.id='hub-command-input';input.placeholder='Search pages, tools, skills or topics…';input.autocomplete='off';input.spellcheck=false;input.setAttribute('aria-label','Search pages, tools, skills or topics');input.setAttribute('role','combobox');input.setAttribute('aria-autocomplete','list');input.setAttribute('aria-expanded','false');input.setAttribute('aria-controls','hub-command-results');
  const clear=el('button','hub-command-clear','×');clear.type='button';clear.setAttribute('aria-label','Clear search');clear.hidden=true;field.append(mag,input,clear);
  const filters=el('div','hub-command-filters');filters.setAttribute('aria-label','Search category');const filterBtns=[];
  let category='All';
  for(const label of ['All','Portfolio','Tools','Academy']){const b=el('button','hub-command-filter',label);b.type='button';b.setAttribute('aria-pressed',String(label===category));b.addEventListener('click',()=>{category=label;filterBtns.forEach(x=>x.setAttribute('aria-pressed',String(x.textContent===label)));render();input.focus()});filterBtns.push(b);filters.append(b)}
  const count=el('div','hub-command-count');count.setAttribute('role','status');count.setAttribute('aria-live','polite');
  const results=el('div','hub-search-results');results.id='hub-command-results';results.setAttribute('role','listbox');results.setAttribute('aria-label','Search results');
  const foot=el('div','hub-command-foot'),keys=el('div','hub-command-keys');for(const [k,label] of [['↑ ↓','Navigate'],['Enter','Open'],['Esc','Close']]){const tip=el('span');tip.append(el('kbd',null,k),document.createTextNode(label));keys.append(tip)}foot.append(keys,el('span',null,(isMac?'⌘':'Ctrl')+' + K to search'));
  dialog.append(head,field,filters,count,results,foot);document.body.append(dialog);
  const availability=new Map();let lastFocus=null,activeIndex=-1,navigable=[];
  const normalize=v=>String(v??'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
  const popular=['Portfolio','Experience','Projects','Project archive','AdTech Lab','Programmatic KPI Lab','Programmatic War Room','AdTech Copilot','Pacing Tracker','Programmatic Roadmap','DV360 Deep Dive','Academy'];
  function score(x,q,terms){const t=normalize(x.title),g=normalize(x.group),d=normalize(x.desc);if(!q)return 0;return (t===q?100:t.startsWith(q)?75:t.includes(q)?40:0)+terms.reduce((n,v)=>n+(t.includes(v)?15:g.includes(v)?7:d.includes(v)?2:0),0)}
  function highlight(node,text,query){if(!query){node.textContent=text;return}const idx=text.toLowerCase().indexOf(query.toLowerCase());if(idx<0){node.textContent=text;return}node.append(document.createTextNode(text.slice(0,idx)),el('mark',null,text.slice(idx,idx+query.length)),document.createTextNode(text.slice(idx+query.length)))}
  function select(index,scroll=false){
    activeIndex=navigable.length?Math.max(0,Math.min(navigable.length-1,index)):-1;
    navigable.forEach((a,i)=>{const active=i===activeIndex;a.classList.toggle('hub-result-active',active);a.setAttribute('aria-selected',String(active))});
    const active=navigable[activeIndex];if(active){input.setAttribute('aria-activedescendant',active.id);if(scroll)active.scrollIntoView({block:'nearest'})}else input.removeAttribute('aria-activedescendant');
  }
  function render(){
    const query=input.value.trim(),q=normalize(query),terms=q.split(' ').filter(Boolean);
    let matching=records.filter(x=>(category==='All'||x.category===category)&&terms.every(t=>normalize([x.title,x.desc,x.group,x.category].join(' ')).includes(t)));
    if(q)matching.sort((a,b)=>score(b,q,terms)-score(a,q,terms)||a.title.localeCompare(b.title));
    else if(category==='All'){const p=matching.filter(x=>popular.includes(x.title));matching=p.sort((a,b)=>popular.indexOf(a.title)-popular.indexOf(b.title))}
    else matching.sort((a,b)=>a.title.localeCompare(b.title));
    count.textContent=q?matching.length+' matching '+(matching.length===1?'result':'results'):category==='All'?'Popular destinations':matching.length+' destinations';
    clear.hidden=!input.value;results.replaceChildren();navigable=[];
    if(!matching.length){results.append(el('p','hub-command-empty','No matches. Try a different keyword or category.'));select(-1);return}
    matching.forEach((x,i)=>{
      const live=x.status==='live'||(x.status==='optional'&&availability.get(x.url)===true);
      const item=el(live?'a':'div','hub-result'+(live?'':' hub-result-unavailable'));item.id='hub-command-option-'+i;item.setAttribute('role','option');item.setAttribute('aria-selected','false');
      if(live){item.href=url(x.target);item.addEventListener('click',()=>dialog.close());navigable.push(item)}else item.setAttribute('aria-disabled','true');
      const ico=el('span','hub-result-icon',x.category==='Portfolio'?'P':x.category==='Academy'?'A':'↗');ico.setAttribute('aria-hidden','true');
      let copy=el('span','hub-result-copy'),title=el('span');highlight(title,x.title,query);let sub=el('small',null,x.status==='planned'?'Planned track':x.status==='optional'&&!live?'Not installed or not confirmed on this host':x.desc);copy.append(title,sub);
      item.append(ico,copy,el('span','hub-result-type',x.category),el('span','hub-result-arrow',live?'↗':''));
      if(live)item.addEventListener('pointermove',()=>select(navigable.indexOf(item)));
      results.append(item);
    });select(0);results.scrollTop=0;
  }
  function openSearch(){
    if(dialog.open){input.focus();return}lastFocus=document.activeElement;closeMenu();document.dispatchEvent(new CustomEvent('hub:search-open'));
    category='All';filterBtns.forEach(x=>x.setAttribute('aria-pressed',String(x.textContent==='All')));input.value='';dialog.showModal();input.setAttribute('aria-expanded','true');render();input.focus();
  }
  searchTriggers.forEach(b=>b.addEventListener('click',openSearch));close.addEventListener('click',()=>dialog.close());clear.addEventListener('click',()=>{input.value='';render();input.focus()});
  dialog.addEventListener('close',()=>{input.setAttribute('aria-expanded','false');if(lastFocus&&typeof lastFocus.focus==='function')lastFocus.focus()});
  dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}});
  input.addEventListener('input',render);input.addEventListener('keydown',e=>{if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();select(activeIndex+(e.key==='ArrowDown'?1:-1),true)}else if(e.key==='Enter'&&navigable[activeIndex]){e.preventDefault();navigable[activeIndex].click()}});
  document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();if(dialog.open)dialog.close();else openSearch()}else if(e.key==='Escape')closeMenu()});
  // Preserve existing Lab filtering and optional-tool availability behavior.
  const filter=document.querySelector('[data-hub-filter]');
  if(filter){
    const items=[...document.querySelectorAll('[data-hub-item]')],groups=[...document.querySelectorAll('[data-hub-category]')],total=document.querySelector('[data-hub-count]'),empty=document.querySelector('[data-hub-empty]');
    const run=()=>{const terms=normalize(filter.value).split(' ').filter(Boolean);let hits=0;for(const x of items){const ok=terms.every(t=>normalize(x.dataset.hubSearch||'').includes(t));x.hidden=!ok;if(ok)hits++}groups.forEach(g=>g.hidden=![...g.querySelectorAll('[data-hub-item]')].some(x=>!x.hidden));if(total)total.textContent=hits+' of '+items.length+' results';if(empty)empty.hidden=hits!==0};filter.addEventListener('input',run);run();
  }
  catalog.filter(x=>x.status==='optional').forEach(async x=>{try{const r=await fetch(url(x.url),{method:'HEAD',cache:'no-cache',credentials:'same-origin'}),ok=r.ok&&(r.headers.get('content-type')||'').includes('text/html');availability.set(x.url,ok);if(ok)document.querySelectorAll('[data-hub-optional]').forEach(card=>{if(card.dataset.hubOptional!==x.url)return;const a=el('a','hub-arrow','Open →');a.href=url(x.url);const label=card.querySelector('[data-hub-availability]');if(label)label.replaceWith(a);card.classList.remove('hub-waiting')})}catch{availability.set(x.url,false)}if(availability.get(x.url)!==true)document.querySelectorAll('[data-hub-optional]').forEach(card=>{if(card.dataset.hubOptional===x.url){const label=card.querySelector('[data-hub-availability]');if(label)label.textContent='Not installed or not confirmed on this host'}});if(dialog.open)render()});
})();
