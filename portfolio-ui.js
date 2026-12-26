(() => {
  'use strict';
  const page=document.querySelector('.portfolio-page');
  if(!page)return;
  const root=document.documentElement,themeKey='mithilesh.portfolio.theme.v1',themeButton=document.getElementById('portfolio-theme-switch');
  const themeMeta=document.querySelector('meta[name="theme-color"]');
  function setTheme(value,persist=false){
    const light=value==='light';
    root.setAttribute('data-pf-theme',light?'light':'dark');
    if(themeButton){
      themeButton.setAttribute('aria-checked',String(light));
      themeButton.setAttribute('title',light?'Switch to dark mode':'Switch to light mode');
      themeButton.hidden=false;
    }
    if(themeMeta)themeMeta.setAttribute('content',light?'#f8f7f3':'#101419');
    if(persist){try{localStorage.setItem(themeKey,light?'light':'dark')}catch(_){}}
  }
  setTheme(root.getAttribute('data-pf-theme'));
  themeButton?.addEventListener('click',()=>setTheme(root.getAttribute('data-pf-theme')==='light'?'dark':'light',true));
  addEventListener('storage',e=>{if(e.key===themeKey||e.key===null)setTheme(e.newValue==='light'?'light':'dark')});

  const menu=document.getElementById('portfolio-menu'),nav=document.getElementById('portfolio-nav'),links=[...document.querySelectorAll('[data-section-link]')],header=document.querySelector('.pf-header');
  function closeMenu(){nav.classList.remove('pf-nav-open');menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-label','Open navigation')}
  menu.addEventListener('click',()=>{const on=nav.classList.toggle('pf-nav-open');menu.setAttribute('aria-expanded',String(on));menu.setAttribute('aria-label',on?'Close navigation':'Open navigation')});
  nav.addEventListener('click',e=>{if(e.target.closest('a'))closeMenu()});
  document.addEventListener('click',e=>{if(!header.contains(e.target))closeMenu()});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.getAttribute('aria-expanded')==='true'){closeMenu();menu.focus()}});
  document.addEventListener('hub:search-open',closeMenu);
  matchMedia('(min-width:768px)').addEventListener?.('change',e=>{if(e.matches)closeMenu()});
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const sections=links.map(a=>document.querySelector(a.getAttribute('href'))).filter(Boolean);
  const progress=document.getElementById('reading-progress');
  let pending=false,lastHeaderHeight=0;
  function update(){
    pending=false;
    let root=document.documentElement,top=window.scrollY,max=root.scrollHeight-window.innerHeight;
    progress.style.width=(max>0?Math.min(100,Math.max(0,top/max*100)):0)+'%';
    const headerHeight=Math.ceil(header.getBoundingClientRect().height);
    if(headerHeight!==lastHeaderHeight){root.style.setProperty('--pf-header-offset',(headerHeight+12)+'px');lastHeaderHeight=headerHeight}
    const position=headerHeight+Math.min(140,innerHeight*.18);
    let active=sections[0];for(const s of sections)if(s.getBoundingClientRect().top<=position)active=s;
    if(max>10&&top>=max-6)active=sections.at(-1);
    links.forEach(a=>{let yes=a.getAttribute('href')==='#'+active.id;a.classList.toggle('is-active',yes);if(yes)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')});
  }
  function schedule(){if(!pending){pending=true;requestAnimationFrame(update)}}
  addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule);addEventListener('load',schedule);schedule();
  if('IntersectionObserver'in window&&!reduce.matches){
    const els=[...document.querySelectorAll('.pf-reveal')];
    const io=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('pf-visible');io.unobserve(entry.target)}}),{threshold:0.05,rootMargin:'0px 0px 0px 0px'});
    els.forEach(el=>io.observe(el));page.classList.add('pf-reveal-ready');
    reduce.addEventListener?.('change',e=>{if(e.matches){page.classList.remove('pf-reveal-ready');io.disconnect()}});
  }
  const photo=document.getElementById('portrait-image'),stage=document.getElementById('portrait-stage'),frame=document.getElementById('portrait-frame');
  const fallback=()=>{if(!photo.dataset.fallback){photo.dataset.fallback='true';photo.src='assets/photo.jpg'}};
  photo.addEventListener('error',fallback);if(photo.complete&&photo.naturalWidth===0)fallback();
  function reset(){frame.style.setProperty('--tilt-x','0deg');frame.style.setProperty('--tilt-y','0deg')}
  stage.addEventListener('pointermove',e=>{
    if(reduce.matches||e.pointerType!=='mouse')return;
    const b=stage.getBoundingClientRect(),x=Math.max(0,Math.min(1,(e.clientX-b.left)/b.width)),y=Math.max(0,Math.min(1,(e.clientY-b.top)/b.height));
    frame.style.setProperty('--tilt-x',((.5-y)*7).toFixed(2)+'deg');frame.style.setProperty('--tilt-y',((x-.5)*7).toFixed(2)+'deg');frame.style.setProperty('--light-x',(x*100).toFixed(1)+'%');frame.style.setProperty('--light-y',(y*100).toFixed(1)+'%');
  });
  stage.addEventListener('pointerleave',reset);reduce.addEventListener?.('change',reset);
  document.getElementById('portfolio-year').textContent=new Date().getFullYear();
})();
