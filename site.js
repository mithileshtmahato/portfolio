document.addEventListener('DOMContentLoaded',()=>{
const nav=document.getElementById('mainNav'),menuToggle=document.getElementById('menuToggle'),navLinks=document.getElementById('navLinks'),menuIcon=document.getElementById('menuIcon');
const setIcon=o=>{if(menuIcon)menuIcon.textContent=o?'✕':'☰'};
const closeMenu=()=>{if(!navLinks||!menuToggle)return;navLinks.classList.remove('open');menuToggle.setAttribute('aria-expanded','false');setIcon(false)};
if(menuToggle&&navLinks){
menuToggle.addEventListener('click',()=>{const o=navLinks.classList.toggle('open');menuToggle.setAttribute('aria-expanded',String(o));setIcon(o)});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu()});
document.addEventListener('click',e=>{if(navLinks.classList.contains('open')&&!navLinks.contains(e.target)&&!menuToggle.contains(e.target))closeMenu()});}
const sections=Array.from(document.querySelectorAll('section[id]')),navAnchors=Array.from(document.querySelectorAll('.nav-links a[href^="#"]'));
const onScroll=()=>{if(nav)nav.classList.toggle('scrolled',window.scrollY>40);const pos=window.scrollY+140;let cur='';
for(const s of sections){if(s.offsetTop<=pos)cur=s.id}
navAnchors.forEach(l=>l.classList.toggle('active',l.getAttribute('href')==='#'+cur))};
window.addEventListener('scroll',onScroll,{passive:true});onScroll();
document.querySelectorAll('a[href^="#"]').forEach(a=>a.addEventListener('click',function(e){
const id=this.getAttribute('href');if(!id||id==='#')return;const t=document.querySelector(id);if(!t)return;
e.preventDefault();closeMenu();t.scrollIntoView({behavior:'smooth',block:'start'})}));
const rev=document.querySelectorAll('.reveal');
if('IntersectionObserver' in window){const ob=new IntersectionObserver((es,o)=>{es.forEach(en=>{if(en.isIntersecting){en.target.classList.add('active');o.unobserve(en.target)}})},{threshold:.06,rootMargin:'0px 0px -30px 0px'});rev.forEach(el=>ob.observe(el))}else rev.forEach(el=>el.classList.add('active'));
const fb=document.querySelectorAll('.filter-btn'),rows=document.querySelectorAll('#pacingTableBody tr');
fb.forEach(b=>b.addEventListener('click',()=>{const f=b.getAttribute('data-filter');fb.forEach(x=>x.classList.remove('active'));b.classList.add('active');
rows.forEach(r=>r.classList.toggle('hidden-row',!(f==='all'||r.getAttribute('data-channel')===f)))}));
const qaList=document.getElementById('qaList'),qaCount=document.getElementById('qaCount'),qaFill=document.getElementById('qaFill');
const upd=()=>{if(!qaList||!qaCount||!qaFill)return;const bs=qaList.querySelectorAll('input[type="checkbox"]');let c=0;bs.forEach(b=>{if(b.checked)c++});qaCount.textContent=c+' / '+bs.length+' Ready';qaFill.style.width=(bs.length?c/bs.length*100:0)+'%'};
if(qaList){qaList.addEventListener('change',upd);upd()}
const toast=document.getElementById('toast');let tt=null;
const show=m=>{if(!toast)return;toast.textContent=m;toast.classList.add('show');clearTimeout(tt);tt=setTimeout(()=>toast.classList.remove('show'),2200)};
document.querySelectorAll('.copy-btn').forEach(btn=>btn.addEventListener('click',async e=>{
e.preventDefault();e.stopPropagation();const v=btn.getAttribute('data-copy');if(!v)return;
try{await navigator.clipboard.writeText(v);const p=btn.textContent;btn.textContent='Copied';btn.classList.add('copied');show('Copied '+v);setTimeout(()=>{btn.textContent=p;btn.classList.remove('copied')},1800)}catch(_){show(v)}}));
});


(function(){var y=document.getElementById('yr');if(y)y.textContent=new Date().getFullYear();
var r=document.querySelector('[data-resume]');if(r&&window.fetch&&location.protocol!=='file:'){fetch(r.getAttribute('href'),{method:'HEAD'}).then(function(x){if(x.ok)r.hidden=false}).catch(function(){})}
var f=document.getElementById('cForm');if(f)f.addEventListener('submit',function(e){e.preventDefault();var d=new FormData(f),n=(d.get('name')||'').trim(),m=(d.get('email')||'').trim(),s=(d.get('subject')||'').trim(),b=(d.get('message')||'').trim(),er=document.getElementById('cErr');
if(!n||!s||!b){er.textContent='Please fill in your name, subject and message.';return}if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(m)){er.textContent='Please enter a valid email address.';return}er.textContent='';
location.href='mailto:mithileshtmahato@gmail.com?subject='+encodeURIComponent(s)+'&body='+encodeURIComponent(b+'\n\nFrom: '+n+' ('+m+')')})})();
