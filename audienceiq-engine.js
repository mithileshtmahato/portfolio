/* AudienceIQ — original, offline planning model. Forecasts are illustrative, not measured reach. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.AudienceIQ=api})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const VERSION=1,MAX_LINES=60,MAX_SAVED=16,MAX_MONEY=1e10,MAX_U=1e10,MAX_IMP=1e12;
const DEVICES=['Mobile','CTV','Desktop','Tablet','Audio','Other'];
const FORMATS=['Video','Display','Audio','Native','CTV video','Other'];
const IDENTITY=['People','Households','Devices'];
const OBJECTIVES=['Unique reach','Effective reach','Impressions'];
const FIELDS={
 id:['Line ID','Line ID|Workspace Unit ID|Placement ID|Unit ID|Line Item ID|ID'],
 segment:['Audience segment','Audience segment|Audience|Segment|Target Audience|Audience Name'],
 publisher:['Publisher','Publisher|Publisher Name|Inventory Source|Supply Vendor|Partner'],
 device:['Device','Device|Device Type|Environment|Screen'],
 format:['Format','Format|Ad Format|Media Type'],
 cpm:['CPM','CPM|Contract CPM|Planned CPM|Booked CPM'],
 budget:['Budget','Budget|Booked Budget|Planned Budget|Budget INR'],
 address:['Addressable %','Addressable %|Addressable Percentage|Addressable Share %|Addressable Reach %'],
 size:['Addressable audience','Addressable audience|Addressable Audience Size|Audience Size|Segment Size'],
 min:['Min budget','Min budget|Minimum Budget|Min Spend'],
 max:['Max budget','Max budget|Maximum Budget|Max Spend'],
 note:['Notes','Notes|Comments|Assumptions']
};
const finite=Number.isFinite,blank=x=>x==null||String(x).trim()==='',txt=(x,n=140)=>String(x??'').trim().slice(0,n),clone=x=>JSON.parse(JSON.stringify(x));
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),ratio=(n,d)=>d>0?n/d:null;
function number(v,label,{min=0,max=Number.MAX_SAFE_INTEGER,integer=false,optional=false}={}){
 if(blank(v)){if(optional)return null;throw Error(label+' is required.')}
 if(typeof v!=='number'&&typeof v!=='string')throw Error(label+' must be numeric.');
 if(typeof v==='string'&&v.trim().endsWith('%')&&!label.includes('%'))throw Error(label+' must not be entered as a percentage.');
 let s=String(v).trim().replace(/^₹\s*/,'').replace(/,/g,'').replace(/%$/,'').trim();
 if(typeof v==='string'&&!/^[+]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(s))throw Error(label+' must be a valid number.');
 let n=Number(s);if(!finite(n)||n<min||n>max||integer&&!Number.isInteger(n))throw Error(label+' must be '+(integer?'a whole number ':'')+'between '+min.toLocaleString('en-IN')+' and '+max.toLocaleString('en-IN')+'.');return n
}
const choose=(v,a,def)=>blank(v)?def:a.find(x=>x.toLowerCase()===txt(v).toLowerCase())||(()=>{throw Error('Choose one of '+a.join(', ')+'.')})();
function row(raw,u){let r={id:txt(raw.id,100),segment:txt(raw.segment),publisher:txt(raw.publisher)||'Unspecified',device:choose(raw.device,DEVICES,'Other'),format:choose(raw.format,FORMATS,'Other'),note:txt(raw.note,1000)};
 if(!r.id||!r.segment)throw Error('Line ID and audience segment are required.');
 r.cpm=number(raw.cpm,'CPM',{min:.01,max:1e7});r.budget=number(raw.budget,'Budget',{max:MAX_MONEY});
 let addr=number(raw.address,'Addressable %',{max:100,optional:true}),size=number(raw.size,'Addressable audience',{max:u,integer:true,optional:true});
 if(addr===null&&size===null)throw Error('Enter an addressable percentage or addressable audience size.');
 if(addr!==null&&size!==null&&Math.abs(addr/100*u-size)>.51)throw Error('Addressable percentage and audience size disagree.');
 r.address=addr??(size/u*100);r.min=number(raw.min,'Min budget',{max:MAX_MONEY,optional:true})??0;r.max=number(raw.max,'Max budget',{max:MAX_MONEY,optional:true});
 if(r.max!==null&&r.min>r.max)throw Error('Minimum budget is greater than maximum.');
 if(Math.floor(r.budget/r.cpm*1000)>MAX_IMP)throw Error('Line impression estimate exceeds supported limit.');
 return r
}
function scenario(raw){let s={name:txt(raw.name)||'Untitled audience plan',universe:number(raw.universe,'Shared universe',{min:1,max:MAX_U,integer:true}),identity:choose(raw.identity,IDENTITY,'People'),threshold:number(raw.threshold,'Effective frequency',{min:1,max:20,integer:true}),target:number(raw.target,'Reach goal %',{max:100}),budget:number(raw.budget,'Total media budget',{max:MAX_MONEY}),objective:choose(raw.objective,OBJECTIVES,'Unique reach'),note:txt(raw.note,1200)};
 if(!Array.isArray(raw.lines)||raw.lines.length>MAX_LINES)throw Error('Plan supports up to '+MAX_LINES+' lines.');
 let ids=new Set();s.lines=raw.lines.map(x=>{let r=row(x,s.universe);if(ids.has(r.id))throw Error('Duplicate line ID: '+r.id);ids.add(r.id);return r});return s
}
function initial(){return {name:'CTV + mobile brand launch',universe:2000000,identity:'People',threshold:3,target:55,budget:500000,objective:'Unique reach',note:'Synthetic planning example. One common cross-device person universe; independent random exposure is a scenario assumption, not measured overlap.',lines:[
{id:'A-001',segment:'Entertainment enthusiasts',publisher:'StreamSphere',device:'CTV',format:'CTV video',cpm:220,budget:180000,address:45,min:70000,max:260000,note:'Synthetic premium video'},
{id:'A-002',segment:'Entertainment enthusiasts',publisher:'ViewCloud',device:'Mobile',format:'Video',cpm:115,budget:160000,address:65,min:50000,max:280000,note:'Synthetic mobile reach'},
{id:'A-003',segment:'In-market shoppers',publisher:'OpenVista',device:'Desktop',format:'Display',cpm:85,budget:90000,address:40,min:15000,max:180000,note:'Synthetic display'},
{id:'A-004',segment:'Lifestyle listeners',publisher:'AudioWave',device:'Audio',format:'Audio',cpm:145,budget:70000,address:30,min:10000,max:130000,note:'Synthetic audio'}
]}}
function demo(){return {version:VERSION,mode:'Synthetic demo',current:scenario(initial()),saved:[]}}
function empty(){return {version:VERSION,mode:'Personal workspace',current:scenario({name:'New audience plan',universe:1000000,identity:'People',threshold:3,target:50,budget:0,objective:'Unique reach',lines:[],note:''}),saved:[]}}
function restore(raw){if(!raw||raw.version!==VERSION||!Array.isArray(raw.saved)||raw.saved.length>MAX_SAVED)throw Error('Invalid AudienceIQ backup.');let ids=new Set();return {version:VERSION,mode:raw.mode==='Synthetic demo'?'Synthetic demo':'Personal workspace',current:scenario(raw.current),saved:raw.saved.map(x=>{let id=txt(x.id);if(!id||ids.has(id))throw Error('Duplicate or missing saved scenario ID.');ids.add(id);return {id,label:txt(x.label)||'Saved scenario',at:txt(x.at),plan:scenario(x.plan)}})}}
function modelLine(r,u,k=3,bins=Math.max(10,k)){
 const a=clamp(r.address/100,0,1),addressable=u*a,imps=Math.floor(r.budget/r.cpm*1000+1e-9);
 if(imps>MAX_IMP)throw Error('Estimated impressions exceed supported limit for '+r.id+'.');
 const lambda=addressable>0?imps/addressable:0,exposed=addressable>0?imps:0,prob=new Array(bins).fill(0);
 let p=Math.exp(-lambda);prob[0]=1-a+a*p;for(let i=1;i<bins;i++){p=p===0?0:p*lambda/i;prob[i]=a*p}
 let reach=addressable===0?0:clamp(addressable*(-Math.expm1(-lambda)),0,Math.min(addressable,exposed));
 let effective=k===1?reach:clamp(u*(1-prob.slice(0,k).reduce((s,x)=>s+x,0)),0,Math.min(reach,exposed/k));
 return {...r,addressable,imps,exposed,lambda,prob,reach,effective,freq:ratio(exposed,reach),cpr:ratio(r.budget,reach),cper:ratio(r.budget,effective),issues:[...(r.address===0&&r.budget>0?['No addressable audience · impressions not assigned to modeled universe']:[]),...(r.budget<r.min?['Below minimum budget']:[]),...(r.max!==null&&r.budget>r.max?['Above maximum budget']:[])]}
}
function combine(lines,u,k,bins=Math.max(10,k)){
 let dist=new Array(bins).fill(0);dist[0]=1;let nr=1,imps=0,exposed=0,spend=0,sumReach=0;const ordered=[];
 for(let l of lines){let newDist=new Array(bins).fill(0);for(let n=0;n<bins;n++)for(let j=0;j<=n;j++)newDist[n]+=dist[j]*l.prob[n-j];dist=newDist;
  let increment=nr*l.reach;nr*=1-clamp(l.reach/u,0,1);imps+=l.imps;exposed+=l.exposed;spend+=l.budget;sumReach+=l.reach;ordered.push({...l,increment,union:u*(1-nr)})}
 let reach=clamp(u*(1-nr),0,Math.min(u,exposed,sumReach));let effective=k===1?reach:clamp(u*(1-dist.slice(0,k).reduce((a,b)=>a+b,0)),0,Math.min(reach,exposed/k));
 let counts=dist.map(x=>u*clamp(x,0,1)),tail=u*clamp(1-dist.reduce((a,b)=>a+b,0),0,1);
 return {ordered,imps,exposed,spend,reach,effective,sumReach,duplicateExposures:Math.max(0,sumReach-reach),freq:ratio(exposed,reach),cpm:ratio(spend*1000,imps),cpr:ratio(spend,reach),cper:ratio(spend,effective),reachPct:reach/u,effectivePct:effective/u,dist:counts,tail,lower:Math.max(0,...lines.map(r=>r.reach)),upper:Math.min(u,sumReach)}
}
function model(s){let bins=Math.max(10,s.threshold),lines=s.lines.map(r=>modelLine(r,s.universe,s.threshold,bins)),a=combine(lines,s.universe,s.threshold,bins);return {...a,lines,universe:s.universe,threshold:s.threshold,identity:s.identity,budget:s.budget,unallocated:s.budget-a.spend,target:s.target,goalPeople:s.universe*s.target/100,goalGap:Math.max(0,s.universe*s.target/100-a.reach),warnings:[...(a.spend>s.budget+.001?['Allocated budget exceeds planning budget.']:[]),...(a.spend<s.budget-.001?['Part of the planning budget is unallocated.']:[]),...(a.imps>a.exposed?['Some estimated impressions are not assigned to a reachable audience.']:[]),...(lines.some(l=>l.issues.length)?['One or more lines require validation.']:[])]}}
function grouped(s,key){let m=new Map();for(let l of s.lines){let name=l[key]||'Unspecified';if(!m.has(name))m.set(name,[]);m.get(name).push(modelLine(l,s.universe,s.threshold,Math.max(10,s.threshold)))}
 let nr=1,out=[];for(let [name,ls] of m){let a=combine(ls,s.universe,s.threshold);let increment=nr*a.reach;nr*=1-a.reach/s.universe;out.push({name,n:ls.length,...a,increment,union:s.universe*(1-nr)})}return out}
function overlap(universe,a,b,shared=null){let u=number(universe,'Common universe',{min:1,max:MAX_U,integer:true}),x=number(a,'Audience A',{max:u,integer:true}),y=number(b,'Audience B',{max:u,integer:true}),lo=Math.max(0,x+y-u),hi=Math.min(x,y),independent=x*y/u;
 let o=blank(shared)?independent:number(shared,'Shared audience',{min:lo,max:hi,integer:true});return {u,a:x,b:y,shared:o,onlyA:x-o,onlyB:y-o,reach:x+y-o,neither:u-x-y+o,low:lo,high:hi,independent,unionLow:Math.max(x,y),unionHigh:Math.min(u,x+y),jaccard:ratio(o,x+y-o),overlapSmaller:ratio(o,Math.min(x,y)),incrementB:y-o,assumption:blank(shared)?'Independent overlap estimate':'User-supplied overlap'} }
function pairwise(s){let a=model(s).lines;return a.map(x=>({line:x,values:a.map(y=>x.id===y.id?{shared:x.reach,share:x.reach>0?1:null}:{shared:x.reach*y.reach/s.universe,share:ratio(x.reach*y.reach/s.universe,Math.min(x.reach,y.reach))})}))}
function curve(s){let a=model(s);return [0,.25,.5,.75,1,1.25,1.5,2].map(f=>{let x=model({...s,lines:s.lines.map(r=>({...r,budget:Math.min(MAX_MONEY,MAX_IMP*r.cpm/1000,r.budget*f)}))});return {factor:f,budget:x.spend,reach:x.reach,effective:x.effective,imps:x.imps,exposed:x.exposed,freq:x.freq,reachPct:x.reachPct,effectivePct:x.effectivePct}})}
const cents=v=>Math.round(v*100),money=v=>v/100;
function optimize(s,total=s.budget,step=5000,objective=s.objective){
 let t=cents(number(total,'Optimization budget',{max:MAX_MONEY})),h=cents(number(step,'Allocation step',{min:.01,max:MAX_MONEY})),obj=choose(objective,OBJECTIVES,s.objective);
 if(!s.lines.length)throw Error('Add planning lines first.');
 const min=s.lines.map(r=>Math.ceil(r.min*100-1e-7)),max=s.lines.map(r=>Math.min(r.max===null?t:Math.floor(r.max*100+1e-7),Math.floor(MAX_IMP*r.cpm/1000*100))),sum=v=>v.reduce((a,b)=>a+b,0);
 if(min.some((v,i)=>v>max[i]))throw Error('A line minimum exceeds its feasible maximum.');
 if(sum(min)>t)throw Error('Total minimum budgets exceed the available budget.');
 let a=[...min],left=t-sum(a);let maxIterations=500;if(Math.ceil(left/h)>maxIterations)throw Error('Increase step size to '+money(Math.ceil(left/maxIterations)).toLocaleString('en-IN',{maximumFractionDigits:2})+' or more (maximum 500 allocation steps).');
 const metric=m=>obj==='Unique reach'?m.reach:obj==='Effective reach'?m.effective:m.imps;
 // Greedy constrained allocation; base and candidate distributions are computed from each line independently.
 const n=Math.max(10,s.threshold),build=(i,b)=>modelLine({...s.lines[i],budget:money(b)},s.universe,s.threshold,n);
 let ls=a.map((b,i)=>build(i,b)),base=combine(ls,s.universe,s.threshold,n),iterations=0;
 const conv=(a,b)=>{let c=new Array(n).fill(0);for(let p=0;p<n;p++)for(let j=0;j<=p;j++)c[p]+=a[j]*b[p-j];return c},unit=()=>[1,...Array(n-1).fill(0)];
 while(left>0&&iterations++<maxIterations+s.lines.length){let best=-1,bestScore=-Infinity,bestAdd=0,bestLine=null;
  // Precompute distribution without each row. Evaluate candidates without rebuilding the entire plan.
  let pre=[unit()],post=Array(ls.length+1);post[ls.length]=unit();for(let i=0;i<ls.length;i++)pre.push(conv(pre[i],ls[i].prob));for(let i=ls.length-1;i>=0;i--)post[i]=conv(ls[i].prob,post[i+1]);
  for(let i=0;i<a.length;i++){let add=Math.min(h,left,max[i]-a[i]);if(add<=0||s.lines[i].address===0)continue;let ml=build(i,a[i]+add),other=conv(pre[i],post[i+1]),p=conv(other,ml.prob),candidate=obj==='Impressions'?base.imps-ls[i].imps+ml.imps:obj==='Unique reach'?s.universe*(1-p[0]):s.universe*(1-p.slice(0,s.threshold).reduce((x,y)=>x+y,0)),score=(candidate-metric(base))/add;
    if(score>bestScore+1e-14){bestScore=score;best=i;bestAdd=add;bestLine=ml}}
  if(best<0||bestScore<=1e-14)break;a[best]+=bestAdd;left-=bestAdd;ls[best]=bestLine;base=combine(ls,s.universe,s.threshold,n)
 }
 let plan=scenario({...s,budget:money(t),objective:obj,lines:s.lines.map((r,i)=>({...r,budget:money(a[i])}))}),after=model(plan),before=model(s);
 return {plan,after,before,objective:obj,step:money(h),allocated:money(t-left),remaining:money(left),iterations,delta:{reach:after.reach-before.reach,effective:after.effective-before.effective,imps:after.imps-before.imps,budget:after.spend-before.spend}}
}
const normalized=v=>String(v??'').normalize('NFKC').toLowerCase().replace(/[^a-z0-9%]+/g,' ').trim();
function suggest(headers){return Object.fromEntries(Object.entries(FIELDS).map(([k,[_,aliases]])=>{let idx=-1;for(let a of aliases.split('|')){idx=headers.findIndex(h=>normalized(h)===normalized(a));if(idx>=0)break}return [k,idx]}))}
function inspectRows(s,grid,map,mode='append'){if(!['append','replace'].includes(mode))throw Error('Invalid import mode.');if(grid.length>2000)throw Error('Maximum 2,000 source rows; a plan may contain up to '+MAX_LINES+' lines.');
 let old=new Set(mode==='append'?s.lines.map(r=>r.id):[]),count=new Map(),goods=[],errors=[];
 grid.forEach((v,i)=>{if(!v.some(x=>!blank(x)))return;let raw={};for(let k of Object.keys(FIELDS))if(map[k]>=0)raw[k]=v[map[k]];let id=txt(raw.id,100);count.set(id,(count.get(id)||0)+1);try{let r=row(raw,s.universe);if(old.has(r.id))throw Error('Line ID already exists in current plan. Edit it or choose replace mode.');goods.push({index:i+1,row:r})}catch(e){errors.push({index:i+1,error:e.message})}});
 goods=goods.filter(v=>{if(count.get(v.row.id)>1){errors.push({index:v.index,error:'Duplicate line ID in import.'});return false}return true});
 if(goods.length+(mode==='append'?s.lines.length:0)>MAX_LINES)throw Error('Accepted lines would exceed '+MAX_LINES+'. Reduce the import or start a new plan.');
 return {goods,errors:errors.sort((a,b)=>a.index-b.index)}
}
return {VERSION,MAX_LINES,MAX_SAVED,DEVICES,FORMATS,IDENTITY,OBJECTIVES,FIELDS,clone,number,row,scenario,demo,empty,restore,modelLine,combine,model,grouped,overlap,pairwise,curve,optimize,suggest,inspectRows}
});
