(function(){
const $=id=>document.getElementById(id),DAY=864e5,pd=s=>Date.parse(s+'T00:00:00Z'),fd=t=>new Date(t).toISOString().slice(0,10);
const PLATS=['DV360','The Trade Desk','OTT / CTV','YouTube','Digital Audio','Display Advertising'];
const PCPM={'DV360':6.5,'The Trade Desk':9.5,'OTT / CTV':14,'YouTube':5.5,'Digital Audio':11,'Display Advertising':3.2};
const KEY='cf_camps_v1';let C=[],S={sort:'',edit:null};
const today=()=>fd(Date.now());
function seed(){const t=pd(today()),R=[ // name,adv,plat,startOff,len,budget,spendRatio,cpmFactor,status,delivery factor
['Spring Reach OTT','NOVA Beauty','OTT / CTV',-20,45,180000,0.78,1.05,'Active'],['Always-on Display','NOVA Home Care','Display Advertising',-40,90,90000,1.02,.95,'Active'],['Launch Video','NOVA Foods','YouTube',-12,28,75000,1.19,1.0,'Active'],['Retail Audio Push','NOVA Wellness','Digital Audio',-15,30,60000,0.99,1.02,'Active'],['Prospecting DV360','NOVA Beauty','DV360',-25,60,140000,0.97,1.0,'Active'],['CTV Festive Burst','NOVA Foods','OTT / CTV',-10,20,120000,1.0,1.0,'Paused'],['TTD Retargeting','NOVA Personal Care','The Trade Desk',-30,40,85000,0.62,1.1,'Active'],['Winter Brand YouTube','NOVA Fabric Care','YouTube',-50,45,70000,1.0,1.0,'Completed'],['Premium Display Takeover','NOVA Home Care','Display Advertising',-18,20,50000,1.0,1.0,'Active'],['Audio Evening Reach','NOVA Personal Care','Digital Audio',-6,30,40000,0,1,'Active'],['New Year OTT (scheduled)','NOVA Wellness','OTT / CTV',8,25,95000,0,1,'Active'],['Programmatic Always-on','NOVA Fabric Care','The Trade Desk',-35,50,110000,0.94,1.0,'Active']];
 return R.map((r,i)=>{const st=t+r[3]*DAY,en=st+(r[4]-1)*DAY,tot=r[4],el=Math.min(tot,Math.max(0,Math.round((t-st)/DAY)+1)),pl=PCPM[r[2]]*r[7],bI=Math.round(r[5]/PCPM[r[2]]*1000);
  let sp=Math.round(r[5]*el/tot*r[6]);if(r[0].startsWith('Premium'))sp=Math.round(r[5]*.97);if(r[8]==='Completed')sp=Math.round(r[5]*.99);
  const dI=sp?Math.round(sp/pl*1000):0;const c={id:'CF-'+(1001+i),name:r[0],adv:r[1],plat:r[2],start:fd(st),end:fd(en),budget:r[5],spend:sp,bImp:bI,dImp:dI,bReach:Math.round(bI/3.2),dReach:dI?Math.round(dI/3.4):0,status:r[8]};
  if(i===3){c.dReach=null}return c})}
function load(){try{C=JSON.parse(localStorage.getItem(KEY)||'null')}catch(e){C=null}if(!C||!C.length){C=seed()}}
function persist(){try{localStorage.setItem(KEY,JSON.stringify(C))}catch(e){}}
const num=v=>v===''||v==null||isNaN(Number(v))?null:Number(v);
function calc(c,asOf,tol){const s=pd(c.start),e=pd(c.end),a=pd(asOf),R={};
 R.miss=[];['name','start','end'].forEach(k=>{if(!c[k])R.miss.push(k)});['budget','spend','bImp','dImp'].forEach(k=>{if(num(c[k])==null)R.miss.push(k)});
 const valid=isFinite(s)&&isFinite(e)&&e>=s;R.total=valid?Math.round((e-s)/DAY)+1:null;
 R.elapsed=valid?Math.min(R.total,Math.max(0,Math.round((a-s)/DAY)+1)):null;R.remain=valid?R.total-R.elapsed:null;
 const b=num(c.budget),sp=num(c.spend),bi=num(c.bImp),di=num(c.dImp);
 R.exp=valid&&b!=null?b*R.elapsed/R.total:null;R.util=b?sp/b:null;R.deliv=bi?di/bi:null;R.cpm=di?sp/di*1e3:null;
 R.remB=b!=null&&sp!=null?b-sp:null;R.remI=bi!=null&&di!=null?bi-di:null;
 R.varA=R.exp!=null&&sp!=null?sp-R.exp:null;R.varP=R.exp?R.varA/R.exp:null;
 R.reqS=R.remain>0&&R.remB!=null?R.remB/R.remain:null;R.reqI=R.remain>0&&R.remI!=null?R.remI/R.remain:null;
 R.avgS=R.elapsed>0&&sp!=null?sp/R.elapsed:null;R.avgI=R.elapsed>0&&di!=null?di/R.elapsed:null;
 const live=c.status==='Active';R.proj=sp==null?null:(live&&R.avgS!=null?sp+R.avgS*R.remain:sp);R.projI=di==null?null:(live&&R.avgI!=null?di+R.avgI*R.remain:di);
 R.timeShare=R.total?R.elapsed/R.total:null;
 let st,why;
 if(c.status==='Paused'){st='Paused';why='Campaign is marked as paused.'}
 else if(c.status==='Completed'||(valid&&a>e)){st='Completed';why=c.status==='Completed'?'Campaign is marked completed.':'End date '+c.end+' has passed.'}
 else if(R.miss.length||!valid){st='Data Missing';why='Missing or invalid: '+(valid?'':'dates, ')+R.miss.join(', ')}
 else if(a<s){st='Scheduled';why='Starts on '+c.start+'.'}
 else if(!R.exp){st='On-Track';why='No expected spend yet.'}
 else if(R.varP<-tol){st='Under-Pacing';why='Spend is '+TL.pct(-R.varP)+' below expected ('+TL.cur(sp)+' vs '+TL.cur(R.exp)+'); tolerance ±'+TL.pct(tol,0)+'.'}
 else if(R.varP>tol){st='Over-Pacing';why='Spend is '+TL.pct(R.varP)+' above expected ('+TL.cur(sp)+' vs '+TL.cur(R.exp)+'); tolerance ±'+TL.pct(tol,0)+'.'}
 else{st='On-Track';why='Spend is within ±'+TL.pct(tol,0)+' of expected ('+TL.pct(R.varP)+').'}
 R.st=st;R.why=why;return R}
const SC={'Under-Pacing':'sy','Over-Pacing':'sp','On-Track':'sg','Completed':'sc','Paused':'sn','Scheduled':'sn','Data Missing':'sr'};
function ctx(){const asOf=$('cfAsOf').value||today(),tol=Math.max(0,num($('cfTol').value)||0)/100,q=$('cfQ').value.trim().toLowerCase(),pf=$('cfPlat').value,sf=$('cfStat').value;
 let rows=C.map(c=>({c,r:calc(c,asOf,tol)})).filter(x=>(!pf||x.c.plat===pf)&&(!sf||x.c.status===sf)&&(!q||(x.c.name+x.c.id+x.c.adv).toLowerCase().includes(q)));
 const k=S.sort;if(k==='spend')rows.sort((a,b)=>(num(b.c.spend)||0)-(num(a.c.spend)||0));if(k==='delivery')rows.sort((a,b)=>(a.r.deliv??9)-(b.r.deliv??9));if(k==='pace')rows.sort((a,b)=>(a.r.varP??9)-(b.r.varP??9));
 return{rows,asOf,tol}}
function agg(x){const rs=x.rows,sum=k=>rs.reduce((t,y)=>t+(num(y.c[k])||0),0),act=rs.filter(y=>['Under-Pacing','Over-Pacing','On-Track'].includes(y.r.st));
 const A={bud:sum('budget'),sp:sum('spend'),bI:sum('bImp'),dI:sum('dImp')};A.rem=A.bud-A.sp;A.util=A.bud?A.sp/A.bud:null;A.del=A.bI?A.dI/A.bI:null;A.cpm=A.dI?A.sp/A.dI*1e3:null;
 A.under=rs.filter(y=>y.r.st==='Under-Pacing').length;A.over=rs.filter(y=>y.r.st==='Over-Pacing').length;A.on=rs.filter(y=>y.r.st==='On-Track').length;
 const ex=act.reduce((t,y)=>t+(y.r.exp||0),0),sa=act.reduce((t,y)=>t+(num(y.c.spend)||0),0);A.ovp=ex?(sa-ex)/ex:null;A.ovs=!act.length?'No active campaigns':A.ovp<-x.tol?'Under-Pacing':A.ovp>x.tol?'Over-Pacing':'On-Track';return A}
function alerts(x){const L=[],add=(sev,y,m)=>L.push({sev,id:y.c.id,name:y.c.name,msg:m});
 for(const y of x.rows){const r=y.r,c=y.c,live=c.status==='Active'&&r.st!=='Completed'&&r.st!=='Scheduled';
  if(r.miss.length&&r.st!=='Completed')add('Warning',y,'Missing data: '+r.miss.join(', ')+'.');
  if(!live||r.st==='Data Missing')continue;
  if(r.varP!=null&&r.varP>x.tol)add(r.varP>3*x.tol?'Critical':'Warning',y,'Spending faster than planned: '+TL.pct(r.varP)+' above expected.');
  if(r.varP!=null&&r.varP<-x.tol)add(r.varP<-3*x.tol?'Critical':'Warning',y,'Spending slower than planned: '+TL.pct(-r.varP)+' below expected.');
  if(r.deliv!=null&&r.timeShare!=null&&r.deliv<r.timeShare-x.tol&&r.elapsed>0)add('Warning',y,'Delivery falling behind: '+TL.pct(r.deliv)+' of impressions delivered vs '+TL.pct(r.timeShare)+' of time elapsed.');
  if(r.util!=null&&r.util>=.9&&r.remain>0)add(r.util>=.98?'Critical':'Warning',y,'Budget nearly exhausted: '+TL.pct(r.util)+' used with '+r.remain+' day(s) left.');
  if(r.remain>0&&r.remain<=3)add('Information',y,'Campaign ends in '+r.remain+' day(s) ('+c.end+').');
  if(r.elapsed>0&&num(c.dImp)===0)add('Critical',y,'Zero delivery since start ('+c.start+').')}
 const o={Critical:0,Warning:1,Information:2};return L.sort((a,b)=>o[a.sev]-o[b.sev])}
/* ---- modelled daily series ---- */
function hash(s){let h=2166136261;for(const ch of s){h^=ch.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0}
function daily(c,asOf){const s=pd(c.start),e=pd(c.end),a=pd(asOf);if(!isFinite(s)||!isFinite(e))return{};const tot=Math.round((e-s)/DAY)+1,last=Math.min(Math.round((a-s)/DAY),tot-1),out={};let seed=hash(c.id||c.name),w=[];
 const nDel=c.status==='Paused'?Math.max(1,Math.round((last+1)*.8)):last+1;
 for(let i=0;i<nDel;i++){seed=Math.imul(seed,1664525)+1013904223>>>0;w.push((1+.18*Math.sin(i*2*Math.PI/7))*(.85+.3*(seed/4294967296)))}
 const sw=w.reduce((t,v)=>t+v,0),sp=num(c.spend)||0,di=num(c.dImp)||0;
 for(let i=0;i<tot;i++){const d=fd(s+i*DAY);out[d]={ps:(num(c.budget)||0)/tot,pi:(num(c.bImp)||0)/tot,as:i<nDel&&i<=last?sp*w[i]/sw:0,ai:i<nDel&&i<=last?di*w[i]/sw:0}}return out}
let CH={};
function charts(x){if(!window.Chart)return;const rs=x.rows,from=$('cfFrom').value||fd(pd(x.asOf)-29*DAY),to=$('cfTo').value||x.asOf;const days=[];for(let t=pd(from);t<=pd(to);t+=DAY)days.push(fd(t));
 const tot={};days.forEach(d=>tot[d]={ps:0,pi:0,as:0,ai:0});rs.forEach(y=>{const s=daily(y.c,x.asOf);days.forEach(d=>{if(s[d]){for(const k in tot[d])tot[d][k]+=s[d][k]}})});
 const ln=(id,l1,k1,l2,k2)=>TL.mk(id,{type:'line',data:{labels:days.map(d=>d.slice(5)),datasets:[{label:l1,data:days.map(d=>tot[d][k1]),borderColor:'#f59e0b',borderDash:[5,4],pointRadius:0,tension:.2},{label:l2,data:days.map(d=>tot[d][k2]),borderColor:'#22d3ee',backgroundColor:'rgba(34,211,238,.12)',fill:true,pointRadius:0,tension:.2}]},options:{scales:{y:{beginAtZero:true}}}});
 ln('cfC1','Planned spend','ps','Actual spend','as');ln('cfC2','Planned impressions','pi','Actual impressions','ai');
 const nm=rs.map(y=>y.c.id);TL.mk('cfC3',{type:'bar',data:{labels:nm,datasets:[{label:'Budget utilised %',data:rs.map(y=>y.r.util==null?0:+(y.r.util*100).toFixed(1)),backgroundColor:'#8b5cf6'}]},options:{indexAxis:'y',scales:{x:{beginAtZero:true}}}});
 TL.mk('cfC4',{type:'bar',data:{labels:nm,datasets:[{label:'Impression delivery %',data:rs.map(y=>y.r.deliv==null?0:+(y.r.deliv*100).toFixed(1)),backgroundColor:'#22d3ee'},{label:'Time elapsed %',data:rs.map(y=>y.r.timeShare==null?0:+(y.r.timeShare*100).toFixed(1)),backgroundColor:'#64748b'}]},options:{scales:{y:{beginAtZero:true}}}});
 const pl={};rs.forEach(y=>pl[y.c.plat]=(pl[y.c.plat]||0)+(num(y.c.spend)||0));TL.mk('cfC5',{type:'doughnut',data:{labels:Object.keys(pl),datasets:[{data:Object.values(pl),backgroundColor:TL.PAL,borderWidth:0}]}});
 const col={'Under-Pacing':'#f59e0b','Over-Pacing':'#a855f7','On-Track':'#22c55e'};TL.mk('cfC6',{type:'bar',data:{labels:nm,datasets:[{label:'Pacing variance %',data:rs.map(y=>y.r.varP==null?0:+(y.r.varP*100).toFixed(1)),backgroundColor:rs.map(y=>col[y.r.st]||'#64748b')}]},options:{scales:{y:{}}}});
 TL.mk('cfC7',{type:'bar',data:{labels:nm,datasets:[{label:'Booked budget',data:rs.map(y=>num(y.c.budget)||0),backgroundColor:'#64748b'},{label:'Actual spend',data:rs.map(y=>num(y.c.spend)||0),backgroundColor:'#22d3ee'},{label:'Projected final spend',data:rs.map(y=>y.r.proj||0),backgroundColor:'#f59e0b'},{label:'Remaining budget',data:rs.map(y=>Math.max(0,y.r.remB||0)),backgroundColor:'#8b5cf6'}]},options:{scales:{y:{beginAtZero:true}}}})}
/* ---- render ---- */
function table(x){const H=['ID','Campaign','Advertiser','Platform','Start','End','Budget','Spend','Booked imps','Delivered imps','Booked reach','Delivered reach','Status','Pacing status','Why','',''];
 $('cfT').innerHTML='<thead><tr>'+H.map(h=>`<th>${h}</th>`).join('')+'</tr></thead><tbody>'+x.rows.map(({c,r})=>`<tr><td>${TL.esc(c.id)}</td><td>${TL.esc(c.name)}</td><td>${TL.esc(c.adv)}</td><td>${TL.esc(c.plat)}</td><td>${c.start}</td><td>${c.end}</td><td>${TL.cur(num(c.budget))}</td><td>${TL.cur(num(c.spend))}</td><td>${TL.n(num(c.bImp))}</td><td>${TL.n(num(c.dImp))}</td><td>${TL.n(num(c.bReach))}</td><td>${num(c.dReach)==null?'<span class="warn">missing</span>':TL.n(num(c.dReach))}</td><td>${c.status}</td><td><span class="st ${SC[r.st]}">${r.st}</span></td><td class="wrap">${TL.esc(r.why)}</td><td><button class="bt" data-e="${c.id}">Edit</button></td><td><button class="bt d" data-d="${c.id}">Delete</button></td></tr>`).join('')+'</tbody>';
 if(!x.rows.length)$('cfT').innerHTML+='<tbody><tr><td colspan="17">No campaigns match the filters.</td></tr></tbody>'}
function kpis(x){const A=agg(x);const K=[['Total booked budget',TL.cur(A.bud)],['Total spend',TL.cur(A.sp)],['Remaining budget',TL.cur(A.rem)],['Budget utilisation',TL.pct(A.util)],['Booked impressions',TL.n(A.bI)],['Delivered impressions',TL.n(A.dI)],['Impression delivery',TL.pct(A.del)],['Average CPM',TL.cur(A.cpm,2)],['Overall pacing',A.ovs,A.ovp==null?'':'Active campaigns: '+TL.pct(A.ovp)+' vs expected'],['Under-pacing',A.under],['Over-pacing',A.over],['On-track',A.on]];
 $('cfK').innerHTML=K.map(k=>`<div class="kp"><span>${k[0]}</span><b>${k[1]}</b>${k[2]?`<small>${k[2]}</small>`:''}</div>`).join('');return A}
function render(){const x=ctx();table(x);const A=kpis(x);const al=alerts(x);$('cfA').innerHTML=al.length?al.map(a=>`<div class="al ${a.sev}"><b>${a.sev}</b><span><b style="min-width:0;text-transform:none;font:inherit">${TL.esc(a.id)} · ${TL.esc(a.name)}</b><br>${TL.esc(a.msg)}</span></div>`).join(''):'<div class="note2">No alerts for the current selection.</div>';
 charts(x);sim(x,A);window.__cf={x,A,al}}
/* ---- simulator ---- */
let SIM={add:0,days:0,daily:'',freq:3,alloc:null,cpm:null};
function sim(x,A){const act=x.rows.filter(y=>y.c.status==='Active'&&['Under-Pacing','Over-Pacing','On-Track'].includes(y.r.st)),box=$('cfSim');
 if(!act.length){box.innerHTML='<p class="note2">No active campaigns in the current selection to simulate.</p>';return}
 const P={};act.forEach(y=>{const o=P[y.c.plat]=P[y.c.plat]||{rem:0,sp:0,im:0,days:0};o.rem+=Math.max(0,y.r.remB||0);o.sp+=num(y.c.spend)||0;o.im+=num(y.c.dImp)||0;o.days=Math.max(o.days,y.r.remain||0)});
 const pl=Object.keys(P),totRem=pl.reduce((t,p)=>t+P[p].rem,0),maxD=Math.max(...pl.map(p=>P[p].days)),cpmOf=p=>P[p].im?P[p].sp/P[p].im*1e3:PCPM[p]||8;
 if(!SIM.alloc||pl.join()!==SIM.pl){SIM.pl=pl.join();SIM.alloc={};SIM.cpm={};pl.forEach(p=>{SIM.alloc[p]=totRem?+(P[p].rem/totRem*100).toFixed(1):0;SIM.cpm[p]=+cpmOf(p).toFixed(2)})}
 const avail=totRem+SIM.add,days=maxD+SIM.days,dep=SIM.daily!==''&&num(SIM.daily)!=null?Math.min(avail,num(SIM.daily)*days):avail,aT=pl.reduce((t,p)=>t+(+SIM.alloc[p]||0),0);
 let oSp=0,oIm=0,nSp=0,nIm=0;const rows=pl.map(p=>{const o=P[p].rem,oi=o/cpmOf(p)*1e3,n=dep*(+SIM.alloc[p]||0)/100,ni=SIM.cpm[p]>0?n/SIM.cpm[p]*1e3:0;oSp+=o;oIm+=oi;nSp+=n;nIm+=ni;return{p,o,oi,n,ni,cpm:SIM.cpm[p]}});
 const bI=act.reduce((t,y)=>t+(num(y.c.bImp)||0),0),dI=act.reduce((t,y)=>t+(num(y.c.dImp)||0),0),curDel=bI?(dI+oIm)/bI:null,newDel=bI?(dI+nIm)/bI:null;
 box.innerHTML=`<div class="banner">Modelled estimates only. Impressions and reach follow your CPM and frequency assumptions and are not guaranteed delivery.</div><div class="bar2"><label class="fld">Additional budget<input type="number" min="0" id="sAdd" value="${SIM.add}"></label><label class="fld">Extra campaign days<input type="number" min="0" id="sDays" value="${SIM.days}"></label><label class="fld">Daily spend (optional)<input type="number" min="0" id="sDaily" value="${SIM.daily}" placeholder="auto"></label><label class="fld">Assumed frequency<input type="number" min="1" step="0.1" id="sFreq" value="${SIM.freq}"></label></div>
 <div class="tw2"><table><thead><tr><th>Platform</th><th>Original remaining</th><th>Proposed share %</th><th>Proposed budget</th><th>CPM assumption</th><th>Original est. impressions</th><th>Proposed est. impressions</th></tr></thead><tbody>${rows.map(r=>`<tr><td>${r.p}</td><td>${TL.cur(r.o)}</td><td><input type="number" min="0" step="0.1" data-a="${r.p}" value="${SIM.alloc[r.p]}" style="width:80px"></td><td>${TL.cur(r.n)}</td><td><input type="number" min="0" step="0.1" data-m="${r.p}" value="${r.cpm}" style="width:80px"></td><td>${TL.n(r.oi)}</td><td>${TL.n(r.ni)}</td></tr>`).join('')}</tbody></table></div>
 ${Math.abs(aT-100)>.05?`<p class="warn note2">Shares add up to ${aT.toFixed(1)}%, not 100%. Unallocated budget is not spent in the model.</p>`:''}
 <div class="kpis" style="margin-top:.8rem"><div class="kp"><span>Budget deployed</span><b>${TL.cur(dep)}</b><small>vs original ${TL.cur(totRem)}</small></div><div class="kp"><span>Original est. impressions</span><b>${TL.n(oIm)}</b></div><div class="kp"><span>Proposed est. impressions</span><b>${TL.n(nIm)}</b></div><div class="kp"><span>Est. blended CPM</span><b>${TL.cur(nIm?nSp/nIm*1e3:null,2)}</b><small>original ${TL.cur(oIm?oSp/oIm*1e3:null,2)}</small></div><div class="kp"><span>Est. reach (assumed freq ${SIM.freq})</span><b>${TL.n(SIM.freq>0?nIm/SIM.freq:null)}</b></div><div class="kp"><span>Expected delivery improvement</span><b>${curDel==null?'—':((newDel-curDel)*100>=0?'+':'')+((newDel-curDel)*100).toFixed(1)+' pts'}</b><small>${TL.pct(curDel)} → ${TL.pct(newDel)} of booked impressions</small></div></div>`;
 const rd=()=>sim(x,A);$('sAdd').onchange=e=>{SIM.add=Math.max(0,+e.target.value||0);rd()};$('sDays').onchange=e=>{SIM.days=Math.max(0,+e.target.value||0);rd()};$('sDaily').onchange=e=>{SIM.daily=e.target.value;rd()};$('sFreq').onchange=e=>{SIM.freq=Math.max(1,+e.target.value||3);rd()};
 box.querySelectorAll('[data-a]').forEach(i=>i.onchange=e=>{SIM.alloc[i.dataset.a]=Math.max(0,+e.target.value||0);rd()});box.querySelectorAll('[data-m]').forEach(i=>i.onchange=e=>{SIM.cpm[i.dataset.m]=Math.max(0,+e.target.value||0);rd()})}
/* ---- add / edit ---- */
const F=[['id','Campaign ID','text'],['name','Campaign name','text'],['adv','Advertiser','text'],['plat','Platform','sel'],['start','Start date','date'],['end','End date','date'],['budget','Total booked budget','number'],['spend','Actual spend','number'],['bImp','Booked impressions','number'],['dImp','Delivered impressions','number'],['bReach','Booked reach','number'],['dReach','Delivered reach','number'],['status','Campaign status','sel2']];
function openM(c){S.edit=c?c.id:null;$('cfMT').textContent=c?'Edit campaign':'Add campaign';const v=c||{id:'CF-'+(1001+C.length+Math.floor(Math.random()*90)),plat:PLATS[0],status:'Active',start:today(),end:fd(Date.now()+29*DAY)};
 $('cfF').innerHTML=F.map(([k,l,t])=>`<label class="fld">${l}${t==='sel'?`<select data-k="${k}">${PLATS.map(p=>`<option${v[k]===p?' selected':''}>${p}</option>`).join('')}</select>`:t==='sel2'?`<select data-k="${k}">${['Active','Paused','Completed'].map(p=>`<option${v[k]===p?' selected':''}>${p}</option>`).join('')}</select>`:`<input data-k="${k}" type="${t}" ${t==='number'?'min="0" step="any"':''} value="${TL.esc(v[k]??'')}">`}</label>`).join('');$('cfE').textContent='';$('cfM').classList.add('on')}
function saveM(){const o={};document.querySelectorAll('#cfF [data-k]').forEach(e=>o[e.dataset.k]=e.value.trim());const er=[];
 if(!o.name)er.push('Campaign name is required.');if(!o.id)er.push('Campaign ID is required.');if(C.some(c=>c.id===o.id&&c.id!==S.edit))er.push('That Campaign ID already exists.');
 if(!o.start||!o.end)er.push('Start and end dates are required.');else if(pd(o.end)<pd(o.start))er.push('End date must not be before the start date.');
 ['budget','spend','bImp','dImp','bReach','dReach'].forEach(k=>{if(o[k]!==''&&(isNaN(Number(o[k]))||Number(o[k])<0))er.push(k+' must be a number of zero or more.')});
 if(o.budget===''||Number(o.budget)<=0)er.push('Total booked budget must be greater than zero.');
 if(er.length){$('cfE').textContent=er.join(' ');return}
 ['budget','spend','bImp','dImp','bReach','dReach'].forEach(k=>o[k]=o[k]===''?null:Number(o[k]));
 if(S.edit){const i=C.findIndex(c=>c.id===S.edit);C[i]=o}else C.push(o);persist();$('cfM').classList.remove('on');render()}
/* ---- export ---- */
function sumRows(x){return[['Campaign ID','Campaign','Advertiser','Platform','Start','End','Campaign status','Pacing status','Reason','Budget','Spend','Remaining budget','Budget utilisation %','Booked impressions','Delivered impressions','Remaining impressions','Impression delivery %','Actual CPM','Expected spend','Pacing variance','Pacing variance %','Required daily spend','Required daily impressions','Projected final spend']].concat(x.rows.map(({c,r})=>[c.id,c.name,c.adv,c.plat,c.start,c.end,c.status,r.st,r.why,c.budget,c.spend,r.remB,r.util==null?'':+(r.util*100).toFixed(2),c.bImp,c.dImp,r.remI,r.deliv==null?'':+(r.deliv*100).toFixed(2),r.cpm==null?'':+r.cpm.toFixed(2),r.exp==null?'':+r.exp.toFixed(2),r.varA==null?'':+r.varA.toFixed(2),r.varP==null?'':+(r.varP*100).toFixed(2),r.reqS==null?'':+r.reqS.toFixed(2),r.reqI==null?'':Math.round(r.reqI),r.proj==null?'':+r.proj.toFixed(2)]))}
function filt(x){return[$('cfPlat').value||'All platforms',$('cfStat').value||'All statuses',$('cfQ').value||'no search','as of '+x.asOf,'tolerance ±'+(x.tol*100)+'%'].join(' · ')}
const guard=()=>{const x=ctx();if(!x.rows.length){TL.toast('No campaigns match the filters');return null}return x};
$('cfCsv').onclick=()=>{const x=guard();if(x)TL.save('campaign_pacing_summary.csv',TL.csv(sumRows(x)),'text/csv')};
$('cfXls').onclick=()=>{const x=guard();if(!x)return;const A=agg(x),al=alerts(x);TL.xlsx('campaign_pacing_report.xlsx',{Summary:[['CampaignFlow pacing report (synthetic/sample or user data)'],['Filters',filt(x)],['Generated',new Date().toISOString().slice(0,10)],[],['Budget',A.bud],['Spend',A.sp],['Remaining',A.rem],['Utilisation',A.util],['Delivered impressions',A.dI],['Impression delivery',A.del],['Average CPM',A.cpm],['Under-pacing',A.under],['Over-pacing',A.over],['On-track',A.on]],Campaigns:sumRows(x),Alerts:[['Severity','Campaign','Message']].concat(al.map(a=>[a.sev,a.id+' '+a.name,a.msg]))})};
$('cfPdf').onclick=()=>{const x=guard();if(!x)return;const A=agg(x),al=alerts(x);TL.pdf('CampaignFlow – Executive Summary',['Filters: '+filt(x),'Generated: '+new Date().toISOString().slice(0,10)],[{h:'Key figures',t:[['Metric','Value'],['Booked budget',TL.cur(A.bud)],['Spend',TL.cur(A.sp)],['Remaining',TL.cur(A.rem)],['Utilisation',TL.pct(A.util)],['Impression delivery',TL.pct(A.del)],['Average CPM',TL.cur(A.cpm,2)],['Overall pacing',A.ovs],['Under / over / on-track',A.under+' / '+A.over+' / '+A.on]]},{h:'Campaigns',t:[['ID','Campaign','Platform','Spend','Delivery','Variance','Pacing status']].concat(x.rows.map(({c,r})=>[c.id,c.name,c.plat,TL.cur(num(c.spend)),TL.pct(r.deliv),TL.pct(r.varP),r.st]))},{h:'Alerts',t:[['Severity','Campaign','Message']].concat(al.length?al.map(a=>[a.sev,a.id,a.msg]):[['—','—','No alerts']])}],'campaignflow_executive_summary.pdf')};
/* ---- wire up ---- */
$('cfAsOf').value=today();$('cfPlat').innerHTML='<option value="">All platforms</option>'+PLATS.map(p=>`<option>${p}</option>`).join('');
['cfAsOf','cfTol','cfPlat','cfStat','cfQ','cfFrom','cfTo'].forEach(i=>$(i).addEventListener('input',render));$('cfSort').onchange=e=>{S.sort=e.target.value;render()};
$('cfAdd').onclick=()=>openM(null);$('cfX').onclick=()=>$('cfM').classList.remove('on');$('cfSave').onclick=saveM;
$('cfReset').onclick=()=>{C=seed();persist();SIM.alloc=null;render();TL.toast('Sample data reloaded')};
$('cfT').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.e)openM(C.find(c=>c.id===b.dataset.e));if(b.dataset.d&&confirm('Delete campaign '+b.dataset.d+'?')){C=C.filter(c=>c.id!==b.dataset.d);persist();render()}});
load();render();window.__cfCalc=calc;
})();
