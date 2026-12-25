/* Adifyx — original, synthetic media buying simulator. No network calls. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.Adifyx=api})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const DAY=86400000, SCALE=1000000;
const geos=['North','South','West','East'],devices=['Mobile','Desktop','CTV','Tablet'],audiences=['General','Sports fans','Entertainment','Shopping intent'],formats=['Display','Video','Audio'];
const inventory=[
{id:'INV-01',name:'MetroStream',publisher:'MetroStream Video',format:'Video',device:'CTV',deal:'PG',price:220,auction:'Fixed price',supply:1.1},
{id:'INV-02',name:'Vista Video Exchange',publisher:'Vista Media',format:'Video',device:'Any',deal:'Open auction',price:85,auction:'First price',supply:2.4},
{id:'INV-03',name:'Pulse Audio Select',publisher:'Pulse Audio',format:'Audio',device:'Mobile',deal:'Preferred',price:110,auction:'Fixed price',supply:1.2},
{id:'INV-04',name:'Atlas Display',publisher:'Atlas Network',format:'Display',device:'Any',deal:'Open auction',price:30,auction:'First price',supply:2.8},
{id:'INV-05',name:'Arena Sports Video',publisher:'Arena Sports',format:'Video',device:'Mobile',deal:'PMP',price:125,auction:'First price',supply:1.4},
{id:'INV-06',name:'Cinema Select',publisher:'Cinema Select',format:'Video',device:'CTV',deal:'Preferred',price:185,auction:'Fixed price',supply:1.1}
];
const types=['partners','advertisers','campaigns','ios','lines','creatives'];
const parentType={advertisers:'partners',campaigns:'advertisers',ios:'campaigns',lines:'ios',creatives:'advertisers'};
const childTypes={partners:['advertisers'],advertisers:['campaigns','creatives'],campaigns:['ios'],ios:['lines']};
const prefix={partners:'P',advertisers:'A',campaigns:'C',ios:'IO',lines:'LI',creatives:'CR'};
const budgetTypes=['campaigns','ios','lines'];
const find=(s,t,id)=>s[t].find(r=>r.id===id);
const money=n=>Math.round(Number(n)*SCALE);
function date(s){if(!/^\d{4}-\d{2}-\d{2}$/.test(s||''))return null;const d=Date.parse(s+'T00:00:00Z');return Number.isFinite(d)&&new Date(d).toISOString().slice(0,10)===s?d:null}
const iso=d=>new Date(d).toISOString().slice(0,10),addDays=(d,n)=>iso(date(d)+n*DAY);
const finite=(n,min=0,max=10000000)=>typeof n==='number'&&Number.isFinite(n)&&n>=min&&n<=max;
const safe=(v,b,max=100)=>finite(v,b,max)&&Number.isInteger(v);
function rng(seed){let n=seed>>>0;return ()=>{n=(n+0x6D2B79F5)>>>0;let t=n;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296}}
function blank(){return {version:1,next:1,seed:2027,clock:'2027-01-01',startClock:'2027-01-01',partners:[],advertisers:[],campaigns:[],ios:[],lines:[],creatives:[],daily:[],requests:[],freq:{},events:[],audit:[]}}
function nextId(s,t){return prefix[t]+'-'+String(s.next++).padStart(4,'0')}
function log(s,text){s.audit.unshift({date:s.clock,text});s.audit=s.audit.slice(0,100)}
function ancestors(s,line){const io=find(s,'ios',line.parent),campaign=io&&find(s,'campaigns',io.parent),adv=campaign&&find(s,'advertisers',campaign.parent),partner=adv&&find(s,'partners',adv.parent);return {io,campaign,adv,partner}}
function lineTotals(s,id){const d=s.daily.filter(r=>r.line===id);return d.reduce((a,r)=>{for(const k of ['spend','requests','eligible','bids','wins','clicks','starts','q25','q50','q75','completions'])a[k]+=r[k]||0;for(const [k,v] of Object.entries(r.reasons||{}))a.reasons[k]=(a.reasons[k]||0)+v;return a},{spend:0,requests:0,eligible:0,bids:0,wins:0,clicks:0,starts:0,q25:0,q50:0,q75:0,completions:0,reasons:{}})}
function related(s,t,id){if(t==='lines')return s.lines.filter(l=>l.id===id);return s.lines.filter(l=>{const a=ancestors(s,l);return ({ios:a.io,campaigns:a.campaign,advertisers:a.adv,partners:a.partner})[t]?.id===id})}
function spendFor(s,t,id){const ids=new Set(related(s,t,id).map(r=>r.id));return s.daily.reduce((a,r)=>a+(ids.has(r.line)?r.spend:0),0)}
function childrenBudget(s,t,id){const c=childTypes[t]?.[0];return c&&budgetTypes.includes(c)?s[c].filter(r=>r.parent===id).reduce((a,r)=>a+money(r.budget),0):0}
function qa(s,t,r,launch=false){const errors=[],warnings=[];const err=m=>errors.push(m),warn=m=>warnings.push(m);
 if(!r||!r.name?.trim())err('Name is required.');
 if(!r)return {errors,warnings};
 if(r.name.length>120)err('Name exceeds 120 characters.');
 if(!['Draft','Active','Paused'].includes(r.status))err('Invalid status.');
 if(parentType[t]){const p=find(s,parentType[t],r.parent);if(!p)err('Select an existing parent.');else if(launch&&p.status!=='Active')err('Parent must be active first.')}
 if(budgetTypes.includes(t)){if(!finite(r.budget,.01))err('Budget must be greater than ₹0 and at most ₹1 crore.');if(date(r.start)==null||date(r.end)==null||r.start>r.end)err('Valid start and end dates are required.');if(date(r.start)!=null&&date(r.end)!=null&&(date(r.end)-date(r.start))/DAY>365)err('Flight cannot exceed 366 days.');
 const p=parentType[t]&&find(s,parentType[t],r.parent);if(p&&budgetTypes.includes(parentType[t])){if(r.start<p.start||r.end>p.end)err('Flight must fit parent dates.');const sum=s[t].filter(x=>x.parent===r.parent&&x.id!==r.id).reduce((a,x)=>a+money(x.budget),0)+money(r.budget);if(sum>money(p.budget))err('Sibling allocations exceed parent budget.')}
 if(childrenBudget(s,t,r.id)>money(r.budget))err('Child allocations exceed this budget.');
 for(const ct of childTypes[t]||[])if(budgetTypes.includes(ct)&&s[ct].some(c=>c.parent===r.id&&(c.start<r.start||c.end>r.end)))err('Existing child flights must fit these dates.');
 if(spendFor(s,t,r.id)>money(r.budget))err('Budget cannot be below historical spend.');if(launch&&r.end<s.clock)err('Flight ended before the simulation date.');
 }
 if(t==='creatives'){if(!formats.includes(r.format))err('Select a supported format.');if(!r.asset?.trim())err('Enter a synthetic asset label.');if(r.format!=='Display'&&!safe(r.duration,1,120))err('Video/audio duration must be 1–120 seconds.');if(!['Approved','Review','Rejected'].includes(r.review))err('Select a review state.');if(r.review!=='Approved'){if(launch)err('Creative must be approved before activation.');else warn('Creative is not approved.');}}
 if(t==='lines'){const inv=inventory.find(i=>i.id===r.inventory),a=ancestors(s,r);
 if(!inv)err('Select an inventory source.');else{if(inv.format!==r.format)err('Inventory and line formats must match.');if(inv.device!=='Any'&&r.device!=='Any'&&inv.device!==r.device)err('Device targeting conflicts with this inventory.');if(r.bid<inv.price)err('Bid cap is below inventory floor / fixed CPM.');if(inv.deal==='PG')warn('PG uses fixed price here; actual reservation and guaranteed volume are not simulated.')}
 if(!formats.includes(r.format)||!['Any',...geos].includes(r.geo)||!['Any',...devices].includes(r.device)||!['Any',...audiences].includes(r.audience))err('Invalid targeting.');
 if(!finite(r.bid,.01,100000)||!finite(r.dayCap,.01)||!safe(r.freqCap,1,100)||!safe(r.target,1,1000000000))err('Use a positive bid, daily cap, impression goal and integer lifetime frequency cap.');
 if(r.dayCap>r.budget)warn('Daily cap exceeds lifetime budget; lifetime cap still applies.');
 if(!['Even','ASAP'].includes(r.pacing))err('Select pacing mode.');
 const c=find(s,'creatives',r.creative);if(!c||!a.adv||c.parent!==a.adv.id||c.format!==r.format)err('Assign a same-advertiser creative with matching format.');else if(c.review!=='Approved'||c.status!=='Active')err('Creative must be approved and active.');
 if(a.campaign&&a.io&&a.adv&&a.partner&&launch&&[a.campaign,a.io,a.adv,a.partner].some(p=>p.status!=='Active'))err('All ancestors must be active.');
 if(r.target>0&&r.bid>0&&r.target*r.bid/1000>r.budget*1.2)warn('Goal may exceed budget at the entered bid CPM.');
 }
 return {errors:[...new Set(errors)],warnings:[...new Set(warnings)]}
}
function saveEntity(s,t,row){if(!types.includes(t))throw Error('Unknown entity.');let curr=row.id&&find(s,t,row.id);if(row.id&&!curr)throw Error('Entity no longer exists.');if(!curr&&s[t].length>=100)throw Error('Maximum 100 records per entity type.');
 const r={...row,name:String(row.name||'').trim(),status:curr?.status||'Draft'};
 if(curr&&row.parent!==curr.parent&&(s.daily.some(d=>related(s,t,curr.id).some(l=>l.id===d.line))||(childTypes[t]||[]).some(ct=>s[ct].some(c=>c.parent===curr.id))||t==='creatives'&&s.lines.some(l=>l.creative===curr.id)))throw Error('Parent cannot change after child assignment or delivery.');
 if(curr&&t==='lines'&&s.daily.some(d=>d.line===curr.id)&&(r.start!==curr.start||r.format!==curr.format))throw Error('Start date and format are locked after delivery.');
 const q=qa(s,t,r,false);if(q.errors.length)throw Error(q.errors.join(' '));if(curr){Object.assign(curr,r);if(curr.status==='Active'&&qa(s,t,curr,true).errors.length)curr.status='Paused';log(s,'Edited '+t+' '+curr.id);return curr}
 r.id=nextId(s,t);s[t].push(r);log(s,'Created '+t+' '+r.id);return r
}
function status(s,t,id,newStatus){const r=find(s,t,id);if(!r)throw Error('Record missing.');if(!['Active','Paused','Draft'].includes(newStatus))throw Error('Invalid status.');if(newStatus==='Active'){const q=qa(s,t,r,true);if(q.errors.length)throw Error(q.errors.join(' '));if(t==='creatives'&&r.review!=='Approved')throw Error('Approve the creative first.')}r.status=newStatus;log(s,newStatus+' '+t+' '+id);return r}
function remove(s,t,id){const r=find(s,t,id);if(!r)throw Error('Record missing.');if((childTypes[t]||[]).some(ct=>s[ct].some(c=>c.parent===id))||t==='creatives'&&s.lines.some(l=>l.creative===id))throw Error('Remove dependent records or assignments first.');if(t==='lines'&&s.daily.some(x=>x.line===id))throw Error('Line has simulation history; pause instead.');s[t]=s[t].filter(x=>x.id!==id);log(s,'Deleted '+t+' '+id)}
function demo(){const s=blank();function p(t,v){const r={id:nextId(s,t),status:'Active',...v};s[t].push(r);return r}
 const partner=p('partners',{name:'Demo Media Collective'}),adv=p('advertisers',{name:'Nova Home (fictional)',parent:partner.id}),adv2=p('advertisers',{name:'Orbit Retail (fictional)',parent:partner.id});
 const c1=p('campaigns',{name:'Nova • Launch awareness',parent:adv.id,start:'2027-01-01',end:'2027-01-14',budget:420,objective:'Awareness'}),c2=p('campaigns',{name:'Orbit • Consideration',parent:adv2.id,start:'2027-01-01',end:'2027-01-14',budget:300,objective:'Consideration'});
 const io1=p('ios',{name:'Premium video',parent:c1.id,start:c1.start,end:c1.end,budget:420}),io2=p('ios',{name:'Retail mix',parent:c2.id,start:c2.start,end:c2.end,budget:300});
 const video=p('creatives',{name:'Nova 20s spot',parent:adv.id,format:'Video',asset:'Synthetic video asset',duration:20,review:'Approved'}),display=p('creatives',{name:'Orbit 300 × 250',parent:adv2.id,format:'Display',asset:'Synthetic banner asset',duration:0,review:'Approved'}),audio=p('creatives',{name:'Orbit audio 15s',parent:adv2.id,format:'Audio',asset:'Synthetic audio asset',duration:15,review:'Approved'});
 const line=(name,parent,format,inventory,creative,budget,bid,target,geo,device,audience,freqCap,pacing='Even')=>p('lines',{name,parent,format,inventory,creative,budget,bid,target,geo,device,audience,freqCap,pacing,dayCap:Math.max(1,budget/5),start:'2027-01-01',end:'2027-01-14'});
 line('CTV premium · PG',io1.id,'Video','INV-01',video.id,180,220,820,'Any','CTV','Any',4);
 line('Online video · prospecting',io1.id,'Video','INV-02',video.id,240,155,1700,'Any','Any','Any',5);
 line('Display · intent',io2.id,'Display','INV-04',display.id,200,70,3600,'Any','Any','Shopping intent',8);
 line('Audio · preferred',io2.id,'Audio','INV-03',audio.id,100,110,910,'Any','Mobile','Any',4);
 log(s,'Loaded synthetic workspace');simulate(s,3,2400);return s
}
function simulate(s,days,opps){
 if(!safe(days,1,7)||!safe(opps,100,5000))throw Error('Choose 1–7 days and 100–5,000 opportunities per day.');
 if((date(s.clock)-date(s.startClock))/DAY+days>90)throw Error('90-day simulation limit reached. Reset demo or workspace.');
 const rngRun=rng(s.seed+Math.floor(date(s.clock)/DAY)),spend=new Map(),dailySpent=new Map(),lineHistory=new Map();
 for(const t of budgetTypes)for(const x of s[t])spend.set(x.id,spendFor(s,t,x.id));for(const l of s.lines)lineHistory.set(l.id,lineTotals(s,l.id));
 const totalSupply=inventory.reduce((a,i)=>a+i.supply,0),pick=xs=>xs[Math.floor(rngRun()*xs.length)],events=[];
 for(let n=0;n<days;n++){const day=s.clock,stats=new Map(),active=[];dailySpent.clear();
 for(const l of s.lines){const a=ancestors(s,l);if(l.status==='Active'&&l.start<=day&&l.end>=day&&[a.io,a.campaign,a.adv,a.partner].every(x=>x&&x.status==='Active')&&qa(s,'lines',l,true).errors.length===0){active.push({l,...a});stats.set(l.id,{date:day,line:l.id,spend:0,requests:0,eligible:0,bids:0,wins:0,clicks:0,starts:0,q25:0,q50:0,q75:0,completions:0,reasons:{}})}}
 let fulfilled=0;const reason=(r,k)=>r.reasons[k]=(r.reasons[k]||0)+1;
 for(let o=0;o<opps;o++){let w=rngRun()*totalSupply,inv=inventory[0];for(const i of inventory){w-=i.supply;if(w<0){inv=i;break}}
 const geo=pick(geos),device=inv.device==='Any'?pick(devices):inv.device,audience=pick(audiences),user=geo+'|'+device+'|'+audience+'|'+Math.floor(rngRun()*34),p=inv.auction==='Fixed price'?inv.price:Math.round(inv.price*(1+rngRun()*1.65)*100)/100;
 const bidders=[];
 for(const a of active){const l=a.l,r=stats.get(l.id);r.requests++;
 if(l.inventory!==inv.id){reason(r,'Inventory mismatch');continue}if(l.geo!=='Any'&&l.geo!==geo||l.device!=='Any'&&l.device!==device||l.audience!=='Any'&&l.audience!==audience){reason(r,'Targeting mismatch');continue}
 if(l.freqCap<=(s.freq[l.id]?.[user]||0)){reason(r,'Frequency cap');continue}
 const life=money(l.budget),elapsed=(date(day)-date(l.start))/DAY+1,span=(date(l.end)-date(l.start))/DAY+1,dayPlan=l.pacing==='Even'?Math.max(0,Math.floor(life*elapsed/span)-(spend.get(l.id)||0)):Infinity;
 const charge=Math.round((inv.auction==='Fixed price'?inv.price:l.bid)*1000);
 if((spend.get(l.id)||0)+charge>life||(spend.get(a.io.id)||0)+charge>money(a.io.budget)||(spend.get(a.campaign.id)||0)+charge>money(a.campaign.budget)){reason(r,'Lifetime or parent budget');continue}
 if((dailySpent.get(l.id)||0)+charge>money(l.dayCap)||charge>dayPlan){reason(r,'Daily pacing cap');continue}
 r.eligible++;r.bids++;
 if(l.bid<p){reason(r,'Below market price');continue}bidders.push({a,r,charge});
 }
 bidders.sort((x,y)=>y.a.l.bid-x.a.l.bid||x.a.l.id.localeCompare(y.a.l.id));const win=bidders[0];
 if(win){fulfilled++;for(const x of bidders.slice(1))reason(x.r,'Outbid by another line');const {a,r,charge}=win,l=a.l;for(const id of [l.id,a.io.id,a.campaign.id])spend.set(id,(spend.get(id)||0)+charge);dailySpent.set(l.id,(dailySpent.get(l.id)||0)+charge);r.spend+=charge;r.wins++;
 const f=s.freq[l.id]||(s.freq[l.id]={});f[user]=(f[user]||0)+1;const clickRate=l.format==='Display'?.009:l.format==='Video'&&device!=='CTV'?.005:0.001;if(rngRun()<clickRate)r.clicks++;
 if(l.format==='Video'||l.format==='Audio'){r.starts++;let x=rngRun();if(x<.95)r.q25++;if(x<.9)r.q50++;if(x<.86)r.q75++;if(x<.79)r.completions++}
 }
 if(o>=opps-24)events.push({date:day,request:'R'+(o+1),inventory:inv.name,geo,device,audience,marketCPM:p,outcome:win?win.a.l.name:'No fill',price:win?win.charge/1000:null,bids:bidders.length});
 }
 for(const r of stats.values())s.daily.push(r);s.requests.push({date:day,opportunities:opps,filled:fulfilled});s.clock=addDays(day,1)
 }
 s.events=events.slice(-70).reverse();s.seed=(s.seed+days*7919)>>>0;log(s,'Simulated '+days+' day(s) × '+opps+' opportunities');return {days,opps}
}
const ratio=(a,b,m=1)=>b>0?a/b*m:null;
function metrics(s,ls=s.lines){const ids=new Set(ls.map(l=>l.id)),d=s.daily.filter(r=>ids.has(r.line));const a={spend:0,requests:0,eligible:0,bids:0,wins:0,clicks:0,starts:0,q25:0,q50:0,q75:0,completions:0};for(const r of d)for(const k of Object.keys(a))a[k]+=r[k]||0;
 const u=new Set();for(const l of ls)for(const user of Object.keys(s.freq[l.id]||{}))u.add(user); const budget=ls.reduce((v,l)=>v+l.budget,0),target=ls.reduce((v,l)=>v+l.target,0);
 return {...a,spend:a.spend/SCALE,reach:u.size,budget,target,cpm:ratio(a.spend/SCALE,a.wins,1000),ctr:ratio(a.clicks,a.wins,100),vtr:ratio(a.completions,a.starts,100),winRate:ratio(a.wins,a.bids,100),freq:ratio(a.wins,u.size),delivery:ratio(a.wins,target,100),budgetDelivery:ratio(a.spend/SCALE,budget,100)}
}
function health(s,l){const m=metrics(s,[l]),through=addDays(s.clock,-1),span=(date(l.end)-date(l.start))/DAY+1,elapsed=Math.max(0,Math.min(span,(date(through)-date(l.start))/DAY+1)),remaining=span-elapsed,expected=elapsed/span*100,pace=ratio(m.delivery,expected,100),forecast=elapsed>0?m.wins/elapsed*span:null,required=remaining>0?Math.max(0,l.target-m.wins)/remaining:null;let status=m.delivery>105?'Over-delivered':m.delivery>=100?'Delivered':remaining===0?'Ended short':l.status!=='Active'?'Not active':elapsed===0?'Not started':pace<90?'Underpacing':pace>110?'Overpacing':'On track';
 const q=qa(s,'lines',l,true);const a=ancestors(s,l);if(l.status==='Active'&&[a.io,a.campaign,a.adv,a.partner].some(x=>!x||x.status!=='Active'))status='Parent paused';else if(l.status==='Active'&&q.errors.length&&remaining>0)status='QA blocked';const reasons=lineTotals(s,l.id).reasons,recommend=[]; if(q.errors.length)recommend.push(...q.errors);if(status==='Underpacing'||status==='Ended short'){const ranked=Object.entries(reasons).filter(([k])=>k!=='Inventory mismatch').sort((a,b)=>b[1]-a[1]);const top=ranked[0]?.[0];recommend.push(top?'Inspect '+top.toLowerCase()+'; compare available inventory, approved targeting and pacing constraints.':'Review supply and settings.');if(required!=null)recommend.push('Required daily delivery: '+Math.ceil(required)+' impressions.')}
 if(status==='Overpacing'||status==='Over-delivered')recommend.push('Review pacing settings and impression goal; budget caps still apply.');if(m.budgetDelivery>=100&&m.delivery<100)recommend.push('Budget exhausted before impression goal; reconcile cost and delivery.');const inv=inventory.find(i=>i.id===l.inventory);if(inv?.deal!=='Open auction')recommend.push('Respect negotiated deal terms; do not change price or allocation without approval.');if(!recommend.length)recommend.push('Continue monitoring.');return {...m,elapsed,span,remaining,expected,pace,forecast,required,status,reasons,recommend,q}
}
function resetDelivery(s,start){if(date(start)==null)throw Error('Choose a valid start date.');s.clock=s.startClock=start;s.daily=[];s.freq={};s.requests=[];s.events=[];s.seed=2027;log(s,'Reset simulation delivery and clock')}
return {types,parentType,childTypes,inventory,geos,devices,audiences,formats,blank,demo,qa,saveEntity,status,remove,find,ancestors,related,spendFor,simulate,metrics,health,lineTotals,resetDelivery,iso,date,addDays,ratio,SCALE}
});
