/* CampaignOS v1 — original local campaign management engine; INR, one plan row per delivery unit. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.CampaignOS=api})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const VERSION=1, DAY=86400000, MAX_ROWS=20000;
const CHECKS=[
['brief','Approved media plan, objective and booking terms'],['mapping','Advertiser, campaign, IO and delivery-unit IDs verified'],['flight','Dates, budget, CPM and planned delivery reconciled'],['inventory','Deal ID, supply, geography and targeting verified'],['creative','Creative specs, assets and policy approvals checked'],['tracking','CM360 / verification / conversion tracking validated'],['frequency','Frequency and audience settings checked'],['preview','Independent prelaunch QA and final preview completed']];
const LIFE=['Draft','Ready','Live','Paused','Completed'];const PRI=['Critical','High','Medium','Low'];const ISSUE=['Open','In progress','Escalated','Resolved'];
const PLAN={
id:['Workspace Unit ID','Workspace Unit ID|Unit ID|Line Item ID|TTD Ad Group ID|Ad Group ID|Placement ID|DV360 Line Item ID'],
advertiser:['Advertiser','Advertiser|Advertiser Name|Client|Account'],
brand:['Brand','Brand|UNCC Brand|Brand Name'],
campaign:['Campaign Name','Campaign Name|Global Campaign Name|Campaign'],
campaignId:['Campaign ID','Campaign ID|Global Campaign ID'],
io:['IO Name','IO Name|IO Name (Unique Campaign ID)|Insertion Order Name|Insertion Order'],
ioId:['IO ID','IO ID|DV360 IO ID|Insertion Order ID'],
unit:['Delivery Unit Name','Delivery Unit Name|Line Item Name|Line Item|Ad Group Name|Placement|Placement Name'],
platform:['Platform','Platform|DSP|Buying Platform|Media Platform'],
publisher:['Publisher','Publisher|Publisher Name|Supply Vendor|Inventory Source|Exchange'],
format:['Format','Format|Media Type|Ad Format'],
market:['Market','Market|Geo|Geography|Country|Region'],
deal:['Deal ID','Deal ID|DealId|Marketplace Deal ID'],
buy:['Buy Type','Buy Type|Deal Type|Buying Type'],
adGroupId:['Ad Group ID','Ad Group ID|TTD Ad Group ID|Ad Group Identifier'],
placementId:['Placement ID','Placement ID|CM360 Placement ID'],
adId:['Ad ID','Ad ID|Creative ID'],
symphonyId:['Symphony ID','Symphony ID'],
paid:['Bonus/Paid','Bonus/Paid|Paid/Bonus|Paid or Bonus'],
start:['Start Date','Start Date|Actual Start Date|Flight Start'],
end:['End Date','End Date|Flight End'],
budget:['Booked Budget','Booked Budget|Planned Budget|Budget|Budget Goal'],
impressions:['Booked Impressions','Booked Impressions|Planned Impressions|Impression Goal'],
reach:['Booked Unique Reach @ 1+','Booked Unique Reach @ 1+|Booked Reach @ 1+|Planned Reach|Booked Reach'],
effective:['Booked Unique Reach @ Effective','Booked Unique Reach @ Effective|Booked Reach @ Effective|Planned Effective Reach'],
effectiveAt:['Effective Frequency Threshold','Effective Frequency Threshold|Effective Reach Threshold'],
basis:['Pacing Basis','Pacing Basis|Primary KPI'],
currency:['Currency','Currency|Currency Code'],
owner:['Owner','Owner|Assigned To|Campaign Owner'],
lifecycle:['Lifecycle','Lifecycle|Workflow Status'],
notes:['Notes','Notes|Comments|UD/OD Reason']
};
const DELIVERY={
date:['Report Date','Report Date|Date|Day|As Of Date|As of|Reporting Day|Data Through'],
imp:['Delivered Impressions','Delivered Impressions|TTD Impressions|DCM Impressions|Impressions|Actual Impressions|Publisher Impressions'],
spend:['Delivered Budget','Delivered Budget|TTD Delivered Budget|Budget Delivered|Spend|Cost|Actual Cost'],
clicks:['Clicks','Clicks|TTD Clicks|Delivered Clicks'],
completed:['Completed Views','Completed Views|TTD Completed Views|Video Completions|100% Views'],
starts:['Video Starts','Video Starts|Starts'],
unique:['Reach @ 1+','Reach @ 1+|Publisher Reach @ 1+|TTD Reach @ 1+|Unique Reach|Delivered Reach'],
eff:['Reach @ Effective','Reach @ Effective|Publisher Reach @ Effective|TTD Reach @ Effective|Effective Reach'],
source:['Report Source','Report Source|Source|Data Source']
};
const METRICS=['imp','spend','clicks','completed','starts'];
const SNAP_METRICS=[...METRICS,'unique','eff'];
const txt=(v,max=300)=>String(v??'').trim().slice(0,max);
const blank=v=>v===null||v===undefined||String(v).trim()==='';
const uid=()=>globalThis.crypto?.randomUUID?.()||'ID-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,12);
const today=()=>{const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')};
function validDate(v){return typeof v==='string'&&/^\d{4}-\d\d-\d\d$/.test(v)&&Number.isFinite(Date.parse(v))&&new Date(v+'T00:00:00Z').toISOString().slice(0,10)===v}
function shift(d,n){if(!validDate(d))throw Error('Invalid date');return new Date(Date.parse(d)+n*DAY).toISOString().slice(0,10)}
function date(v){if(blank(v))return '';if(v instanceof Date)return !isNaN(v)?v.toISOString().slice(0,10):'';if(typeof v==='number'&&Number.isInteger(v)&&v>0&&v<2958466){if(v===60)return '';return new Date(Date.UTC(1899,11,v<60?31:30)+v*DAY).toISOString().slice(0,10)}let s=txt(v);if(validDate(s))return s;let m=s.match(/^(\d{1,2})[\/-](\d{1,2})[\/-](\d{4})$/);if(m){let out=m[3]+'-'+m[2].padStart(2,'0')+'-'+m[1].padStart(2,'0');return validDate(out)?out:''}return ''}
function days(a,b){return Math.round((Date.parse(b)-Date.parse(a))/DAY)+1}
function num(v,{integer=false,optional=true}={}){if(blank(v)){if(optional)return null;throw Error('Required number is missing')};if(typeof v!=='number'&&typeof v!=='string')throw Error('Expected numeric value');let string=String(v).trim().replace(/^₹\s*/,'').replace(/,/g,'');if(!/^\d+(\.\d+)?$/.test(string)&&!(typeof v==='number'&&Number.isFinite(v)))throw Error('Invalid non-negative number: '+txt(v,45));let n=Number(string);if(!Number.isFinite(n)||n<0||n>Number.MAX_SAFE_INTEGER||(integer&&!Number.isInteger(n)))throw Error('Invalid '+(integer?'whole ':'')+'number: '+txt(v,45));return n}
const ratio=(a,b)=>Number.isFinite(a)&&Number.isFinite(b)&&b>0?a/b:null;
function enumVal(v,values,fallback){if(blank(v))return fallback;let match=values.find(x=>x.toLowerCase()===String(v).trim().toLowerCase());if(!match)throw Error('Choose '+values.join(' / '));return match}
function validatePlan(raw){
 let p={};for(let k in PLAN)p[k]=txt(raw[k],k==='notes'?2000:300);
 for(let k of ['id','advertiser','campaign','unit'])if(!p[k])throw Error(PLAN[k][0]+' is required');
 for(let k of ['start','end']){p[k]=date(raw[k]);if(!p[k])throw Error('Invalid '+PLAN[k][0]+'; use YYYY-MM-DD or DD/MM/YYYY')}
 if(p.end<p.start)throw Error('End date precedes start date');
 p.budget=num(raw.budget);p.impressions=num(raw.impressions,{integer:true});p.reach=num(raw.reach,{integer:true});p.effective=num(raw.effective,{integer:true});p.effectiveAt=num(raw.effectiveAt,{integer:true});if(p.effectiveAt!==null&&p.effectiveAt<1)throw Error('Effective frequency threshold must be ≥1');
 if(p.effective!==null&&p.reach!==null&&p.effective>p.reach)throw Error('Booked effective reach exceeds booked reach @ 1+');
 p.basis=enumVal(raw.basis,['Impressions','Budget'],p.impressions>0?'Impressions':'Budget');
 if(!(p.basis==='Impressions'?p.impressions>0:p.budget>0))throw Error('Primary pacing goal must be positive');
 p.currency=enumVal(raw.currency,['INR'],'INR');p.lifecycle=enumVal(raw.lifecycle,LIFE,'Draft');p.paid=enumVal(raw.paid,['Paid','Bonus'],'Paid');p.buy=enumVal(raw.buy,['PG','PMP','Open auction','Preferred','Direct','Other'],'Other');
 p.platform=p.platform||'Unspecified';p.publisher=p.publisher||'Unspecified';p.format=p.format||'Unspecified';p.market=p.market||'Unspecified';return p;
}
function validateReport(raw,mode){let r={id:txt(raw.id),date:date(raw.date),source:txt(raw.source,300)};if(!r.id)throw Error('Workspace Unit ID is required');if(!r.date)throw Error('Invalid report date');
 let metrics=mode==='daily'?METRICS:SNAP_METRICS;
 for(let k of metrics)r[k]=num(raw[k],{integer:k!=='spend'});
 if(metrics.every(k=>r[k]===null))throw Error('At least one delivery metric must be supplied (zero is allowed)');
 if(r.eff!==undefined&&r.eff!==null&&r.unique!==null&&r.eff>r.unique)throw Error('Effective reach exceeds reach @ 1+');
 return r
}
function validateIssue(raw,plans){const out={id:txt(raw.id)||uid(),unitId:txt(raw.unitId),title:txt(raw.title,200),owner:txt(raw.owner),priority:enumVal(raw.priority,PRI,'Medium'),status:enumVal(raw.status,ISSUE,'Open'),due:blank(raw.due)?'':date(raw.due),notes:txt(raw.notes,2000),created:date(raw.created)||today()};
 if(!out.title)throw Error('Issue title is required');if(out.unitId&&!plans.some(p=>p.id===out.unitId))throw Error('Unknown delivery unit');if(!blank(raw.due)&&!out.due)throw Error('Invalid due date');return out}
function empty(asof=today()){return {version:VERSION,asof,plans:[],daily:[],snapshots:[],qa:{},issues:[],audit:[],mode:'Personal workspace',updated:new Date().toISOString()}}
function audit(state,action,detail){state.audit.unshift({at:new Date().toISOString(),action:txt(action),detail:txt(detail,1000)});state.audit=state.audit.slice(0,250);state.updated=new Date().toISOString()}
function invalidateQA(st,prior,next){if(!prior||!Object.prototype.hasOwnProperty.call(st.qa,prior.id))return;const changed=Object.keys(PLAN).some(k=>!['notes','owner','lifecycle'].includes(k)&&prior[k]!==next[k]);if(changed){delete st.qa[prior.id];audit(st,'QA reset after plan change',prior.id+' · Re-review material plan changes')}}
function setPlan(st,raw){const p=validatePlan(raw),i=st.plans.findIndex(x=>x.id===p.id);if(i>=0){invalidateQA(st,st.plans[i],p);st.plans[i]=p}else{st.plans.push(p)}audit(st,i>=0?'Plan updated':'Plan created',p.id+' · '+p.campaign);return p}
function setReport(st,raw,mode){if(!['daily','snapshot'].includes(mode))throw Error('Invalid report mode');const r=validateReport(raw,mode);if(!st.plans.some(p=>p.id===r.id))throw Error('Unknown unit ID: '+r.id);const list=mode==='daily'?st.daily:st.snapshots,i=list.findIndex(x=>x.id===r.id&&x.date===r.date);if(i>=0)list[i]=r;else list.push(r);audit(st,mode==='daily'?'Daily report saved':'Snapshot saved',r.id+' · '+r.date);return r}
function removePlan(st,id){st.plans=st.plans.filter(p=>p.id!==id);st.daily=st.daily.filter(x=>x.id!==id);st.snapshots=st.snapshots.filter(x=>x.id!==id);st.issues=st.issues.filter(x=>x.unitId!==id);delete st.qa[id];audit(st,'Delivery unit deleted',id)}
function reportIndex(st){let m=new Map();for(let p of st.plans)m.set(p.id,{daily:[],snapshots:[]});for(let r of st.daily)m.get(r.id)?.daily.push(r);for(let r of st.snapshots)m.get(r.id)?.snapshots.push(r);for(let a of m.values()){a.daily.sort((x,y)=>x.date.localeCompare(y.date));a.snapshots.sort((x,y)=>x.date.localeCompare(y.date))}return m}
function actual(st,p,asof,index){
 const idx=index?.get(p.id)||{daily:st.daily.filter(r=>r.id===p.id),snapshots:st.snapshots.filter(r=>r.id===p.id)};
 const snap=idx.snapshots.filter(r=>r.date<=asof).sort((a,b)=>b.date.localeCompare(a.date))[0]||null;const daily=idx.daily.filter(r=>r.date<=asof&&(!snap||r.date>snap.date));let result={};
 for(let k of METRICS){let cells=[...(snap?[snap[k]]:[]),...daily.map(r=>r[k])];result[k]=cells.length&&cells.every(Number.isFinite)?cells.reduce((s,v)=>s+v,0):null}
 result.unique=snap?.unique??null;result.eff=snap?.eff??null;result.reachDate=snap&&(result.unique!==null||result.eff!==null)?snap.date:null;
 result.reachFreq=snap?ratio(snap.imp,snap.unique):null;
 result.last=[...(snap?[snap.date]:[]),...daily.map(x=>x.date)].sort().pop()||null;
 // A daily report can only establish complete cumulative totals with dates from start (or after the snapshot) through the analysis cut-off.
 let lastExpected=asof<p.start?null:(asof>p.end?p.end:asof),expectedDays=lastExpected?Math.max(0,days(snap?shift(snap.date,1):p.start,lastExpected)):0;
 let relevant=daily.filter(r=>r.date>=(snap?shift(snap.date,1):p.start)&&(!lastExpected||r.date<=lastExpected));result.gaps=Math.max(0,expectedDays-new Set(relevant.map(r=>r.date)).size);
 result.futureRows=idx.daily.filter(r=>r.date<p.start&&r.date<=asof).length+(snap&&snap.date<p.start?1:0);
 result.has=!!(snap||daily.length);result.cumulativeStart=snap?.date||null;return result;
}
function qaInfo(st,id){const q=Object.prototype.hasOwnProperty.call(st.qa,id)?st.qa[id]:{},count=CHECKS.filter(([k])=>q?.checks?.[k]===true).length;return {count,total:CHECKS.length,approved:!!q?.approved&&count===CHECKS.length&&!!txt(q?.reviewer),reviewer:txt(q?.reviewer),approvalDate:txt(q?.approvalDate),notes:txt(q?.notes)}}
function pacing(st,p,asof=st.asof,index){
 const a=actual(st,p,asof,index),total=days(p.start,p.end),elapsed=asof<p.start?0:Math.min(total,days(p.start,asof)),remaining=total-elapsed,expected=elapsed/total,
 goal=p.basis==='Budget'?p.budget:p.impressions,value=p.basis==='Budget'?a.spend:a.imp,del=ratio(value,goal),pi=expected>0?ratio(del,expected):null;
 let status;
 if(del!==null&&del>1.05)status='Over-delivered';else if(del!==null&&del>=1)status='Delivered';else if(elapsed===0)status='Upcoming';else if(del===null)status='No data';else if(remaining===0)status='Ended short';else if(pi<.9)status='Underpacing';else if(pi>1.1)status='Ahead';else status='On track';
 const q=qaInfo(st,p.id),forecast=elapsed>0&&value!==null?value/elapsed*total:null,need=remaining>0&&value!==null?Math.max(0,goal-value)/remaining:null,
 spendPct=ratio(a.spend,p.budget),impPct=ratio(a.imp,p.impressions),
 stale=elapsed>0&&(!a.last||days(a.last,asof>p.end?p.end:asof)-1>2),
 incomplete=elapsed>0&&(a.gaps>0||a.futureRows>0||value===null),
 atRisk=['Underpacing','Ended short','Over-delivered','No data'].includes(status)||(spendPct!==null&&spendPct>1)||stale||incomplete||(p.lifecycle==='Live'&&!q.approved);
 return {...p,a,total,elapsed,remaining,expected,goal,value,del,pi,status,q,forecast,need,spendPct,impPct,stale,incomplete,atRisk,
 cpm:ratio(a.spend,a.imp)===null?null:1000*ratio(a.spend,a.imp),ctr:ratio(a.clicks,a.imp),vtr:ratio(a.completed,a.imp),completion:ratio(a.completed,a.starts),reachPct:ratio(a.unique,p.reach),effPct:ratio(a.eff,p.effective),plannedCPM:ratio(p.budget,p.impressions)===null?null:1000*ratio(p.budget,p.impressions)};
}
function rows(st,asof=st.asof){const index=reportIndex(st);return st.plans.map(p=>pacing(st,p,asof,index))}
function sumKnown(vals){let known=vals.filter(Number.isFinite);return {sum:known.length?known.reduce((a,b)=>a+b,0):null,n:known.length,total:vals.length}}
function matchedMetric(rs,a,b,scale=1){let valid=rs.filter(r=>Number.isFinite(r.a[a])&&Number.isFinite(r.a[b]));let den=valid.reduce((s,r)=>s+r.a[b],0),num=valid.reduce((s,r)=>s+r.a[a],0);return {value:den>0?num/den*scale:null,n:valid.length,total:rs.length}}
function aggregate(rs){return {n:rs.length,bookedBudget:sumKnown(rs.map(r=>r.budget)),bookedImp:sumKnown(rs.map(r=>r.impressions)),spent:sumKnown(rs.map(r=>r.a.spend)),imp:sumKnown(rs.map(r=>r.a.imp)),clicks:sumKnown(rs.map(r=>r.a.clicks)),complete:sumKnown(rs.map(r=>r.a.completed)),cpm:matchedMetric(rs,'spend','imp',1000),ctr:matchedMetric(rs,'clicks','imp'),vtr:matchedMetric(rs,'completed','imp'),risk:rs.filter(r=>r.atRisk).length,live:rs.filter(r=>r.lifecycle==='Live').length,ready:rs.filter(r=>r.q.approved).length}}
function grouped(rs,key){const m=new Map();for(let r of rs){let value=key==='campaign'?JSON.stringify([r.advertiser,r.campaignId||r.campaign]):r[key]||'Unspecified';if(!m.has(value))m.set(value,[]);m.get(value).push(r)}return [...m].map(([k,v])=>({name:key==='campaign'?v[0].advertiser+' / '+v[0].campaign:k,...aggregate(v)})).sort((a,b)=>(b.spent.sum??-1)-(a.spent.sum??-1)||a.name.localeCompare(b.name))}
function recommendations(r){let out=[];const push=(priority,title,detail)=>out.push({priority,title,detail});
 if(r.incomplete||r.stale)push('High','Verify report coverage',r.a.gaps+' missing expected daily date(s) after last snapshot; last report '+(r.a.last||'not reported')+'. Confirm time zone, mapping, report latency and cumulative-vs-daily grain before acting.');
 if(!r.q.approved&&['Draft','Ready','Live'].includes(r.lifecycle))push(r.lifecycle==='Live'?'Critical':'High','Complete launch QA','Resolve '+(r.q.total-r.q.count)+' pending checks and record independent approval; live status is only an internal record.');
 if(r.spendPct!==null&&r.spendPct>1)push('Critical','Review budget overrun','Spend exceeds booked budget. Reconcile cost basis and verify authorized limits; do not make unapproved platform changes.');
 if(r.status==='Underpacing'||r.status==='Ended short')push('High',r.status==='Ended short'?'Document delivery shortfall':'Investigate delivery shortfall',r.buy==='PG'?'Confirm reservation dates, deal routing, publisher availability, creative eligibility and approved recovery plan.':'Inspect eligible requests, bids, win rate, targeting constraints, frequency, creative approvals and budget/pacing controls.');
 if(r.status==='Over-delivered'||r.status==='Ahead')push('Medium','Review delivery ahead of plan','Confirm booked target, budget controls, overdelivery terms and measurement definitions.');
 if(r.effPct!==null&&r.effPct<.9&&r.elapsed>0&&r.effPct<r.expected*.9)push('Medium','Review effective reach','Effective reach snapshot trails linear expectation. Check threshold, measurement coverage, audience saturation and frequency distribution; reach growth is not linear.');
 if(r.cpm!==null&&r.plannedCPM>0&&r.cpm>r.plannedCPM*1.15)push('Medium','Check effective CPM','Actual CPM exceeds planned CPM by more than 15%. Align fee and cost basis before considering authorized optimizations.');
 if(!out.length)push('Low','Monitor','No configured rule flagged this unit. Review quality and KPIs on the next reporting cycle.');return out}
function headers(v){return String(v??'').normalize('NFKC').toLowerCase().replace(/[^a-z0-9+]+/g,' ').trim().replace(/\s+/g,' ')}
function fields(mode){return mode==='plan'?{...PLAN,...DELIVERY}:mode==='daily'?{id:PLAN.id,...Object.fromEntries(Object.entries(DELIVERY).filter(([k])=>!['unique','eff'].includes(k)))}:{id:PLAN.id,...DELIVERY}}
function suggest(cols,mode){const def=fields(mode),out={};for(let [k,[_label,aliases]] of Object.entries(def)){let names=aliases.split('|').map(headers);let idx=-1;for(let name of names){idx=cols.findIndex(c=>headers(c)===name);if(idx>=0)break}out[k]=idx}
// Multiple source headers for actual delivery need human review; exact preferred order still shown.
 return out}
function importPreview(st,matrix,mapping,mode,defaultDate,allowUpdate=false){
 if(!['plan','daily','snapshot'].includes(mode))throw Error('Invalid import type');
 if(matrix.length>MAX_ROWS)throw Error('Maximum '+MAX_ROWS+' non-header rows per import');
 const definitions=fields(mode),records=[],errors=[],counts=new Map(),existing=new Map(st.plans.map(p=>[p.id,p])),prevReports=new Set((mode==='daily'?st.daily:st.snapshots).map(r=>JSON.stringify([r.id,r.date])));
 matrix.forEach((row,i)=>{if(!row.some(v=>!blank(v)))return;let raw={};for(let k in definitions){let index=mapping[k];if(Number.isInteger(index)&&index>=0)raw[k]=row[index]}let line=i+1;try{
  if(blank(raw.date))raw.date=defaultDate;
  if(mode==='plan'){let p=validatePlan(raw),prior=existing.get(p.id);let snap=null;if(SNAP_METRICS.some(k=>!blank(raw[k])))snap=validateReport(raw,'snapshot');
   let key=p.id;counts.set(key,(counts.get(key)||0)+1);
   if(prior&&(prior.advertiser!==p.advertiser||prior.campaignId&&p.campaignId&&prior.campaignId!==p.campaignId||prior.platform!==p.platform&&prior.platform!=='Unspecified'&&p.platform!=='Unspecified'))throw Error('ID collision with a different advertiser/campaign ID/platform; assign a distinct workspace ID');
   if(prior&&!allowUpdate)throw Error('Already exists; enable explicit upsert to replace');
   records.push({line,key,plan:p,snapshot:snap,update:!!prior});
  }else{let r=validateReport(raw,mode);if(!existing.has(r.id))throw Error('Unknown unit ID; import the plan first');let key=JSON.stringify([r.id,r.date]);counts.set(key,(counts.get(key)||0)+1);let update=prevReports.has(key);if(update&&!allowUpdate)throw Error('Existing unit/date; enable explicit upsert to replace');records.push({line,key,report:r,update})}
 }catch(e){errors.push({line,message:e.message})}});
 let valid=records.filter(r=>{if(counts.get(r.key)>1){errors.push({line:r.line,message:'Duplicate key within this file; consolidate to the selected grain'});return false}return true});return {valid,errors:errors.sort((a,b)=>a.line-b.line),mode,rows:matrix.length};
}
function applyImport(st,preview){const planMap=new Map(st.plans.map(r=>[r.id,r])),dailyMap=new Map(st.daily.map(r=>[JSON.stringify([r.id,r.date]),r])),snapMap=new Map(st.snapshots.map(r=>[JSON.stringify([r.id,r.date]),r]));for(let item of preview.valid){if(item.plan){invalidateQA(st,planMap.get(item.plan.id),item.plan);planMap.set(item.plan.id,item.plan);if(item.snapshot)snapMap.set(JSON.stringify([item.snapshot.id,item.snapshot.date]),item.snapshot)}else{let r=item.report,list=preview.mode==='daily'?dailyMap:snapMap;list.set(JSON.stringify([r.id,r.date]),r)}}st.plans=[...planMap.values()];st.daily=[...dailyMap.values()];st.snapshots=[...snapMap.values()];if(st.plans.length>10000||st.daily.length+st.snapshots.length>50000)throw Error('Workspace capacity exceeded; reduce the dataset before importing');audit(st,'Imported '+preview.mode,preview.valid.length+' rows; '+preview.errors.length+' rejected');}
function validateBackup(raw){if(!raw||raw.version!==VERSION||!validDate(raw.asof))throw Error('Unsupported backup version or invalid as-of date');if(!Array.isArray(raw.plans)||!Array.isArray(raw.daily)||!Array.isArray(raw.snapshots)||!Array.isArray(raw.issues)||raw.plans.length>10000||raw.daily.length+raw.snapshots.length>50000||raw.issues.length>10000)throw Error('Invalid or oversized backup');let st=empty(raw.asof);const ids=new Set();for(let p of raw.plans){let v=validatePlan(p);if(ids.has(v.id))throw Error('Duplicate plan ID');ids.add(v.id);st.plans.push(v)}for(let [list,mode] of [[raw.daily,'daily'],[raw.snapshots,'snapshot']]){let keys=new Set();for(let r of list){let v=validateReport(r,mode),k=JSON.stringify([v.id,v.date]);if(!ids.has(v.id)||keys.has(k))throw Error('Unknown or duplicate report key');keys.add(k);(mode==='daily'?st.daily:st.snapshots).push(v)}}let issueIds=new Set();for(let i of raw.issues){let v=validateIssue(i,st.plans);if(issueIds.has(v.id))throw Error('Duplicate issue ID');issueIds.add(v.id);st.issues.push(v)}for(let p of st.plans){let q=raw.qa&&Object.prototype.hasOwnProperty.call(raw.qa,p.id)?raw.qa[p.id]:null;if(!q||typeof q!=='object')continue;let checks=Object.fromEntries(CHECKS.map(([k])=>[k,q.checks?.[k]===true]));Object.defineProperty(st.qa,p.id,{value:{checks,approved:q.approved===true&&Object.values(checks).every(Boolean)&&!!txt(q.reviewer)&&!!date(q.approvalDate),reviewer:txt(q.reviewer),approvalDate:date(q.approvalDate),notes:txt(q.notes,2000)},enumerable:true,writable:true,configurable:true})};st.audit=Array.isArray(raw.audit)?raw.audit.slice(0,250).map(x=>({at:txt(x?.at),action:txt(x?.action),detail:txt(x?.detail,1000)})):[];st.mode=raw.mode==='Synthetic demo'?'Synthetic demo':'Personal workspace';return st}
function setQA(st,id,raw){if(!st.plans.some(p=>p.id===id))throw Error('Unknown unit');let checks=Object.fromEntries(CHECKS.map(([k])=>[k,raw.checks?.[k]===true])),approved=raw.approved===true,reviewer=txt(raw.reviewer);if(approved&&(!reviewer||!Object.values(checks).every(Boolean)))throw Error('Complete every QA check and enter reviewer before approval');let q={checks,approved,reviewer,approvalDate:approved?today():'',notes:txt(raw.notes,2000)};Object.defineProperty(st.qa,id,{value:q,enumerable:true,configurable:true,writable:true});audit(st,'QA updated',id+' · '+(approved?'Approved':'Pending'));return q}
function demo(asof=today()){let st=empty(asof);st.mode='Synthetic demo';let config=[
 ['DEMO-101','Aster Consumer','Nova','Nova Reach','DV360','YouTube','Online video','India','PMP',300000,2500000,12,18,.92,0,'Maya','Live'],
 ['DEMO-102','Aster Consumer','Nova','Nova Reach','DV360','YouTube Shorts','Short-form video','India','Open auction',180000,1800000,12,18,1.13,0,'Maya','Live'],
 ['DEMO-103','Aster Consumer','Nova','Nova Reach','TTD','StreamOne','OTT','West','PG',250000,2000000,12,18,.65,1,'Ravi','Live'],
 ['DEMO-104','Aster Consumer','Nova','Nova Reach','TTD','StreamOne','CTV','South','PG',360000,2400000,12,18,.38,1,'Ravi','Live'],
 ['DEMO-201','Meridian Foods','Orbit','Orbit Launch','DV360','ViewNow','OTT','North','PG',225000,1500000,15,15,1.04,0,'Asha','Live'],
 ['DEMO-202','Meridian Foods','Orbit','Orbit Launch','TTD','AudioWave','Audio','India','PMP',100000,1100000,15,15,1.22,0,'Asha','Live'],
 ['DEMO-203','Meridian Foods','Orbit','Orbit Launch','DV360','NewsGrid','Display','India','Open auction',95000,3500000,8,22,.99,0,'Maya','Live'],
 ['DEMO-301','Cedar Retail','Cedar','Seasonal Sale','DV360','ViewNow','CTV','East','PG',200000,1600000,20,0,.78,0,'Ravi','Completed'],
 ['DEMO-302','Cedar Retail','Cedar','Seasonal Sale','TTD','NewsGrid','Display','West','Open auction',120000,4500000,18,0,1.09,0,'Asha','Completed'],
 ['DEMO-303','Cedar Retail','Cedar','Seasonal Sale','DV360','YouTube','Video','India','Other',165000,1450000,-4,24,0,0,'Maya','Draft'],
 ['DEMO-304','Cedar Retail','Cedar','Seasonal Sale','TTD','StreamOne','OTT','South','PG',250000,1800000,9,21,.8,3,'Ravi','Paused'],
 ['DEMO-401','Meridian Foods','Orbit','Orbit Launch','DV360','NewsGrid','Display','India','Open auction',70000,2400000,7,23,1.03,0,'Asha','Live']
 ];
 for(let [id,advertiser,brand,campaign,platform,publisher,format,market,buy,budget,impressions,age,left,speed,missing,owner,lifecycle] of config){let start=shift(asof,-age+1),end=shift(asof,left),p=validatePlan({id,advertiser,brand,campaign,campaignId:'CMP-'+id.slice(5,6),io:'IO · '+campaign,ioId:'IO-'+id.slice(5,7),unit:publisher+' · '+format+' · '+market,platform,publisher,format,market,buy,deal:buy==='PG'?'SYN-'+id:'',adGroupId:'AG-'+id,placementId:'PL-'+id,paid:'Paid',start,end,budget,impressions,reach:Math.floor(impressions*.55),effective:Math.floor(impressions*.25),effectiveAt:3,basis:'Impressions',owner,lifecycle,currency:'INR'});st.plans.push(p);
 if(age>0){let repDay=shift(asof,-missing),actualDays=Math.max(1,days(start,repDay)),flight=days(start,end),imp=Math.round(impressions*actualDays/flight*speed),spend=Math.round(budget*actualDays/flight*(speed*.97+.035)),video=!['Display','Audio'].includes(format);let snap=validateReport({id,date:repDay,imp,spend,clicks:Math.round(imp*.0021),completed:video?Math.round(imp*.83):null,starts:video?Math.round(imp*.94):null,unique:Math.round(imp*.49),eff:Math.round(imp*.22),source:'Synthetic demo snapshot'},'snapshot');st.snapshots.push(snap);}
 let checks=Object.fromEntries(CHECKS.map(([k],i)=>[k,lifecycle!=='Draft'&&(missing!==1||i<6)]));let approved=Object.values(checks).every(Boolean);st.qa[id]={checks,approved,reviewer:approved?'Demo QA lead':'',approvalDate:approved?shift(asof,-2):'',notes:'Synthetic QA status'};
 }
 st.issues=[{id:'DEMO-ISS-1',unitId:'DEMO-104',title:'CTV delivery behind booked goal',owner:'Ravi',priority:'High',status:'Escalated',due:shift(asof,-1),notes:'Request publisher inventory confirmation and recovery plan.',created:shift(asof,-4)},{id:'DEMO-ISS-2',unitId:'DEMO-103',title:'Complete tracking validation',owner:'Ravi',priority:'Medium',status:'In progress',due:shift(asof,2),notes:'Await synthetic QA review.',created:shift(asof,-2)},{id:'DEMO-ISS-3',unitId:'DEMO-303',title:'Await creative and launch approval',owner:'Maya',priority:'High',status:'Open',due:shift(asof,3),notes:'No platform action taken.',created:shift(asof,-1)}];audit(st,'Demo loaded','12 fictional delivery units, 11 dated snapshots, 3 issues');return st}
return {VERSION,MAX_ROWS,CHECKS,LIFE,PRI,ISSUE,PLAN,DELIVERY,METRICS,SNAP_METRICS,today,shift,days,date,validDate,num,ratio,uid,empty,audit,validatePlan,validateReport,validateIssue,setPlan,setReport,removePlan,setQA,qaInfo,actual,pacing,rows,aggregate,grouped,recommendations,suggest,fields,importPreview,applyImport,validateBackup,demo,txt}
});
