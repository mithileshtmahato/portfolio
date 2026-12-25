/* StreamIQ — original OTT/CTV campaign intelligence; contract, delivery and measured audience remain separate. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.StreamIQ=api})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const VERSION=1,DAY=86400000,MAX_ROWS=20000,MAX_RAW=50000;
const SOURCES=['DSP','Publisher','DCM'],BUYS=['PG','PMP','Open auction','Preferred','Direct','Other'],LIFE=['Draft','Live','Paused','Completed','Cancelled'];
const SPEND=['Reported spend','PG contract estimate'];
const PLAN={
 id:['Workspace Unit ID','Workspace Unit ID|Unit ID|Placement ID|Line Item ID|TTD Ad Group ID|Ad Group ID|DV360 Line Item ID'],
 advertiser:['Advertiser','Advertiser|Advertiser Name|Client'],
 brand:['UNCC Brand','UNCC Brand|Brand|Brand Name'],
 globalCampaign:['Global Campaign Name','Global Campaign Name|Global Campaign'],
 campaign:['Campaign Name','Campaign Name|Campaign|Global Campaign Name'],
 campaignId:['Campaign ID','Campaign ID|Global Campaign ID'],
 io:['IO Name (Unique Campaign ID)','IO Name (Unique Campaign ID)|IO Name|Insertion Order Name'],
 ioId:['DV360 IO ID','DV360 IO ID|IO ID|Insertion Order ID'],
 adGroup:['Ad Group Name','Ad Group Name|Line Item Name|Line Item'],
 adGroupId:['TTD Ad Group ID','TTD Ad Group ID|Ad Group ID|Line Item ID'],
 symphony:['Symphony ID','Symphony ID'],
 placement:['Placement','Placement|Placement Name|Delivery Unit Name|Ad Group Name|Line Item Name'],
 placementId:['Placement ID','Placement ID|CM360 Placement ID'],
 adName:['AD Name','AD Name|Creative Name'],
 adId:['AD ID','AD ID|Creative ID'],
 publisher:['Publisher','Publisher|Publisher Name|Supply Vendor|Inventory Source'],
 platform:['Platform','Platform|Buying Platform|DSP'],
 format:['Format','Format|Ad Format|Media Type'],
 device:['Device','Device|Device Type|Environment|Screen'],
 market:['Market','Market|Geo|Region|Country'],
 buy:['Buy Type','Buy Type|Deal Type|Buying Type'],
 dealId:['Deal ID','Deal ID|Marketplace Deal ID|Deal Identifier'],
 paid:['Bonus/Paid','Bonus/Paid|Paid/Bonus|Paid or Bonus'],
 start:['Actual Start Date','Actual Start Date|Start Date|Flight Start'],
 end:['End Date','End Date|Flight End'],
 universe:['Universe Size','Universe Size|Universe|Audience Universe'],
 bookedImp:['Booked Impressions','Booked Impressions|Planned Impressions|Impression Goal|Target Impressions'],
 bookedBudget:['Booked Budget','Booked Budget|Planned Budget|Budget Goal|Booked Revenue'],
 bookedReach:['Booked Unique Reach @ 1+','Booked Unique Reach @ 1+|Booked Reach @ 1+|Booked Reach|Planned Reach'],
 bookedEff:['Booked Unique Reach @ Effective','Booked Unique Reach @ Effective|Booked Reach @ Effective|Planned Effective Reach'],
 effectiveAt:['Effective Frequency Threshold','Effective Frequency Threshold|Effective Reach Threshold|Effective At'],
 contractCPM:['CPM','CPM|Booked CPM|Contract CPM|Planned CPM'],
 plannedFreq:['Freq','Freq|Planned Frequency|Booked Frequency'],
 duration:['Creative Duration','Creative Duration|Duration|Video Duration|Duration Seconds'],
 deliverySource:['Delivery Source','Delivery Source|Impression Source'],
 perfSource:['Performance Source','Performance Source|Video Source|Click Source'],
 reachSource:['Reach Source','Reach Source|Audience Source'],
 spendMode:['Spend Mode','Spend Mode|Cost Mode'],
 currency:['Currency','Currency|Currency Code'],
 lifecycle:['Workflow Status','Workflow Status|Lifecycle'],
 owner:['Owner','Owner|Assigned To|Campaign Owner'],
 reason:['UD/OD Reason','UD/OD Reason|Under/Over Delivery Reason|Pacing Reason'],
 notes:['Comments','Comments|Notes'],
 setupDate:['Setup Date','Setup Date'],
 qc:['QC','QC|QC Status'],
 mec:['MEC/NON MEC','MEC/NON MEC|MEC Status']
};
const METRIC={
 date:['Report Date','Report Date|Date|Day|As Of Date|As of|Data Through'],
 dspImp:['TTD Impressions','TTD Impressions|DSP Impressions|DV360 Impressions|Delivered Impressions'],
 pubImp:['Publisher Impressions','Publisher Impressions|Publisher Delivered Impressions|Publisher Imp'],
 dcmImp:['DCM Impressions','DCM Impressions|CM360 Impressions|Ad Server Impressions'],
 spend:['TTD Delivered Budget','TTD Delivered Budget|Actual Spend|Delivered Spend|Delivered Revenue|Delivered Budget|Spend|Cost'],
 clicks:['TTD Clicks','TTD Clicks|Clicks|Delivered Clicks'],
 starts:['Video Starts','Video Starts|Starts'],
 q25:['25% Views','25% Views|Video 25%|First Quartile|25 Percent Views'],
 q50:['50% Views','50% Views|Video 50%|Midpoint|50 Percent Views'],
 q75:['75% Views','75% Views|Video 75%|Third Quartile|75 Percent Views'],
 completed:['TTD Completed Views','TTD Completed Views|Completed Views|100% Views|Video Completions|Complete Views'],
 pubReach:['Publisher Reach @ 1+','Publisher Reach @ 1+|Publisher Unique Reach|Publisher Reach'],
 pubEff:['Publisher Reach @ Effective','Publisher Reach @ Effective|Publisher Effective Reach'],
 dspReach:['TTD Reach @ 1+','TTD Reach @ 1+|DSP Reach @ 1+|DSP Reach'],
 dspEff:['TTD Reach @ Effective','TTD Reach @ Effective|DSP Effective Reach|DSP Reach @ Effective'],
 pubAt:['Publisher Effective Threshold','Publisher Effective Threshold|Publisher Effective Frequency'],
 dspAt:['DSP Effective Threshold','DSP Effective Threshold|TTD Effective Frequency'],
 reportedFreq:['Reported Average Frequency','Reported Average Frequency|Avg Freq|Average Frequency'],
 freqSource:['Reported Frequency Source','Reported Frequency Source|Frequency Source'],
 reportSource:['Report Source / Notes','Report Source|Report Source / Notes|Data Source']
};
const ADD=['dspImp','pubImp','dcmImp','spend','clicks','starts','q25','q50','q75','completed'];
const REACH=['pubReach','pubEff','dspReach','dspEff','pubAt','dspAt','reportedFreq'];
const SRC_KEY={DSP:'dspImp',Publisher:'pubImp',DCM:'dcmImp'};
const txt=(v,m=300)=>String(v??'').trim().slice(0,m),blank=v=>v===undefined||v===null||String(v).trim()==='',finite=Number.isFinite;
function today(){const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')}
function validDate(s){return typeof s==='string'&&/^\d{4}-\d\d-\d\d$/.test(s)&&finite(Date.parse(s))&&new Date(s+'T00:00:00Z').toISOString().slice(0,10)===s}
function date(v){if(blank(v))return '';if(v instanceof Date)return !isNaN(v)?v.toISOString().slice(0,10):'';if(typeof v==='number'&&Number.isInteger(v)&&v>0&&v<2958466&&v!==60)return new Date(Date.UTC(1899,11,v<60?31:30)+v*DAY).toISOString().slice(0,10);let s=txt(v);if(validDate(s))return s;let m=s.match(/^(\d{1,2})[\/-](\d{1,2})[\/-](\d{4})$/);if(m){let d=m[3]+'-'+m[2].padStart(2,'0')+'-'+m[1].padStart(2,'0');return validDate(d)?d:''}return ''}
const shift=(s,n)=>new Date(Date.parse(s)+n*DAY).toISOString().slice(0,10),days=(a,b)=>Math.round((Date.parse(b)-Date.parse(a))/DAY)+1;
const ratio=(a,b)=>finite(a)&&finite(b)&&b>0?a/b:null;
function num(v,whole=false){if(blank(v))return null;if(typeof v!=='number'&&typeof v!=='string')throw Error('Expected numeric value');let s=txt(v).replace(/^₹\s*/,'').replace(/,/g,'');if(typeof v!=='number'&&!/^\d+(\.\d+)?$/.test(s))throw Error('Invalid non-negative number: '+txt(v,40));let n=Number(s);if(!finite(n)||n<0||n>Number.MAX_SAFE_INTEGER||(whole&&!Number.isInteger(n)))throw Error('Invalid '+(whole?'whole ':'')+'number: '+txt(v,40));return n}
function duration(v){if(blank(v))return null;let s=txt(v),m=s.match(/^(\d+(?:\.\d+)?)\s*(?:s|sec|secs|seconds)$/i);if(m)return num(m[1]);if(/^\d+:\d\d(?::\d\d)?$/.test(s)){let a=s.split(':').map(Number);if(a.slice(1).some(x=>x>59))throw Error('Invalid video duration');return a.reduce((n,x)=>n*60+x,0)}return num(v)}
function choice(v,arr,def){if(blank(v))return def;const a=arr.find(x=>x.toLowerCase()===txt(v).toLowerCase());if(!a)throw Error('Choose '+arr.join(' / '));return a}
function buyType(v){if(blank(v))return 'PG';let t=txt(v).toLowerCase();if(['programmatic guaranteed','guaranteed','pg'].includes(t))return 'PG';if(['private auction','private marketplace','pmp'].includes(t))return 'PMP';return choice(v,BUYS,'PG')}
function plan(raw,defaults={}){let p=Object.fromEntries(Object.keys(PLAN).map(k=>[k,txt(raw[k],['reason','notes'].includes(k)?2000:300)]));
 for(let k of ['id','advertiser','campaign','placement'])if(!p[k])throw Error(PLAN[k][0]+' is required');for(let k of ['start','end']){p[k]=date(raw[k]);if(!p[k])throw Error('Invalid '+PLAN[k][0]+'; use YYYY-MM-DD or DD/MM/YYYY')}if(p.end<p.start)throw Error('Flight end precedes start');
 p.setupDate=date(raw.setupDate);if(!blank(raw.setupDate)&&!p.setupDate)throw Error('Invalid setup date');
 for(let k of ['universe','bookedImp','bookedReach','bookedEff','effectiveAt'])p[k]=num(raw[k],true);
 if(p.effectiveAt===null)p.effectiveAt=num(defaults.threshold,true);if(p.effectiveAt!==null&&p.effectiveAt<1)throw Error('Effective threshold must be ≥1');
 p.bookedBudget=num(raw.bookedBudget);p.contractCPM=num(raw.contractCPM);p.plannedFreq=num(raw.plannedFreq);p.duration=duration(raw.duration);
 p.buy=buyType(raw.buy||defaults.buy);p.paid=choice(raw.paid,['Paid','Bonus'],'Paid');p.currency=choice(raw.currency,['INR'],'INR');
 p.lifecycle=choice(raw.lifecycle,LIFE,'Live');p.deliverySource=choice(raw.deliverySource,SOURCES,defaults.deliverySource||'DSP');p.perfSource=choice(raw.perfSource,SOURCES,defaults.perfSource||'DSP');p.reachSource=choice(raw.reachSource,['Publisher','DSP'],defaults.reachSource||'Publisher');p.spendMode=choice(raw.spendMode,SPEND,defaults.spendMode||'Reported spend');
 p.derivedImp=false;p.derivedBudget=false;
 if(p.buy==='PG'&&p.paid==='Paid'&&p.contractCPM>0){if(p.bookedImp===null&&p.bookedBudget>0){p.bookedImp=Math.floor(p.bookedBudget*1000/p.contractCPM);p.derivedImp=true}if(p.bookedBudget===null&&p.bookedImp>0){p.bookedBudget=p.bookedImp*p.contractCPM/1000;p.derivedBudget=true}}
 if(!(p.bookedImp>0))throw Error('Booked impressions must be positive (or derive from PG CPM and booked budget)');
 if(p.bookedEff!==null&&p.bookedReach!==null&&p.bookedEff>p.bookedReach)throw Error('Booked effective reach exceeds booked 1+ reach');
 if(p.spendMode==='PG contract estimate'&&(p.buy!=='PG'||p.paid!=='Paid'||!(p.contractCPM>0)))throw Error('PG contract estimate requires a paid PG unit with positive contract CPM');
 for(let k of ['publisher','platform','format','device','market'])p[k]=p[k]||txt(defaults[k])||'Unspecified';
 return p}
function report(raw,mode,defaults={}){let r={id:txt(raw.id),date:date(blank(raw.date)&&mode==='snapshot'?defaults.asof:raw.date),reportSource:txt(raw.reportSource,1000),freqSource:''};if(!r.id)throw Error('Workspace Unit ID is required');if(!r.date)throw Error('Invalid or missing report date');
 for(let k of ADD)r[k]=num(raw[k],k!=='spend');for(let k of REACH)r[k]=mode==='snapshot'?num(raw[k],k!=='reportedFreq'):null;
 if(mode==='daily'&&REACH.some(k=>!blank(raw[k])))throw Error('Unique reach/frequency is not additive per day. Import a cumulative snapshot instead');
 if(mode==='snapshot'){if(r.pubEff!==null&&r.pubAt===null)r.pubAt=num(defaults.reportThreshold,true);if(r.dspEff!==null&&r.dspAt===null)r.dspAt=num(defaults.reportThreshold,true);if(r.pubAt!==null&&r.pubAt<1||r.dspAt!==null&&r.dspAt<1)throw Error('Actual effective threshold must be ≥1');r.freqSource=choice(raw.freqSource,['Publisher','DSP','DCM','Unspecified'],'Unspecified')}
 if([...ADD,...REACH.filter(k=>!['pubAt','dspAt'].includes(k))].every(k=>r[k]===null))throw Error('At least one delivery metric is required; explicit zero is valid');return r}
const key=(...x)=>JSON.stringify(x),rkey=r=>key(r.id,r.date);
function empty(asof=today()){return {version:VERSION,asof,plans:[],snapshots:[],daily:[],audit:[],mode:'Personal workspace',updated:new Date().toISOString()}}
function audit(st,a,d){st.audit.unshift({at:new Date().toISOString(),action:txt(a),detail:txt(d,1000)});st.audit=st.audit.slice(0,200);st.updated=new Date().toISOString()}
function upsert(arr,v,get){let i=arr.findIndex(x=>get(x)===get(v));if(i>=0)arr[i]=v;else arr.push(v)}
function savePlan(st,raw,defaults={}){let p=plan(raw,defaults);upsert(st.plans,p,x=>x.id);audit(st,'Plan saved',p.id);return p}
function saveReport(st,raw,mode,defaults={}){if(!['daily','snapshot'].includes(mode))throw Error('Invalid delivery mode');let r=report(raw,mode,defaults);if(!st.plans.some(p=>p.id===r.id))throw Error('Unknown unit ID; add plan first');let list=mode==='daily'?st.daily:st.snapshots;upsert(list,r,rkey);if(st.daily.length+st.snapshots.length>MAX_RAW)throw Error('Workspace report record limit exceeded');audit(st,'Saved '+mode,r.id+' · '+r.date);return r}
function index(st){let m=new Map(st.plans.map(p=>[p.id,{daily:[],snapshots:[]} ]));for(let r of st.daily)m.get(r.id)?.daily.push(r);for(let r of st.snapshots)m.get(r.id)?.snapshots.push(r);for(let e of m.values()){e.daily.sort((a,b)=>a.date.localeCompare(b.date));e.snapshots.sort((a,b)=>a.date.localeCompare(b.date))}return m}
function observation(st,p,asof,ix){const data=ix?.get(p.id)||{daily:st.daily.filter(r=>r.id===p.id),snapshots:st.snapshots.filter(r=>r.id===p.id)};let datedSnapshots=data.snapshots.filter(r=>r.date<=asof),datedDaily=data.daily.filter(r=>r.date<=asof),snap=datedSnapshots.filter(r=>r.date>=p.start).sort((a,b)=>b.date.localeCompare(a.date))[0]||null,baseStart=snap?shift(snap.date,1):p.start,end=asof<p.end?asof:p.end,expected=end>=baseStart?days(baseStart,end):0;
 let daily=datedDaily.filter(r=>(!snap||r.date>snap.date)&&r.date>=p.start&&r.date<=p.end),missing=Math.max(0,expected-new Set(daily.filter(r=>r.date>=baseStart).map(r=>r.date)).size),outside=datedSnapshots.filter(r=>r.date<p.start).length+datedDaily.filter(r=>r.date<p.start||r.date>p.end).length,metrics={};
 for(let k of ADD){let cells=[...(snap?[snap[k]]:[]),...daily.map(r=>r[k])],known=cells.filter(finite),baselineOK=!snap||finite(snap[k]),value=baselineOK&&known.length?known.reduce((a,b)=>a+b,0):null,complete=baselineOK&&known.length>0&&cells.every(finite)&&missing===0&&outside===0;metrics[k]={value,complete,known:known.length,records:cells.length}}
 let last=[...(snap?[snap.date]:[]),...daily.map(r=>r.date)].sort().pop()||null;return {snapshot:snap,daily,metrics,missing,outside,last,expected};
}
function reachStatus(value,goal){let x=ratio(value,goal);return x===null?'Unavailable':x>1.05?'Over-delivered':x>=1?'Delivered':'Below goal'}
function pacing(st,p,asof=st.asof,ix){
 let a=observation(st,p,asof,ix),m=a.metrics,actual=m[SRC_KEY[p.deliverySource]],performance=m[SRC_KEY[p.perfSource]],elapsed=asof<p.start?0:Math.min(days(p.start,p.end),days(p.start,asof)),total=days(p.start,p.end),remaining=total-elapsed,expected=elapsed/total,delivery=ratio(actual.value,p.bookedImp),pace=expected>0?ratio(delivery,expected):null,status;
 if(elapsed>0&&!actual.complete)status=finite(actual.value)?'Incomplete data':'No data';else if(delivery!==null&&delivery>1.05)status='Over-delivered';else if(delivery!==null&&delivery>=1)status='Delivered';else if(elapsed===0)status='Upcoming';else if(delivery===null)status='No data';else if(remaining===0)status='Ended short';else if(pace<.9)status='Underpacing';else if(pace>1.1)status='Ahead';else status='On track';
 let reported=m.spend.value,estimated=p.buy==='PG'&&p.paid==='Paid'&&p.contractCPM>0&&finite(actual.value)?actual.value*p.contractCPM/1000:null,spend=p.spendMode==='PG contract estimate'?estimated:reported,spendComplete=p.spendMode==='PG contract estimate'?actual.complete:m.spend.complete;
 let snap=a.snapshot,rs=p.reachSource==='Publisher'?'pub':'dsp',reach=snap?.[rs+'Reach']??null,rawEff=snap?.[rs+'Eff']??null,reportedAt=snap?.[rs+'At']??null,validEff=p.effectiveAt!==null&&reportedAt===p.effectiveAt,eff=validEff?rawEff:null,reachImp=snap?.[SRC_KEY[p.reachSource]]??null,reachDate=snap&&(reach!==null||rawEff!==null)?snap.date:null,freq=ratio(reachImp,reach),snapSpend=p.spendMode==='PG contract estimate'&&snap&&finite(snap[SRC_KEY[p.deliverySource]])?snap[SRC_KEY[p.deliverySource]]*p.contractCPM/1000:snap?.spend??null,cper=ratio(snapSpend,eff);
 let q=[m.q25,m.q50,m.q75,m.completed],rates=q.map(x=>x.complete&&performance.complete?ratio(x.value,performance.value):null),completion=m.completed.complete&&m.starts.complete?ratio(m.completed.value,m.starts.value):null,ctr=m.clicks.complete&&performance.complete?ratio(m.clicks.value,performance.value):null,cpm=spendComplete&&actual.complete?ratio(finite(spend)?spend*1000:null,actual.value):null;
 let flags=[],videoIssues=[],reachIssues=[];
 if(elapsed>0&&!actual.complete)flags.push('Incomplete selected impression coverage');if(elapsed>0&&!spendComplete&&p.bookedBudget>0)flags.push('Incomplete spend coverage');if(a.missing)flags.push(a.missing+' missing daily date(s) after baseline');if(a.outside)flags.push(a.outside+' out-of-flight daily or pre-flight snapshot record(s) excluded');if(a.snapshot&&a.snapshot.date>p.end)flags.push('Post-flight cumulative snapshot · confirm booked-unit scope');
 if(elapsed>0&&(!a.last||days(a.last,asof>p.end?p.end:asof)-1>2))flags.push('Stale or missing delivery file');
 let bookedCPM=ratio(p.bookedBudget,p.bookedImp);bookedCPM=bookedCPM===null?null:bookedCPM*1000;
 if(p.buy==='PG'&&p.paid==='Paid'&&p.contractCPM>0&&finite(p.bookedBudget)&&Math.abs(p.bookedBudget-p.bookedImp*p.contractCPM/1000)>Math.max(1,p.bookedBudget*.01))flags.push('PG booking does not match booked impressions × CPM');
 if(p.buy==='PG'&&!p.dealId)flags.push('PG deal ID not recorded');
 if(p.universe>0&&p.bookedReach!==null&&p.bookedReach>p.universe)reachIssues.push('Booked reach above declared universe');
 if(p.bookedReach!==null&&p.bookedReach>p.bookedImp)reachIssues.push('Booked reach exceeds booked impressions');
 if(p.bookedEff!==null&&p.effectiveAt>0&&p.bookedEff*p.effectiveAt>p.bookedImp)reachIssues.push('Booked effective reach × threshold exceeds booked impressions');
 if(elapsed>0&&p.bookedReach>0&&reach===null)reachIssues.push('Reach snapshot missing');
 if(rawEff!==null&&!validEff)reachIssues.push('Effective threshold missing or mismatched');
 if(reach!==null&&p.universe>0&&reach>p.universe)reachIssues.push('Measured reach above declared universe · confirm scope');
 if(rawEff!==null&&reach!==null&&rawEff>reach)reachIssues.push('Effective reach exceeds 1+ reach');
 if(reach!==null&&reachImp!==null&&reach>reachImp)reachIssues.push('Reach exceeds impressions from the same source');
 if(validEff&&eff!==null&&reachImp!==null&&p.effectiveAt*eff>reachImp)reachIssues.push('Effective reach × threshold exceeds same-source impressions');
 if(reachDate&&reachDate<asof&&remaining>0)reachIssues.push('Reach as of '+reachDate+'; not extrapolated');
 let knownQ=q.map(x=>x.complete&&finite(x.value)?x.value:null);
 for(let i=1;i<knownQ.length;i++)for(let j=0;j<i;j++)if(finite(knownQ[i])&&finite(knownQ[j])&&knownQ[i]>knownQ[j]){videoIssues.push(['25%','50%','75%','100%'][i]+' views exceed '+['25%','50%','75%','100%'][j]+' views');break}
 if(m.starts.complete&&finite(m.starts.value)&&knownQ.some(x=>finite(x)&&x>m.starts.value))videoIssues.push('Quartile events exceed video starts');
 if(performance.complete&&finite(performance.value)&&knownQ.some(x=>finite(x)&&x>performance.value))videoIssues.push('Quartile events exceed performance-source impressions · check counting definitions');
 if(ctr!==null&&ctr>1)videoIssues.push('Clicks exceed performance-source impressions · verify repeated clicks/measurement');
 if(m.starts.complete&&performance.complete&&m.starts.value>performance.value)videoIssues.push('Starts exceed performance-source impressions');
 let quartileStatus=videoIssues.length?'Check':q.every(x=>x.complete)&&performance.complete?'Pass':'Incomplete';
 if(quartileStatus==='Incomplete'&&elapsed>0)flags.push('Video quartile data incomplete');
 if(videoIssues.length)flags.push('Video event QC');if(reachIssues.length)flags.push('Reach / frequency QC');
 let spendPct=ratio(spend,p.bookedBudget),reachPct=ratio(reach,p.bookedReach),effPct=ratio(eff,p.bookedEff);if(spendPct!==null&&spendPct>1)flags.push('Budget above booked amount');
 const forecast=elapsed>0&&finite(actual.value)?actual.value/elapsed*total:null,need=remaining>0&&finite(actual.value)?Math.max(0,p.bookedImp-actual.value)/remaining:null,risk=flags.length>0||['Underpacing','Ended short','Over-delivered','No data','Incomplete data'].includes(status);
 return {...p,a,m,actual,performance,reported,estimated,spend,spendComplete,spendPct,bookedCPM,total,elapsed,remaining,expected,delivery,pace,status,forecast,need,reach,rawEff,reportedAt,validEff,eff,reachImp,reachDate,freq,reachPct,effPct,cper,reachStatus:reachStatus(reach,p.bookedReach),effStatus:reachStatus(eff,p.bookedEff),completion,vtr:rates[3],ctr,cpm,rates,quartileStatus,videoIssues,reachIssues,flags,risk};
}
function rows(st,asof=st.asof){let ix=index(st);return st.plans.map(p=>pacing(st,p,asof,ix))}
function stat(vals,completes=null){let known=vals.filter(finite);return {value:known.length?known.reduce((a,b)=>a+b,0):null,known:known.length,full:completes?completes.filter(Boolean).length:known.length,total:vals.length}}
function weighted(rs,key,numFn,denFn,scale=1,allow=()=>true){let sel=rs.filter(r=>finite(r[key])&&allow(r));return {value:sel.length?ratio(sel.reduce((a,r)=>a+numFn(r),0)*scale,sel.reduce((a,r)=>a+denFn(r),0)):null,n:sel.length,total:rs.length}}
function aggregate(rs){const imp=stat(rs.map(r=>r.actual.value),rs.map(r=>r.actual.complete)),spend=stat(rs.map(r=>r.spend),rs.map(r=>r.spendComplete)),basis=new Set(rs.filter(r=>finite(r.spend)).map(r=>r.spendMode));return {n:rs.length,bookedImp:stat(rs.map(r=>r.bookedImp)),bookedBudget:stat(rs.map(r=>r.bookedBudget)),imp,spend,reportedSpend:stat(rs.map(r=>r.reported),rs.map(r=>r.m.spend.complete)),estimateSpend:stat(rs.filter(r=>r.spendMode==='PG contract estimate').map(r=>r.estimated)),mixedSpend:basis.size>1,cpm:weighted(rs,'cpm',r=>r.spend,r=>r.actual.value,1000),ctr:weighted(rs,'ctr',r=>r.m.clicks.value,r=>r.performance.value),vtr:weighted(rs,'vtr',r=>r.m.completed.value,r=>r.performance.value,1,r=>r.quartileStatus!=='Check'),completion:weighted(rs,'completion',r=>r.m.completed.value,r=>r.m.starts.value,1,r=>r.quartileStatus!=='Check'),risk:rs.filter(r=>r.risk).length,reachKnown:rs.filter(r=>r.reach!==null).length,effKnown:rs.filter(r=>r.eff!==null).length,videoCheck:rs.filter(r=>r.quartileStatus==='Check').length}}
function grouped(rs,k){const m=new Map();for(let r of rs){let key=k==='campaign'?JSON.stringify([r.advertiser,r.campaignId||r.campaign]):r[k]||'Unspecified';if(!m.has(key))m.set(key,[]);m.get(key).push(r)}return [...m].map(([key,list])=>({name:k==='campaign'?list[0].advertiser+' / '+list[0].campaign:key,...aggregate(list)})).sort((a,b)=>(b.bookedImp.value||0)-(a.bookedImp.value||0)||a.name.localeCompare(b.name))}
function discrepancy(rs,reference='DSP',comparison='DCM',tolerance=5){if(!SOURCES.includes(reference)||!SOURCES.includes(comparison)||reference===comparison)return [];return rs.map(r=>{let a=r.m[SRC_KEY[reference]],b=r.m[SRC_KEY[comparison]],x=a.value,y=b.value,pct=null,delta=null,status;if(x===null||y===null)status='Missing source';else if(!a.complete||!b.complete)status='Incomplete coverage';else{delta=y-x;pct=ratio(delta,x);status=x===0?(y===0?'Matched zero':'Zero reference'):Math.abs(pct)*100>tolerance?'Flagged':'Within tolerance'}return {r,x,y,delta,pct,status,reference,comparison,comparable:['Matched zero','Zero reference','Flagged','Within tolerance'].includes(status)}})}
function discSummary(list){let m=list.filter(r=>r.comparable),ref=m.length?m.reduce((s,r)=>s+r.x,0):null,comp=m.length?m.reduce((s,r)=>s+r.y,0):null;return {n:list.length,matched:m.length,flagged:m.filter(r=>['Flagged','Zero reference'].includes(r.status)).length,ref,comp,pct:finite(ref)&&finite(comp)?ratio(comp-ref,ref):null}}
function recovery(r,dailyCapacity,daysLeft=r.remaining){let cap=num(dailyCapacity,true),left=num(daysLeft,true);if(cap===null||left===null)throw Error('Enter confirmed available impressions per day and remaining days');if(left>r.remaining)throw Error('Scenario days cannot exceed remaining booked flight; adjust the flight only after approval');if(!finite(r.actual.value))throw Error('Current delivery unknown; import a report first');let remaining=Math.max(0,r.bookedImp-r.actual.value),capacity=cap*left,projected=r.actual.value+Math.min(remaining,capacity),shortfall=Math.max(0,r.bookedImp-projected),cost=r.buy==='PG'&&r.paid==='Paid'&&r.contractCPM>0?Math.min(remaining,capacity)*r.contractCPM/1000:null;return {remaining,capacity,projected,shortfall,require:ratio(remaining,left),incrementalCost:cost,projectedPct:ratio(projected,r.bookedImp)}}
function modelReach(universe,impressions,threshold){let u=num(universe,true),i=num(impressions,true),k=num(threshold,true);if(!(u>0)||i===null||!(k>=1&&k<=20))throw Error('Universe must be positive; effective threshold 1–20; impressions ≥0');let lambda=i/u,prob=Math.exp(-lambda),p0=prob,sumBefore=prob,dist=[prob];for(let n=1;n<Math.max(6,k);n++){prob=lambda===0?0:prob*lambda/n;dist.push(prob);if(n<k)sumBefore+=prob}let r1=u*(-Math.expm1(-lambda)),eff=u*Math.max(0,Math.min(1,1-sumBefore)),first=dist.slice(0,5).map((v,n)=>({label:String(n),value:u*v})),tail=u*Math.max(0,1-dist.slice(0,5).reduce((a,b)=>a+b,0));return {lambda,reach:r1,effective:eff,frequency:ratio(i,r1),maxReach:Math.min(u,i),maxEff:Math.min(u,Math.floor(i/k)),dist:[...first,{label:'5+',value:tail}]}}
function recommend(r){let out=[];const add=(priority,title,detail)=>out.push({priority,title,detail});if(!r.actual.complete&&r.elapsed>0)add('High','Validate delivery baseline','Reconcile report dates, source IDs and cumulative vs daily grain before changing bookings.');if(['Underpacing','Ended short'].includes(r.status))add('High',r.status==='Ended short'?'Document shortfall':'Confirm PG recovery',r.buy==='PG'?'Confirm availability, reservation dates, deal routing, creative approval, device/geography exclusions and approved publisher recovery capacity.':'Check eligible volume, bids, inventory and creative restrictions. Do not alter budget without approval.');if(r.status==='Over-delivered'||r.spendPct>1)add('High','Review OD / budget exposure','Check terms, fixed CPM, billable delivery and bonus vs paid splits; escalate for authorized reconciliation.');if(r.reachIssues.length)add('Medium','Reach measurement QC',r.reachIssues.join(' · '));if(r.videoIssues.length)add('Medium','Video event QC',r.videoIssues.join(' · '));if(r.buy==='PG'&&r.flags.includes('PG deal ID not recorded'))add('Medium','Confirm deal mapping','Record the approved deal ID and buying platform mapping.');if(r.effPct!==null&&r.effPct<r.expected*.9&&r.remaining>0)add('Medium','Review effective reach','Compare against the linear benchmark only as a diagnostic; reach growth is non-linear. Confirm audience, threshold and frequency distribution with publisher.');if(!out.length)add('Low','Monitor','Continue daily checks against contracted objectives.');return out}
function normalize(s){return String(s??'').normalize('NFKC').toLowerCase().replace(/[^a-z0-9+]+/g,' ').trim()}
function fields(mode){return mode==='plan'?PLAN:mode==='tracker'?{...PLAN,...METRIC}:mode==='daily'?{id:PLAN.id,...Object.fromEntries(Object.entries(METRIC).filter(([k])=>![...REACH,'freqSource'].includes(k)))}:{id:PLAN.id,...METRIC}}
function suggest(headers,mode){let out={};for(let [k,[_,aliases]] of Object.entries(fields(mode))){let i=-1;for(let a of aliases.split('|')){i=headers.findIndex(h=>normalize(h)===normalize(a));if(i>=0)break}out[k]=i}return out}
function preview(st,grid,mapping,mode,defaults={},upsertAllowed=false){if(!['plan','tracker','snapshot','daily'].includes(mode))throw Error('Invalid import type');if(grid.length>MAX_ROWS)throw Error('Maximum '+MAX_ROWS+' report rows per import');let old=new Map(st.plans.map(p=>[p.id,p])),oldReports=new Set((mode==='daily'?st.daily:st.snapshots).map(rkey)),defs=fields(mode),good=[],errors=[],counts=new Map();
 grid.forEach((row,i)=>{if(!row.some(v=>!blank(v)))return;let raw={};for(let k in defs)if(Number.isInteger(mapping[k])&&mapping[k]>=0)raw[k]=row[mapping[k]];
 try{let p=null,r=null,k,update=false;
 if(mode==='plan'||mode==='tracker'){p=plan(raw,defaults);k=p.id;let prior=old.get(p.id);if(prior&&(prior.advertiser!==p.advertiser||prior.campaignId&&p.campaignId&&prior.campaignId!==p.campaignId))throw Error('Workspace ID collides with another advertiser/campaign; use a distinct stable key');update=!!prior;if(mode==='tracker'&&[...ADD,...REACH].some(k=>!blank(raw[k])))r=report(raw,'snapshot',defaults)}
 else{r=report(raw,mode,defaults);k=rkey(r);if(!old.has(r.id))throw Error('Unknown unit ID; import plan first');update=oldReports.has(k)}
 counts.set(k,(counts.get(k)||0)+1);if(update&&!upsertAllowed)throw Error('Existing key; enable replacement explicitly');good.push({line:i+1,p,r,k,update});
 }catch(e){errors.push({line:i+1,message:e.message})}});
 good=good.filter(r=>{if(counts.get(r.k)>1){errors.push({line:r.line,message:'Duplicate key in file. Consolidate independent rows before importing; never duplicate booked totals.'});return false}return true});
 return {mode,good,errors:errors.sort((a,b)=>a.line-b.line)}
}
function apply(st,p){let a=new Map(st.plans.map(r=>[r.id,r])),b=new Map(st.daily.map(r=>[rkey(r),r])),c=new Map(st.snapshots.map(r=>[rkey(r),r]));for(let x of p.good){if(x.p)a.set(x.p.id,x.p);if(x.r)(p.mode==='daily'?b:c).set(rkey(x.r),x.r)}st.plans=[...a.values()];st.daily=[...b.values()];st.snapshots=[...c.values()];if(st.plans.length>10000||st.daily.length+st.snapshots.length>MAX_RAW)throw Error('Workspace capacity exceeded');audit(st,'Import '+p.mode,p.good.length+' accepted; '+p.errors.length+' rejected')}
function restore(raw){if(!raw||raw.version!==VERSION||!validDate(raw.asof)||!Array.isArray(raw.plans)||!Array.isArray(raw.daily)||!Array.isArray(raw.snapshots)||raw.plans.length>10000||raw.daily.length+raw.snapshots.length>MAX_RAW)throw Error('Invalid backup or capacity exceeded');let st=empty(raw.asof),ids=new Set();for(let r of raw.plans){let p=plan(r);if(ids.has(p.id))throw Error('Duplicate unit ID in backup');ids.add(p.id);p.derivedImp=!!r.derivedImp;p.derivedBudget=!!r.derivedBudget;st.plans.push(p)}for(let [list,mode] of [[raw.daily,'daily'],[raw.snapshots,'snapshot']]){let keys=new Set();for(let raw of list){let r=report(raw,mode);if(!ids.has(r.id)||keys.has(rkey(r)))throw Error('Unknown or duplicate report key in backup');keys.add(rkey(r));(mode==='daily'?st.daily:st.snapshots).push(r)}}st.mode=raw.mode==='Synthetic demo'?'Synthetic demo':'Personal workspace';st.audit=Array.isArray(raw.audit)?raw.audit.slice(0,200).map(x=>({at:txt(x?.at),action:txt(x?.action),detail:txt(x?.detail,1000)})):[];st.updated=txt(raw.updated)||new Date().toISOString();return st}
function demo(asof=today()){const st=empty(asof);st.mode='Synthetic demo';
 const cfg=[
 ['S-101','Aster Home','Wave','Festive video','StreamSphere','TTD','OTT','Mobile','West',1500000,120,12,18,.74,.94,3],
 ['S-102','Aster Home','Wave','Festive video','StreamSphere','TTD','CTV','CTV','South',1200000,180,12,18,.42,.88,3],
 ['S-103','Aster Home','Wave','Festive video','ViewCloud','DV360','OTT','Mobile','North',1000000,135,12,18,1.02,1.03,3],
 ['S-201','Meridian Foods','Orbit','Reach launch','ViewCloud','DV360','CTV','CTV','India',1800000,160,16,14,1.16,1.02,4],
 ['S-202','Meridian Foods','Orbit','Reach launch','PrimeScreen','DV360','OTT','Mobile','India',1400000,110,16,14,.93,1.11,3],
 ['S-203','Meridian Foods','Orbit','Reach launch','PrimeScreen','TTD','CTV','CTV','West',900000,220,16,14,.84,.95,4],
 ['S-301','Cedar Retail','Cedar','Seasonal launch','StreamSphere','TTD','OTT','Mobile','East',1300000,130,20,0,1.10,.96,3],
 ['S-302','Cedar Retail','Cedar','Seasonal launch','ViewCloud','DV360','CTV','CTV','South',1100000,190,20,0,.78,.91,3],
 ['S-303','Cedar Retail','Cedar','Seasonal launch','PrimeScreen','DV360','OTT','Mobile','India',850000,115,-3,24,0,1,3],
 ['S-304','Cedar Retail','Cedar','Seasonal launch','StreamSphere','TTD','CTV','CTV','India',1500000,175,8,22,1.0,1.0,3]
 ];
 for(let i=0;i<cfg.length;i++){let [id,advertiser,brand,campaign,publisher,platform,format,device,market,bookedImp,cpm,age,left,speed,disc,k]=cfg[i],start=shift(asof,-age+1),end=shift(asof,left),p=plan({id,advertiser,brand,campaign,globalCampaign:campaign,campaignId:'C-'+id[2],io:'IO · '+campaign,ioId:'I-'+id.slice(2),adGroup:publisher+' '+device,adGroupId:'AG-'+id,placement:publisher+' · '+device+' · '+market,placementId:'PL-'+id,symphony:'SYN-'+id,publisher,platform,format,device,market,buy:'PG',dealId:'DEMO-DEAL-'+id,paid:'Paid',start,end,universe:bookedImp*2,bookedImp,bookedBudget:bookedImp*cpm/1000,bookedReach:Math.floor(bookedImp*.52),bookedEff:Math.floor(bookedImp/(k+1)),effectiveAt:k,contractCPM:cpm,duration:i%2?30:20,deliverySource:'DSP',perfSource:'DSP',reachSource:'Publisher',spendMode:i===5?'PG contract estimate':'Reported spend',lifecycle:age<0?'Draft':left===0?'Completed':'Live',owner:['Demo trader','Demo ops','Demo lead'][i%3],reason:i===1?'Inventory below plan · synthetic example':'',notes:'Synthetic case only'});st.plans.push(p);
 if(age>0){let cutoff=i===9?shift(asof,-3):asof,elapsed=days(start,cutoff),imp=Math.round(bookedImp*elapsed/days(start,end)*speed),pub=Math.round(imp*1.015),dcm=Math.round(imp*disc),spend=Math.round(imp*cpm/1000*100)/100;
 let r=report({id,date:cutoff,dspImp:imp,pubImp:pub,dcmImp:dcm,spend:i===5?null:spend,clicks:device==='CTV'?null:Math.round(imp*.0022),starts:Math.round(imp*.96),q25:Math.round(imp*.90),q50:i===4?Math.round(imp*.93):Math.round(imp*.86),q75:Math.round(imp*.82),completed:Math.round(imp*.79),pubReach:Math.round(pub*.48),pubEff:Math.floor(pub/(k+2)),dspReach:Math.round(imp*.44),dspEff:Math.floor(imp/(k+3)),pubAt:i===6?4:k,dspAt:k,reportSource:'Synthetic cumulative publisher / DSP / DCM comparison'},'snapshot');st.snapshots.push(r)}
 }
 // Demonstrate dated post-snapshot incremental records; a missing date still flags partial coverage.
 let p=st.plans.find(p=>p.id==='S-304');for(let d of [shift(asof,-2),shift(asof,-1)])st.daily.push(report({id:p.id,date:d,dspImp:26000,pubImp:26500,dcmImp:25000,spend:4550,starts:25000,q25:24000,q50:23000,q75:22000,completed:21000,reportSource:'Synthetic daily increment'},'daily'));
 audit(st,'Synthetic demo loaded','10 fictional OTT / CTV booking units with sample QC and pacing issues');return st}
return {VERSION,MAX_ROWS,MAX_RAW,SOURCES,BUYS,LIFE,SPEND,PLAN,METRIC,ADD,REACH,SRC_KEY,today,validDate,date,shift,days,ratio,num,plan,report,empty,audit,savePlan,saveReport,index,observation,pacing,rows,aggregate,grouped,discrepancy,discSummary,recovery,modelReach,recommend,fields,suggest,preview,apply,restore,demo,rkey,txt}
});
