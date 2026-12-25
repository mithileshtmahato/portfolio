/* ReportFusion — original cross-platform reporting engine; all processing local. */
(function(root,factory){let api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.ReportFusion=api})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const VERSION=1, DAY=86400000, MAX_ROWS=20000, MAX_RAW=60000;
const METRICS=['imp','spend','clicks','completed','starts','conversions'];
const REACH=['reach','effective'];
const TYPES=['DV360','TTD','CM360','GAM','Publisher','Amazon DSP','Other'];
const COST=['Media cost','Total cost incl. fees','Unknown'];
const IMP=['Served impressions','Billable impressions','Viewable impressions','Other / unknown'];
const FIELD={
 source:{
  id:['Source ID','Source ID|Source Key'],name:['Source Name','Source Name|Report Source|Name'],platform:['Source Platform','Source Platform|Platform|DSP|Vendor'],grain:['Report Grain','Report Grain|Grain|Report Type'],timezone:['Time Zone','Time Zone|Timezone|Reporting Time Zone'],impressionBasis:['Impression Definition','Impression Definition|Impression Basis'],costBasis:['Cost Basis','Cost Basis|Spend Basis'],notes:['Notes','Notes|Comments']
 },
 unit:{
  id:['Canonical Unit ID','Canonical Unit ID|Workspace Unit ID|Canonical ID|Unit ID'],advertiser:['Advertiser','Advertiser|Client|Advertiser Name'],brand:['Brand','Brand|UNCC Brand'],campaign:['Campaign Name','Campaign Name|Global Campaign Name|Campaign'],campaignId:['Campaign ID','Campaign ID|Global Campaign ID'],unit:['Delivery Unit Name','Delivery Unit Name|Line Item Name|Ad Group Name|Placement'],platform:['Buying Platform','Buying Platform|Platform|DSP'],publisher:['Publisher','Publisher|Publisher Name|Inventory Source'],format:['Format','Format|Media Type|Ad Format'],market:['Market','Market|Geo|Region'],start:['Start Date','Start Date|Actual Start Date|Flight Start'],end:['End Date','End Date|Flight End'],deliverySource:['Delivery Source ID','Delivery Source ID|Primary Source ID'],spendSource:['Spend Source ID','Spend Source ID|Cost Source ID'],reachSource:['Reach Source ID','Reach Source ID|Audience Source ID'],reachThreshold:['Effective Reach Threshold','Effective Reach Threshold|Effective Frequency Threshold'],notes:['Notes','Notes|Comments']
 },
 mapping:{
  source:['Source ID','Source ID|Source Key'],external:['External Unit ID','External Unit ID|Source Unit ID|Line Item ID|TTD Ad Group ID|Ad Group ID|Placement ID|Ad Unit ID'],unit:['Canonical Unit ID','Canonical Unit ID|Workspace Unit ID|Canonical ID']
 },
 report:{
  external:['External Unit ID','External Unit ID|Source Unit ID|Line Item ID|DV360 Line Item ID|TTD Ad Group ID|Ad Group ID|Placement ID|Ad Unit ID|PlacementID|Line Item'],
  date:['Report Date','Report Date|Date|Day|Reporting Date|Reporting Day|As Of Date'],
  start:['Period Start','Period Start|Start Date|From Date|Report Start Date'],end:['Period End','Period End|End Date|To Date|Report End Date'],
  imp:['Impressions','Impressions|Delivered Impressions|TTD Impressions|DCM Impressions|Publisher Impressions|Imps'],
  spend:['Spend (INR)','Spend (INR)|Spend|Cost|Delivered Budget|TTD Delivered Budget|Budget Delivered|Media Cost|Total Media Cost'],
  clicks:['Clicks','Clicks|TTD Clicks|Total Clicks'],completed:['Completed Views','Completed Views|TTD Completed Views|Video Completions|100% Views|Complete Views'],starts:['Video Starts','Video Starts|Starts'],conversions:['Conversions','Conversions|Total Conversions|Conversion Count'],
  reach:['Unique Reach @ 1+','Unique Reach @ 1+|Reach @ 1+|Publisher Reach @ 1+|TTD Reach @ 1+|Unique Reach|Reach'],
  effective:['Effective Reach','Effective Reach|Reach @ Effective|Publisher Reach @ Effective|TTD Reach @ Effective'],
  reachThreshold:['Effective Reach Threshold','Effective Reach Threshold|Effective Frequency Threshold'],
  currency:['Currency','Currency|Currency Code']
 }
};
const txt=(v,max=250)=>String(v??'').trim().slice(0,max),blank=v=>v===null||v===undefined||String(v).trim()==='',finite=Number.isFinite;
function today(){let d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')}
function validDate(s){return typeof s==='string'&&/^\d{4}-\d\d-\d\d$/.test(s)&&finite(Date.parse(s))&&new Date(s+'T00:00:00Z').toISOString().slice(0,10)===s}
const shift=(s,n)=>new Date(Date.parse(s)+n*DAY).toISOString().slice(0,10);
const days=(a,b)=>Math.floor((Date.parse(b)-Date.parse(a))/DAY)+1;
function parseDate(v){if(blank(v))return '';if(v instanceof Date)return !isNaN(v)?v.toISOString().slice(0,10):'';if(typeof v==='number'&&Number.isInteger(v)&&v>0&&v<2958466&&v!==60)return new Date(Date.UTC(1899,11,v<60?31:30)+v*DAY).toISOString().slice(0,10);let s=txt(v);if(validDate(s))return s;let m=s.match(/^(\d{1,2})[\/-](\d{1,2})[\/-](\d{4})$/);if(m){let d=m[3]+'-'+m[2].padStart(2,'0')+'-'+m[1].padStart(2,'0');if(validDate(d))return d}return ''}
function enumVal(v,arr,fallback){if(blank(v))return fallback;let q=arr.find(x=>x.toLowerCase()===txt(v).toLowerCase());if(!q)throw Error('Use '+arr.join(' / '));return q}
function num(v,whole=false){if(blank(v))return null;if(typeof v!=='number'&&typeof v!=='string')throw Error('Invalid number');let t=txt(v).replace(/^₹\s*/,'').replace(/,/g,'');if(typeof v!=='number'&&!/^\d+(\.\d+)?$/.test(t))throw Error('Invalid non-negative number: '+txt(v,40));let n=Number(t);if(!finite(n)||n<0||n>Number.MAX_SAFE_INTEGER||(whole&&!Number.isInteger(n)))throw Error('Invalid '+(whole?'whole ':'')+'number: '+txt(v,40));return n}
const ratio=(a,b)=>finite(a)&&finite(b)&&b>0?a/b:null;
const key=(...x)=>JSON.stringify(x);
function range(start,end){if(!validDate(start)||!validDate(end)||end<start||days(start,end)>366)throw Error('Choose a valid reporting period of 1–366 days');return {start,end}}
function source(raw){let s={id:txt(raw.id),name:txt(raw.name),platform:enumVal(raw.platform,TYPES,'Other'),grain:enumVal(raw.grain,['Daily','Period total'],'Daily'),timezone:txt(raw.timezone),impressionBasis:enumVal(raw.impressionBasis,IMP,'Other / unknown'),costBasis:enumVal(raw.costBasis,COST,'Unknown'),notes:txt(raw.notes,1000)};
 if(!s.id||!s.name||!s.timezone)throw Error('Source ID, name and declared time zone are required');if(!/^[A-Za-z0-9_.:-]+$/.test(s.id))throw Error('Source ID must contain only letters, numbers, underscores, dots, colons or hyphens');return s}
function unit(raw,sources){let u=Object.fromEntries(Object.keys(FIELD.unit).map(k=>[k,txt(raw[k],k==='notes'?1000:250)]));for(let k of ['id','advertiser','campaign','unit','deliverySource','spendSource'])if(!u[k])throw Error(FIELD.unit[k][0]+' is required');u.reachSource=u.reachSource||u.deliverySource;if(!sources.some(x=>x.id===u.deliverySource)||!sources.some(x=>x.id===u.spendSource)||!sources.some(x=>x.id===u.reachSource))throw Error('Unknown authoritative delivery, spend or reach source ID; create source profiles first');
 for(let k of ['start','end']){u[k]=parseDate(raw[k]);if(!blank(raw[k])&&!u[k])throw Error('Invalid '+k+' date')}
 if(!!u.start!==!!u.end||u.start&&u.end<u.start)throw Error('Provide both valid flight dates or leave both blank');
 u.reachThreshold=num(raw.reachThreshold,true);if(u.reachThreshold!==null&&u.reachThreshold<1)throw Error('Reach threshold must be ≥1');for(let k of ['platform','publisher','format','market'])u[k]=u[k]||'Unspecified';return u}
function mapping(raw,sources,units){let m={source:txt(raw.source),external:txt(raw.external),unit:txt(raw.unit)};if(!sources.some(s=>s.id===m.source))throw Error('Unknown Source ID');if(!units.some(u=>u.id===m.unit))throw Error('Unknown canonical unit');if(!m.external)throw Error('External unit ID is required');return m}
function report(raw,s){if(!s)throw Error('Select source profile');let r={source:s.id,external:txt(raw.external),start:'',end:''};if(!r.external)throw Error('External unit ID is required');
 if(s.grain==='Daily'){let d=parseDate(raw.date??raw.start);if(!d)throw Error('A valid daily report date is required');r.start=r.end=d}
 else{r.start=parseDate(raw.start);r.end=parseDate(raw.end);range(r.start,r.end)}
 if(!blank(raw.currency)&&txt(raw.currency).toUpperCase()!=='INR')throw Error('Only INR spend is supported; normalize currency before import');
 for(let k of METRICS)r[k]=num(raw[k],!['spend','conversions'].includes(k));
 for(let k of REACH)r[k]=num(raw[k],true);
 r.reachThreshold=num(raw.reachThreshold,true);
 if(r.reachThreshold!==null&&r.reachThreshold<1)throw Error('Effective reach threshold must be ≥1');
 if(s.grain==='Daily'&&(r.reach!==null||r.effective!==null||r.reachThreshold!==null))throw Error('Daily unique/effective reach is non-additive. Remove reach fields or import an exact period-total report');
 if(r.effective!==null&&r.reach!==null&&r.effective>r.reach)throw Error('Effective reach exceeds unique reach');
 if(r.effective!==null&&r.reachThreshold===null)throw Error('Effective reach requires its actual frequency threshold');
 if([...METRICS,...REACH].every(k=>r[k]===null))throw Error('At least one metric required; explicit zero is valid');return r}
const reportKey=r=>key(r.source,r.external,r.start,r.end),mapKey=m=>key(m.source,m.external);
function defaults(){return [
 {id:'DV360',name:'DV360 media report',platform:'DV360',grain:'Daily',timezone:'Asia/Kolkata',impressionBasis:'Served impressions',costBasis:'Media cost',notes:'Daily increment, line-item grain'},
 {id:'TTD',name:'The Trade Desk media report',platform:'TTD',grain:'Daily',timezone:'Asia/Kolkata',impressionBasis:'Served impressions',costBasis:'Media cost',notes:'Daily increment, ad-group grain'},
 {id:'CM360',name:'CM360 measurement report',platform:'CM360',grain:'Daily',timezone:'Asia/Kolkata',impressionBasis:'Served impressions',costBasis:'Unknown',notes:'Placement impression and click report'},
 {id:'PUB',name:'Publisher period delivery',platform:'Publisher',grain:'Period total',timezone:'Asia/Kolkata',impressionBasis:'Served impressions',costBasis:'Media cost',notes:'Period totals including unique reach'}].map(source)}
function empty(start=shift(today(),-6),end=today()){return {version:VERSION,start,end,sources:defaults(),units:[],mappings:[],reports:[],audit:[],mode:'Personal workspace',updated:new Date().toISOString()}}
function audit(st,action,detail){st.audit.unshift({at:new Date().toISOString(),action:txt(action),detail:txt(detail,1000)});st.audit=st.audit.slice(0,200);st.updated=new Date().toISOString()}
function upsert(list,value,getKey){let k=getKey(value),i=list.findIndex(x=>getKey(x)===k);if(i>=0)list[i]=value;else list.push(value)}
function saveSource(st,raw){let s=source(raw),old=st.sources.find(x=>x.id===s.id);if(old&&old.grain!==s.grain&&st.reports.some(r=>r.source===s.id))throw Error('Cannot change source grain while reports exist');upsert(st.sources,s,x=>x.id);audit(st,'Source saved',s.id);return s}
function saveUnit(st,raw){let u=unit(raw,st.sources);upsert(st.units,u,x=>x.id);audit(st,'Canonical unit saved',u.id);return u}
function saveMap(st,raw){let m=mapping(raw,st.sources,st.units);upsert(st.mappings,m,mapKey);audit(st,'ID mapping saved',m.source+' / '+m.external+' → '+m.unit);return m}
function saveReport(st,raw,sourceId){let r=report(raw,st.sources.find(x=>x.id===sourceId));upsert(st.reports,r,reportKey);if(st.reports.length>MAX_RAW)throw Error('Workspace report limit reached');audit(st,'Report row saved',sourceId+' / '+r.external);return r}
function index(st){let src=new Map(st.sources.map(s=>[s.id,s])),units=new Map(st.units.map(u=>[u.id,u])),map=new Map(st.mappings.map(m=>[mapKey(m),m.unit])),byUnit=new Map(),rawBy=new Map();
 for(let m of st.mappings){let k=key(m.unit,m.source);if(!byUnit.has(k))byUnit.set(k,[]);byUnit.get(k).push(m.external)}
 for(let r of st.reports){let k=key(r.source,r.external);if(!rawBy.has(k))rawBy.set(k,[]);rawBy.get(k).push(r)}
 return {src,units,map,byUnit,rawBy}}
function relevant(st,window={start:st.start,end:st.end}){return st.units.filter(u=>!u.start||u.start<=window.end&&u.end>=window.start)}
function getObservation(ix,u,sId,w){
 let s=ix.src.get(sId),ids=ix.byUnit.get(key(u.id,sId))||[],none={source:sId,profile:s,ids,rows:[],expected:0,seen:0,coverage:0,metrics:{},reach:null,effective:null,reachThreshold:null,reachFrequency:null,last:null};
 if(!s||!ids.length){for(let k of METRICS)none.metrics[k]={value:null,known:0,expected:0,complete:false};return none}
 let start=u.start&&u.start>w.start?u.start:w.start,end=u.end&&u.end<w.end?u.end:w.end,flightDays=Math.max(0,days(start,end));
 let expected=s.grain==='Daily'?flightDays*ids.length:ids.length,rows=[];
 for(let e of ids){let arr=ix.rawBy.get(key(sId,e))||[];for(let r of arr){if(s.grain==='Daily'?r.start>=start&&r.end<=end:r.start===w.start&&r.end===w.end)rows.push(r)}}
 const metrics={};for(let k of METRICS){let vals=rows.map(r=>r[k]).filter(finite);metrics[k]={value:vals.length?vals.reduce((a,b)=>a+b,0):null,known:vals.length,expected,complete:expected>0&&vals.length===expected}}
 let periodOne=s.grain==='Period total'&&ids.length===1&&rows.length===1,reach=periodOne?rows[0].reach:null,reachThreshold=periodOne?rows[0].reachThreshold:null,effective=periodOne&&u.reachThreshold!==null&&reachThreshold===u.reachThreshold?rows[0].effective:null;
 return {source:sId,profile:s,ids,rows,expected,seen:rows.length,coverage:ratio(rows.length,expected),metrics,reach,effective,reachThreshold,reachFrequency:periodOne?ratio(rows[0].imp,reach):null,last:rows.map(r=>r.end).sort().pop()||null}
}
function unifiedOne(ix,u,w){
 const d=getObservation(ix,u,u.deliverySource,w),c=u.spendSource===u.deliverySource?d:getObservation(ix,u,u.spendSource,w),aud=u.reachSource===u.deliverySource?d:u.reachSource===u.spendSource?c:getObservation(ix,u,u.reachSource,w),metrics={...d.metrics,spend:c.metrics.spend},flags=[];
 if(!d.ids.length)flags.push('Delivery ID unmapped');if(!c.ids.length)flags.push('Spend ID unmapped');
 if(!d.metrics.imp.complete)flags.push(d.metrics.imp.value===null?'No delivery impressions':'Partial delivery coverage');
 if(!c.metrics.spend.complete)flags.push(c.metrics.spend.value===null?'No spend reported':'Partial spend coverage');
 if(d.profile&&c.profile&&d.profile.timezone!==c.profile.timezone)flags.push('Delivery / spend time zone mismatch');
 if(c.profile?.costBasis==='Unknown')flags.push('Unknown cost basis');
 if(d.profile?.impressionBasis==='Other / unknown')flags.push('Unknown impression definition');
 if(aud.reachThreshold!==null&&u.reachThreshold!==aud.reachThreshold)flags.push('Effective reach threshold mismatch');const invalidVideo=d.rows.some(r=>finite(r.completed)&&finite(r.starts)&&r.completed>r.starts);if(invalidVideo)flags.push('Completions exceed starts · verify video events');
 if(aud.profile?.grain==='Period total'&&!aud.ids.length)flags.push('Reach source ID unmapped');else if(aud.profile?.grain==='Period total'&&aud.ids.length>1)flags.push('Reach source has multiple IDs; cannot deduplicate');else if(aud.profile?.grain==='Period total'&&aud.reach===null)flags.push('Exact-period reach unavailable');const clipped=!!u.start&&(u.start>w.start||u.end<w.end),mixedGrain=d.profile?.grain!==c.profile?.grain;if(clipped&&mixedGrain)flags.push('Mixed-grain flight/window mismatch');const full=(a,b)=>metrics[a].complete&&metrics[b].complete,aligned=!(clipped&&mixedGrain)&&!!d.profile&&!!c.profile&&d.profile.timezone===c.profile.timezone&&c.profile.costBasis!=='Unknown'&&d.profile.impressionBasis!=='Other / unknown';
 const cpm=aligned&&full('spend','imp')?ratio(metrics.spend.value*1000,metrics.imp.value):null,ctr=full('clicks','imp')?ratio(metrics.clicks.value,metrics.imp.value):null,vtr=full('completed','imp')?ratio(metrics.completed.value,metrics.imp.value):null,completion=!invalidVideo&&full('completed','starts')?ratio(metrics.completed.value,metrics.starts.value):null;
 return {...u,delivery:d,cost:c,audience:aud,metrics,flags,cpm,ctr,vtr,completion,reach:aud.reach,effective:aud.effective,frequency:aud.reachFrequency,costBasis:c.profile?.costBasis||'Unknown',impBasis:d.profile?.impressionBasis||'Other / unknown',deliveryZone:d.profile?.timezone||'',costZone:c.profile?.timezone||''}
}
function unified(st,w={start:st.start,end:st.end}){range(w.start,w.end);let ix=index(st);return relevant(st,w).map(u=>unifiedOne(ix,u,w))}
function stat(rs,metric){let all=rs.map(r=>r.metrics[metric]),known=all.filter(a=>finite(a.value)),full=all.filter(a=>a.complete);let basis=new Set(rs.filter(r=>finite(r.metrics[metric].value)).map(r=>metric==='spend'?r.costBasis:metric==='imp'?r.impBasis:'same'));let zones=new Set(rs.filter(r=>finite(r.metrics[metric].value)).map(r=>metric==='spend'?r.costZone:r.deliveryZone));let mixed=zones.size>1||((metric==='spend'||metric==='imp')&&(basis.size>1||basis.has('Unknown')||basis.has('Other / unknown')));return {value:known.length&&!mixed?known.reduce((s,a)=>s+a.value,0):null,known:known.length,full:full.length,total:all.length,mixed,basis:[...basis].join(', ')}}
function weighted(rs,metric,numKey,denKey,mult=1){let valid=rs.filter(r=>finite(r[metric]));let bases=new Set(valid.map(r=>metric==='cpm'?key(r.costBasis,r.impBasis,r.costZone,r.deliveryZone):key(r.impBasis,r.deliveryZone)));let mixed=bases.size>1||valid.some(r=>r.impBasis==='Other / unknown');let value=valid.length&&!mixed?ratio(valid.reduce((a,r)=>a+r.metrics[numKey].value,0)*mult,valid.reduce((a,r)=>a+r.metrics[denKey].value,0)):null;return {value,n:valid.length,total:rs.length,mixed}}
function aggregate(rs){return {n:rs.length,imp:stat(rs,'imp'),spend:stat(rs,'spend'),clicks:stat(rs,'clicks'),completed:stat(rs,'completed'),conversions:stat(rs,'conversions'),cpm:weighted(rs,'cpm','spend','imp',1000),ctr:weighted(rs,'ctr','clicks','imp'),vtr:weighted(rs,'vtr','completed','imp'),completion:weighted(rs,'completion','completed','starts'),flags:rs.filter(r=>r.flags.length>0).length}}
function groups(rs,dim){let m=new Map();for(let r of rs){let id=dim==='campaign'?key(r.advertiser,r.campaignId||r.campaign):r[dim]||'Unspecified';if(!m.has(id))m.set(id,[]);m.get(id).push(r)}return [...m].map(([k,v])=>({name:dim==='campaign'?v[0].advertiser+' / '+v[0].campaign:k,...aggregate(v)})).sort((a,b)=>(b.spend.value??-1)-(a.spend.value??-1)||a.name.localeCompare(b.name))}
function compare(st,units,ref,comp,metric='imp',threshold=5,w={start:st.start,end:st.end}){
 if(!METRICS.includes(metric))throw Error('Unsupported comparison metric');if(ref===comp||!st.sources.some(s=>s.id===ref)||!st.sources.some(s=>s.id===comp))return [];
 const ix=index(st);
 return units.map(u=>{let a=getObservation(ix,u,ref,w),b=getObservation(ix,u,comp,w),x=a.metrics[metric],y=b.metrics[metric],status,delta=null,pct=null;
 if(!a.ids.length||!b.ids.length)status='Mapping missing';
 else if(!a.seen||!b.seen)status='Report missing';
 else if(!x.complete||!y.complete)status='Partial / missing metric';
 else if(a.profile.timezone!==b.profile.timezone)status='Time zone mismatch';
 else if(a.profile.grain!==b.profile.grain&&u.start&&(u.start>w.start||u.end<w.end))status='Flight/window mismatch';
 else if(metric==='spend'&&(a.profile.costBasis!==b.profile.costBasis||a.profile.costBasis==='Unknown'))status='Cost basis mismatch';
 else if(['imp','clicks','completed','starts'].includes(metric)&&(a.profile.impressionBasis!==b.profile.impressionBasis||a.profile.impressionBasis==='Other / unknown'))status='Measurement basis mismatch';
 else if(metric==='conversions')status='Validate attribution basis';
 else{delta=y.value-x.value;pct=ratio(delta,x.value);status=x.value===0?(y.value===0?'Matched zero':'Zero reference'):Math.abs(pct)*100>threshold?'Flagged':'Within tolerance'}
 return {unit:u,a,b,x:x.value,y:y.value,delta,pct,status,metric,eligible:['Flagged','Within tolerance','Matched zero','Zero reference'].includes(status)};})
}
function compareSummary(list){let ok=list.filter(r=>r.eligible);let a=ok.length?ok.reduce((s,r)=>s+r.x,0):null,b=ok.length?ok.reduce((s,r)=>s+r.y,0):null;return {n:list.length,matched:ok.length,flagged:list.filter(r=>r.status==='Flagged'||r.status==='Zero reference').length,skipped:list.length-ok.length,a,b,pct:finite(a)&&finite(b)?ratio(b-a,a):null}}
function scopeRows(st,w={start:st.start,end:st.end}){let ix=index(st);return st.reports.filter(r=>{let s=ix.src.get(r.source);return s?.grain==='Daily'?r.start>=w.start&&r.end<=w.end:r.start===w.start&&r.end===w.end}).map(r=>({...r,canonical:ix.map.get(key(r.source,r.external))||''}))}
function quality(st,w={start:st.start,end:st.end}){let rows=scopeRows(st,w),unmapped=rows.filter(r=>!r.canonical),ix=index(st),all=unified(st,w);let invalid=rows.filter(r=>r.completed!==null&&r.starts!==null&&r.completed>r.starts||r.effective!==null&&r.reach!==null&&r.effective>r.reach);let sourceStats=st.sources.map(s=>{let arr=rows.filter(r=>r.source===s.id);return {source:s,rows:arr.length,mapped:arr.filter(r=>r.canonical).length,unknown:arr.filter(r=>!r.canonical).length,last:arr.map(r=>r.end).sort().pop()||null,allRows:st.reports.filter(r=>r.source===s.id).length}})
 return {rows,unmapped,invalid,sourceStats,issues:all.flatMap(u=>u.flags.map(f=>({unit:u.id,advertiser:u.advertiser,campaign:u.campaign,issue:f})))};
}
function timeline(st,rs,w={start:st.start,end:st.end}){let ix=index(st),arr=[],known=rs.filter(u=>ix.src.get(u.deliverySource)?.grain==='Daily'),n=days(w.start,w.end),step=Math.max(1,Math.ceil(n/20));
 for(let d=w.start;d<=w.end;d=shift(d,step)){let end=shift(d,step-1);if(end>w.end)end=w.end;let active=known.filter(u=>!u.start||u.start<=end&&u.end>=d),entries=active.map(u=>unifiedOne(ix,u,{start:d,end})),a=aggregate(entries);arr.push({start:d,end,value:a.imp.value,known:a.imp.known,full:a.imp.full,total:a.n,mixed:a.imp.mixed})}return arr}
function normalizedHeader(s){return String(s??'').normalize('NFKC').toLowerCase().replace(/[^a-z0-9+]+/g,' ').trim()}
function fields(mode,src){let def=FIELD[mode];if(mode==='report'){if(src?.grain==='Daily')return Object.fromEntries(Object.entries(def).filter(([k])=>!['start','end','reach','effective','reachThreshold'].includes(k)));return Object.fromEntries(Object.entries(def).filter(([k])=>k!=='date'))}return def}
function suggest(headers,mode,src){let def=fields(mode,src),out={};for(let [k,[label,aliases]] of Object.entries(def)){let found=-1;for(let alias of aliases.split('|')){found=headers.findIndex(h=>normalizedHeader(h)===normalizedHeader(alias));if(found>=0)break}out[k]=found}return out}
function preview(st,grid,map,mode,sourceId,update=false){
 if(grid.length>MAX_ROWS)throw Error('Maximum '+MAX_ROWS+' data rows per import');if(!FIELD[mode])throw Error('Unknown import mode');let src=st.sources.find(s=>s.id===sourceId),def=fields(mode,src),existing=mode==='source'?new Map(st.sources.map(v=>[v.id,v])):mode==='unit'?new Map(st.units.map(v=>[v.id,v])):mode==='mapping'?new Map(st.mappings.map(v=>[mapKey(v),v])):new Map(st.reports.map(v=>[reportKey(v),v])),good=[],errors=[],counts=new Map();
 grid.forEach((row,i)=>{if(!row.some(v=>!blank(v)))return;let raw={};for(let k in def)if(Number.isInteger(map[k])&&map[k]>=0)raw[k]=row[map[k]];
 try{let value=mode==='source'?source(raw):mode==='unit'?unit(raw,st.sources):mode==='mapping'?mapping(raw,st.sources,st.units):report(raw,src),k=mode==='report'?reportKey(value):mode==='mapping'?mapKey(value):value.id;counts.set(k,(counts.get(k)||0)+1);let prior=existing.get(k);
 if(prior&&!update)throw Error('Existing key; enable explicit update to replace');
 if(mode==='source'&&prior&&prior.grain!==value.grain&&st.reports.some(r=>r.source===value.id))throw Error('Source has reports; cannot change grain');
 good.push({line:i+1,value,k,update:!!prior});
 }catch(e){errors.push({line:i+1,message:e.message})}});
 good=good.filter(r=>{if(counts.get(r.k)>1){errors.push({line:r.line,message:'Duplicate key within file; aggregate disjoint segments at the selected grain first'});return false}return true});
 return {mode,sourceId,good,errors:errors.sort((a,b)=>a.line-b.line)};
}
function apply(st,p){let list=p.mode==='source'?'sources':p.mode==='unit'?'units':p.mode==='mapping'?'mappings':'reports',get=p.mode==='report'?reportKey:p.mode==='mapping'?mapKey:x=>x.id,m=new Map(st[list].map(v=>[get(v),v]));for(let r of p.good)m.set(r.k,r.value);st[list]=[...m.values()];if(st.reports.length>MAX_RAW||st.units.length>10000||st.mappings.length>30000||st.sources.length>100)throw Error('Workspace capacity exceeded');audit(st,'Import '+p.mode,p.good.length+' accepted; '+p.errors.length+' rejected')}
function restore(raw){if(!raw||raw.version!==VERSION)throw Error('Unsupported backup format');range(raw.start,raw.end);for(let k of ['sources','units','mappings','reports'])if(!Array.isArray(raw[k]))throw Error('Invalid backup structure');if(raw.sources.length>100||raw.units.length>10000||raw.mappings.length>30000||raw.reports.length>MAX_RAW)throw Error('Backup capacity exceeded');
 let st=empty(raw.start,raw.end);st.sources=[];let collect=(arr,fn,get)=>{let seen=new Set();return arr.map(x=>{let a=fn(x),k=get(a);if(seen.has(k))throw Error('Duplicate backup key');seen.add(k);return a})};st.sources=collect(raw.sources,source,s=>s.id);st.units=collect(raw.units,u=>unit(u,st.sources),u=>u.id);st.mappings=collect(raw.mappings,m=>mapping(m,st.sources,st.units),mapKey);st.reports=collect(raw.reports,r=>{let s=st.sources.find(x=>x.id===r.source);return report({...r,date:r.start},s)},reportKey);
 st.audit=Array.isArray(raw.audit)?raw.audit.slice(0,200).map(a=>({at:txt(a?.at),action:txt(a?.action),detail:txt(a?.detail,1000)})):[];st.mode=raw.mode==='Synthetic demo'?'Synthetic demo':'Personal workspace';st.updated=txt(raw.updated)||new Date().toISOString();return st}
function demo(end=today()){let start=shift(end,-6),st=empty(start,end);st.mode='Synthetic demo';
 let data=[['U-101','Stellar Consumer','Orion','Launch','DV360','YouTube','Online video','India','DV360','DV360',1.04],['U-102','Stellar Consumer','Orion','Launch','DV360','YouTube Shorts','Shorts','West','DV360','DV360',.83],['U-103','Stellar Consumer','Orion','Launch','TTD','StreamSphere','OTT','North','TTD','TTD',1.15],['U-104','Stellar Consumer','Orion','Launch','TTD','StreamSphere','CTV','South','TTD','TTD',.95],['U-201','Harbor Foods','Atlas','Awareness','DV360','NewsVista','Display','India','CM360','DV360',1.08],['U-202','Harbor Foods','Atlas','Awareness','TTD','ViewCloud','OTT','East','TTD','TTD',.97],['U-203','Harbor Foods','Atlas','Awareness','DV360','ViewCloud','CTV','South','PUB','DV360',1.02],['U-301','Clover Retail','Clover','Seasonal','DV360','NewsVista','Display','West','DV360','DV360',1.07]];
 for(let i=0;i<data.length;i++){let [id,advertiser,brand,campaign,platform,publisher,format,market,deliverySource,spendSource,delta]=data[i],video=format!=='Display',buy=platform;
 let u=unit({id,advertiser,brand,campaign,campaignId:'C-'+id.slice(2,3),unit:publisher+' · '+format+' · '+market,platform,publisher,format,market,start,end,deliverySource,spendSource,reachSource:'PUB',reachThreshold:3,notes:'Synthetic unit'},st.sources);st.units.push(u);
 let ids={buy:buy+'-'+id.slice(2),cm:'CM-'+id.slice(2),pub:'PUB-'+id.slice(2)};
 st.mappings.push({source:buy,external:ids.buy,unit:id},{source:'CM360',external:ids.cm,unit:id},{source:'PUB',external:ids.pub,unit:id});
 let total=0,cmTotal=0,sp=0;
 for(let j=0;j<7;j++){let d=shift(start,j),imp=16000+i*6400+j*1400,spend=Math.round(imp*(.085+i*.011)*100)/100,comp=video?Math.round(imp*.81):null,views=video?Math.round(imp*.92):null;total+=imp;sp+=spend;
 if(!(i===5&&j===2))st.reports.push(report({external:ids.buy,date:d,imp,spend,clicks:Math.round(imp*.0023),completed:comp,starts:views,conversions:Math.round(imp*.00004)},st.sources.find(s=>s.id===buy)));
 let cimp=Math.round(imp*delta);cmTotal+=cimp;
 if(!(i===3&&j===4))st.reports.push(report({external:ids.cm,date:d,imp:cimp,clicks:Math.round(cimp*.0021),completed:video?Math.round(cimp*.79):null,starts:video?Math.round(cimp*.91):null},st.sources.find(s=>s.id==='CM360')));
 }
 if(i!==7)st.reports.push(report({external:ids.pub,start,end,imp:Math.round(total*1.015),spend:Math.round(sp*100)/100,clicks:Math.round(total*.0024),completed:video?Math.round(total*.83):null,starts:video?Math.round(total*.94):null,reach:Math.round(total*.48),effective:Math.round(total*.19),reachThreshold:3},st.sources.find(s=>s.id==='PUB')))
 }
 st.reports.push(report({external:'UNMAPPED-CM-99',date:end,imp:12500,clicks:30},st.sources.find(s=>s.id==='CM360')));
 audit(st,'Demo loaded','8 fictional delivery units, 4 source profiles, source discrepancies and an unmapped ID');return st}
return {VERSION,MAX_ROWS,MAX_RAW,METRICS,REACH,TYPES,COST,IMP,FIELD,today,shift,days,parseDate,validDate,range,ratio,source,unit,mapping,report,defaults,empty,audit,saveSource,saveUnit,saveMap,saveReport,index,relevant,getObservation,unified,aggregate,groups,compare,compareSummary,quality,scopeRows,timeline,fields,suggest,preview,apply,restore,demo,reportKey,mapKey,txt}
});
