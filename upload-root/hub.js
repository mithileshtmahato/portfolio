/* AdTech Innovation Hub. GitHub Pages and custom-domain safe. */
(() => {
  'use strict';
  const script = document.currentScript;
  if (!script || !document.body) return;
  const base = new URL('.', script.src);
  const catalog = Array.isArray(window.HUB_CATALOG) ? window.HUB_CATALOG : [];
  const url = path => new URL(path, base).href;
  const relative = (() => {
    const path = location.pathname;
    return (path.startsWith(base.pathname) ? path.slice(base.pathname.length) : path.split('/').pop()) || 'index.html';
  })();
  const portfolio = new Set(['portfolio.html','about.html','experience.html','skills.html','certifications.html','contact.html','case-studies.html','projects.html']);
  const academy = new Set(['academy-hub.html','programmatic-academy.html','programmatic-academy/dv360.html','dv360.html']);
  const section = relative === 'index.html' ? 'Home' : portfolio.has(relative) ? 'Portfolio' : academy.has(relative) ? 'Academy' : 'AdTech Lab';
  const links = [['Home','index.html'],['Portfolio','portfolio.html'],['AdTech Lab','adtech-lab.html'],['Academy','academy-hub.html']];
  const el = (tag, cls, val) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (val) e.textContent = val;
    return e;
  };
  const staticBar = document.querySelector('[data-hub-static]');
  const oldMain = document.getElementById('mainNav');
  const bar = el('div','hub-bar' + (staticBar ? ' hub-sticky' : oldMain ? ' hub-legacy' : ''));
  bar.setAttribute('role','banner');
  const inner = el('div','hub-bar-inner');
  const brand = el('a','hub-brand'); brand.href=url('index.html');
  brand.setAttribute('aria-label','Mithilesh Mahato — home');
  brand.append(el('span','hub-mark','MM'));
  const brandText=el('span',null,'Mithilesh Mahato'); brandText.append(el('small',null,'AdTech Innovation Hub')); brand.append(brandText);
  const nav=el('div','hub-links'); nav.setAttribute('role','navigation'); nav.setAttribute('aria-label','Innovation Hub'); nav.id='hub-global-links';
  links.forEach(([title,path]) => { const a=el('a','hub-link'+(title===section?' hub-current':''),title); a.href=url(path); if(title===section) a.setAttribute('aria-current',relative===path?'page':'location'); nav.append(a); });
  const search=el('button','hub-search'); search.type='button'; search.setAttribute('aria-label','Search the website'); search.append(el('span',null,'⌕'),el('span',null,'Search'),el('span','hub-key','Ctrl K'));
  const menu=el('button','hub-menu','Menu'); menu.type='button'; menu.setAttribute('aria-controls',nav.id); menu.setAttribute('aria-expanded','false');
  function closeMenu(){nav.classList.remove('hub-open');menu.setAttribute('aria-expanded','false');}
  menu.addEventListener('click',()=>{const open=nav.classList.toggle('hub-open');menu.setAttribute('aria-expanded',String(open));});
  nav.addEventListener('click',closeMenu);
  inner.append(brand,nav,search,menu); bar.append(inner);
  if(staticBar) staticBar.replaceWith(bar); else document.body.prepend(bar);
  if(oldMain) oldMain.hidden=true;
  // Old tool headers contain only duplicate site navigation, not app controls.
  const redundant = ['bidarena.html','mediaforge.html','nameforge.html','reconcilex.html','vast-inspector.html'].includes(relative)
    ? document.querySelector('body > header') : relative==='dashboard.html'
    ? document.querySelector('.sitebar') : relative==='optimind.html'
    ? document.querySelector('.header nav') : null;
  if(redundant){redundant.hidden=true;redundant.classList.add('hub-duplicate-nav');}
  // The shared global search uses real page links. Local tool controls are unchanged.
  const dialog=el('dialog','hub-dialog'); dialog.setAttribute('aria-label','Search Innovation Hub');
  const head=el('div','hub-dialog-head'); head.append(el('strong',null,'Search Innovation Hub'));
  const close=el('button',null,'Close'); close.type='button'; close.setAttribute('aria-label','Close search'); head.append(close);
  const input=el('input'); input.type='search'; input.placeholder='Search tools, topics, or portfolio…'; input.setAttribute('aria-label','Search all pages'); input.autocomplete='off';
  const results=el('div','hub-search-results'); results.setAttribute('aria-live','polite');
  dialog.append(head,input,results); document.body.append(dialog);
  let lastFocus=null;
  const availability=new Map();
  function showResults(){
    const q=input.value.toLowerCase().trim(); const tokens=q.split(/\s+/).filter(Boolean);
    const found=catalog.filter(x=>tokens.every(t=>(x.title+' '+x.desc+' '+x.group).toLowerCase().includes(t)));
    results.replaceChildren();
    const selected=q?found:found.filter(x=>['Portfolio','AdTech Lab','Academy','Pacing Tracker','Programmatic KPI Lab','SDF Studio Pro','Programmatic Academy'].includes(x.title));
    if(!selected.length){results.append(el('p',null,'No matching results.'));return;}
    selected.sort((a,b)=>Number(b.title.toLowerCase().startsWith(q))-Number(a.title.toLowerCase().startsWith(q)));
    selected.forEach(x=>{
      const live=x.status==='live'||(x.status==='optional'&&availability.get(x.url));
      const item=el(live?'a':'div','hub-result',x.title);
      if(live&&x.url){item.href=url(x.url);item.addEventListener('click',()=>dialog.close());}
      item.append(el('small',null,x.group+' · '+(x.status==='planned'?'Planned track':x.status==='optional'&&!live?'Ready to deploy — not installed':x.desc)));
      results.append(item);
    });
  }
  function openSearch(){lastFocus=document.activeElement;closeMenu();showResults();if(!dialog.open)dialog.showModal();input.focus();}
  search.addEventListener('click',openSearch);
  close.addEventListener('click',()=>dialog.close());
  dialog.addEventListener('close',()=>{if(lastFocus&&typeof lastFocus.focus==='function')lastFocus.focus();});
  dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});
  input.addEventListener('input',showResults);
  document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();openSearch();}else if(e.key==='Escape') closeMenu();});
  // On-page filtering, including hiding groups with no matches.
  const filter=document.querySelector('[data-hub-filter]');
  if(filter){
    const items=Array.from(document.querySelectorAll('[data-hub-item]'));
    const groups=Array.from(document.querySelectorAll('[data-hub-category]'));
    const count=document.querySelector('[data-hub-count]');
    const empty=document.querySelector('[data-hub-empty]');
    const run=()=>{const terms=filter.value.trim().toLowerCase().split(/\s+/).filter(Boolean);let hits=0;
      items.forEach(x=>{const ok=terms.every(t=>(x.dataset.hubSearch||'').toLowerCase().includes(t));x.hidden=!ok;if(ok)hits++;});
      groups.forEach(g=>g.hidden=!Array.from(g.querySelectorAll('[data-hub-item]')).some(x=>!x.hidden));
      if(count)count.textContent=hits+' of '+items.length+' results';
      if(empty)empty.hidden=hits!==0;
    };
    filter.addEventListener('input',run);run();
  }
  // Optional tools are only linked once their actual HTML pages exist on the same host.
  catalog.filter(x=>x.status==='optional').forEach(async x=>{
    try{
      const r=await fetch(url(x.url),{method:'HEAD',cache:'no-cache',credentials:'same-origin'});
      const ok=r.ok && (r.headers.get('content-type')||'').includes('text/html');
      availability.set(x.url,ok);
      if(ok)document.querySelectorAll('[data-hub-optional]').forEach(card=>{
        if(card.dataset.hubOptional!==x.url)return;
        const a=el('a','hub-arrow','Open →');a.href=url(x.url);
        const label=card.querySelector('[data-hub-availability]');if(label)label.replaceWith(a);card.classList.remove('hub-waiting');
      });
    }catch{availability.set(x.url,false);}
    if(dialog.open)showResults();
  });
})();
