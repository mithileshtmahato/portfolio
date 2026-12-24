(function(){
const $=id=>document.getElementById(id);if(!$('fxForm'))return;
const SYM={INR:'₹',USD:'$',EUR:'€',GBP:'£'},cur=()=>$('kCur').value||'INR',sy=()=>SYM[cur()];
const F=[['name','Campaign name (optional)','text'],['plat','Platform','sel',['DV360','The Trade Desk','Other']],['deal','Deal type','sel',['Programmatic Guaranteed','Preferred Deal','Other']],['cpm','Fixed CPM','n'],['budget','Booked budget','n'],['bImps','Booked impressions','n'],['dImps','Actual delivered impressions','n'],['spend','Actual spend','n']];
const REQ={A:['cpm','budget'],B:['cpm','bImps'],C:['spend','dImps']};
const SAMPLE={name:'Spring Reach OTT (sample)',plat:'DV360',deal:'Programmatic Guaranteed',cpm:250,budget:500000,bImps:2000000,dImps:1150000,spend:295000};
let V={plat:'DV360',deal:'Programmatic Guaranteed'},last=[];
const mode=()=>document.querySelector('input[name=fxMode]:checked').value;
const num=k=>{const s=String(V[k]??'').trim();if(s==='')return{v:null};const n=Number(s.replace(/,/g,''));return isNaN(n)?{v:null,bad:1}:{v:n}};
const f=(x,t)=>x==null||!isFinite(x)?'—':t==='c'?(x<0?'−':'')+sy()+Math.abs(x).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2}):t==='p'?(x*100).toFixed(2)+'%':Math.round(x).toLocaleString('en-US');
const ci=x=>x==null||!isFinite(x)?'—':sy()+Math.round(x).toLocaleString('en-US');
function form(){$('fxForm').innerHTML=F.map(([k,l,t,o])=>{const req=REQ[mode()].includes(k);const lab=l+(req?' *':'');return t==='sel'?`<label>${lab}<select data-k="${k}">${o.map(x=>`<option${V[k]===x?' selected':''}>${x}</option>`).join('')}</select></label>`:`<label>${lab}${['cpm','budget','spend'].includes(k)?' ('+sy()+')':''}<input data-k="${k}" type="${t==='n'?'number':'text'}" ${t==='n'?'min="0" step="any" inputmode="decimal"':''} value="${V[k]??''}"></label>`}).join('')}
function calc(){const g={};['cpm','budget','bImps','dImps','spend'].forEach(k=>g[k]=num(k));const m=mode(),err=[];
 const names={cpm:'Fixed CPM',budget:'Booked budget',bImps:'Booked impressions',dImps:'Delivered impressions',spend:'Actual spend'};
 for(const k in g){if(g[k].bad)err.push(names[k]+' is not a number.');else if(g[k].v!=null&&g[k].v<0)err.push(names[k]+' cannot be negative.');}
 if(g.cpm.v!=null&&g.cpm.v<=0)err.push('Fixed CPM must be greater than zero.');
 const miss=REQ[m].filter(k=>g[k].v==null);$('fxMsg').textContent=err.join(' ')||(miss.length?'Mode '+m+' needs: '+miss.map(k=>names[k]).join(' and ')+'.':'');
 document.querySelectorAll('#fxForm input').forEach(i=>i.classList.toggle('bad',err.some(e=>e.startsWith(names[i.dataset.k]||'#'))));
 if(m==='C'&&g.dImps.v===0&&!err.length&&!miss.length)$('fxMsg').textContent='Delivered impressions must be greater than zero to calculate actual CPM.';
 if(err.length||miss.length){$('fxOut').innerHTML='';$('fxNote').textContent='';last=[];return}
 const c=g.cpm.v,B=g.budget.v,I=g.bImps.v,D=g.dImps.v,S=g.spend.v;
 const calcI=B!=null&&c>0?B/c*1000:null,calcB=I!=null&&c>0?I/1000*c:null,act=D>0&&S!=null?S/D*1000:null;
 const bookedI=I!=null?I:calcI,bookedB=B!=null?B:calcB;
 const out=[];const P=(l,v,t,pri)=>out.push([l,v,t,pri]);
 if(m==='A')P('Calculated impressions',calcI,'i',1);if(m==='B')P('Calculated budget',calcB,'c',1);if(m==='C')P('Actual CPM',act,'c',1);
 P('Booked (fixed) CPM',c!=null?c:null,'c');if(m!=='A')P('Calculated impressions',calcI,'i');if(m!=='B')P('Calculated budget',calcB,'c');if(m!=='C')P('Actual CPM',act,'c');
 P('Budget variance (spend − booked budget)',S!=null&&bookedB!=null?S-bookedB:null,'c');
 P('Rate variance (actual − fixed CPM)',act!=null&&c!=null?act-c:null,'c');
 P('Spend vs fixed-CPM cost of delivery',D!=null&&S!=null&&c!=null?S-D/1000*c:null,'c');
 P('Impression delivery',D!=null&&bookedI>0?D/bookedI:null,'p');
 P('Remaining impressions',D!=null&&bookedI!=null?bookedI-D:null,'i');
 P('Remaining budget',S!=null&&bookedB!=null?bookedB-S:null,'c');
 const shown=out.filter(o=>o[1]!=null);last=shown;
 $('fxOut').innerHTML=shown.map(([l,v,t,p])=>`<div class="lc" ${p?'style="border-color:var(--accent)"':''}><span>${l}</span><b>${t==='c'?f(v,'c'):t==='p'?f(v,'p'):f(v,'i')}</b></div>`).join('')||'<p class="note2">Enter the optional delivery fields to see delivery results.</p>';
 let n='Booked CPM is the agreed deal price; actual CPM is what delivery cost per 1,000 impressions. They can differ if delivery or spend data differs.';
 if(B!=null&&I!=null&&calcI&&Math.abs(calcI-I)/I>.01)n='Booked budget and booked impressions do not match the fixed CPM: the budget implies '+f(calcI,'i')+' impressions. '+n;
 $('fxNote').textContent=n}
function render(){form();calc()}
$('fxForm').addEventListener('input',e=>{const k=e.target.dataset.k;if(!k)return;V[k]=e.target.value;calc()});
document.querySelectorAll('input[name=fxMode]').forEach(r=>r.addEventListener('change',render));
$('kCur').addEventListener('change',render);
$('fxSample').onclick=()=>{V={...SAMPLE};render()};$('fxReset').onclick=()=>{V={plat:'DV360',deal:'Programmatic Guaranteed'};render()};
$('fxCopy').onclick=()=>{if(!last.length)return TL.toast('Nothing to copy');TL.copy('Fixed CPM & PG Deal ('+(V.deal||'')+', '+(V.plat||'')+', '+cur()+')'+(V.name?' – '+V.name:'')+'\n'+last.map(([l,v,t])=>l+': '+(t==='c'?f(v,'c'):t==='p'?f(v,'p'):f(v,'i'))).join('\n'))};
window.KPIFX={set(o,m){V={...V,...o};if(m)document.querySelector(`input[name=fxMode][value=${m}]`).checked=true;render()},get V(){return V}};
render();
})();
