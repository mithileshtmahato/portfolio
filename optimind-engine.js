/* OptiMind — transparent, offline campaign analytics. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.OptiEngine=api})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const DAY=86400000, norm=s=>String(s??'').trim().toLowerCase().replace(/[^a-z0-9]+/g,'');
const fields={
 id:['Ad Group ID','TTD Ad Group ID','Line Item Id','DV360 LI ID','Placement ID','Campaign ID','campaign_id','id'],name:['Ad Group Name','Line Item Name','Campaign Name','campaign_name','name','AD Name'],advertiser:['Advertiser','UNCC Brand','Brand'],market:['Market','Geo','Deployment Geo'],platform:['Platform','DSP','Format'],deal:['Deal Type','Buying Model','Buy Model','Deal'],start:['Actual Start Date','Start Date','start_date'],end:['End Date','end_date'],bookedImp:['Booked Impressions','Planned Impressions','booked_impressions'],imp:['TTD Impressions','DV360 Impressions','Delivered Impressions','delivered_impressions','Actual Impressions'],budget:['Booked Budget','Planned Budget','booked_budget'],spend:['TTD Delivered Budget','DV360 Delivered Budget','Delivered Budget','Spend','Actual Spend'],bookedReach:['Booked Unique Reach @ 1+','Booked Reach','booked_reach'],reach:['Publisher Reach @ 1+','TTD Reach @ 1+','Delivered Reach','delivered_reach','Actual Reach'],bookedEff:['Booked Unique Reach @ Effective','Booked Effective Reach'],eff:['Publisher Reach @ Effective','TTD Reach @ Effective','Delivered Effective Reach'],cpm:['CPM','Booked CPM','Planned CPM'],clicks:['TTD Clicks','DV360 Clicks','Clicks'],views:['TTD Completed Views','Completed Views','Video Completions','video_completions'],videoEligible:['Video Applicable','Video Eligible'],freqTarget:['Freq','Planned Frequency','Target Frequency'],status:['Campaign Status','Status']};
const numericKeys=['bookedImp','imp','budget','spend','bookedReach','reach','bookedEff','eff','cpm','clicks','views','freqTarget'], req=['id','name','start','end','bookedImp','imp','budget','spend'];
const ratio=(a,b,m=1)=>a!=null&&b!=null&&b>0?a/b*m:null;
const text=v=>String(v??'').trim();
function num(v){if(v==null||text(v)===''||/^(na|n\/a|-)$/i.test(text(v)))return null; if(typeof v==='number')return Number.isFinite(v)&&v>=0?v:NaN;const s=text(v).replace(/^₹\s*/,'').replace(/[,\s]/g,'');if(!/^\d+(?:\.\d+)?$/.test(s))return NaN;const n=Number(s);return Number.isFinite(n)?n:NaN}
function date(v){if(v instanceof Date){return Date.UTC(v.getUTCFullYear(),v.getUTCMonth(),v.getUTCDate())}if(typeof v==='number'&&Number.isFinite(v)&&v>=61&&v<2958466)return Date.UTC(1899,11,30)+Math.floor(v)*DAY;const s=text(v);let m=s.match(/^(\d{4})-(\d{2})-(\d{2})(?:[T ].*)?$/),y,mo,d;if(m){[,y,mo,d]=m}else{m=s.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})(?: .*)?$/);if(!m)return null;[,d,mo,y]=m}const z=Date.UTC(+y,+mo-1,+d),dt=new Date(z);return dt.getUTCFullYear()===+y&&dt.getUTCMonth()===+mo-1&&dt.getUTCDate()===+d?z:null}
const iso=d=>d==null?'':new Date(d).toISOString().slice(0,10);
function mapping(headers){const ns=headers.map(norm);return Object.fromEntries(Object.entries(fields).map(([k,as])=>[k,as.map(x=>ns.indexOf(norm(x))).find(i=>i>=0)??-1]))}
function headerRow(matrix){let best={i:-1,n:0};matrix.slice(0,30).forEach((r,i)=>{const m=mapping(r);const n=req.filter(k=>m[k]>=0).length;if(n>best.n)best={i,n}});return best.n>=4?best.i:-1}
function normalize(matrix,head,map){const rows=[];for(let i=head+1;i<matrix.length;i++){const raw=matrix[i]||[];if(!raw.some(v=>text(v)))continue;const r={row:i+1};for(const k of Object.keys(fields)){const v=map[k]>=0?raw[map[k]]:null;r[k]=numericKeys.includes(k)?num(v):['start','end'].includes(k)?date(v):text(v)}rows.push(r)}return rows}
const configDefault={under:90,over:110,complete:100,overDelivered:105,cpmTolerance:10,ctrMin:null,vtrMin:null,freqMax:null,reachTolerance:90};
function evaluate(r,asOf,cfg=configDefault,dupe=false){
 const issues=[],recs=[],missing=[];const issue=(x)=>issues.push(x),recommend=x=>{if(!recs.includes(x))recs.push(x)};
 if(dupe)issue('Duplicate mapped ID — use a unique line or placement key.');
 if(!r.id||!r.name)issue('Missing ID or name.');
 if(r.start==null||r.end==null||r.start>r.end)issue('Invalid or reversed flight dates.');
 for(const k of numericKeys)if(Number.isNaN(r[k]))issue('Invalid '+k+' value.');
 for(const k of ['bookedImp','imp','budget','spend'])if(r[k]==null)issue('Missing '+k+'.');
 if(r.bookedImp!=null&&r.bookedImp<=0)issue('Booked impressions must be positive.');
 if(r.clicks!=null&&r.imp!=null&&r.clicks>r.imp)issue('Clicks exceed impressions; verify reporting scope.');
 if(r.views!=null&&r.imp!=null&&r.views>r.imp)issue('Completed views exceed impressions.');
 if(r.reach!=null&&r.imp!=null&&r.reach>r.imp)issue('Reach exceeds impressions; check source compatibility.');
 if(r.eff!=null&&r.reach!=null&&r.eff>r.reach)issue('Effective reach exceeds 1+ reach.');
 if(asOf==null)issue('Invalid reporting date.');
 if(issues.length)return {...r,status:'Data issue',issues,recs:['Resolve data issues before optimization.'],missing,score:null};
 const days=(r.end-r.start)/DAY+1,elapsed=Math.min(days,Math.max(0,(asOf-r.start)/DAY+1)),remaining=days-elapsed;
 const expected=elapsed/days*100,delivery=ratio(r.imp,r.bookedImp,100),pacing=ratio(delivery,expected,100),budgetDelivery=ratio(r.spend,r.budget,100),budgetPacing=ratio(budgetDelivery,expected,100);
 const cpm=ratio(r.spend,r.imp,1000),ctr=ratio(r.clicks,r.imp,100),video=/^(yes|true|1)$/i.test(r.videoEligible)||(!/^(no|false|0)$/i.test(r.videoEligible)&&!/^(audio|display)$/i.test(r.platform)),vtr=video?ratio(r.views,r.imp,100):null,freq=ratio(r.imp,r.reach),reachPct=ratio(r.reach,r.bookedReach,100),effPct=ratio(r.eff,r.bookedEff,100);
 const projection=elapsed>0?r.imp/elapsed*days:null,spendProjection=elapsed>0?r.spend/elapsed*days:null,required=remaining>0?Math.max(0,r.bookedImp-r.imp)/remaining:null,forecastGap=projection==null?null:Math.max(0,r.bookedImp-projection);
 const daily=elapsed>0?r.imp/elapsed:null,recovery=ratio(required,daily,100),spendRemaining=r.budget-r.spend;
 let status=delivery>cfg.overDelivered?'Over-delivered':delivery>=cfg.complete?'Delivered':asOf<r.start?'Not started':remaining===0?'Ended / underdelivered':pacing<cfg.under?'Underpacing':pacing>cfg.over?'Overpacing':'On track';
 if(asOf<r.start&&(r.imp>0||r.spend>0))return {...r,status:'Data issue',issues:['Delivery before flight start; check reporting date.'],recs:['Reconcile source dates before optimization.'],missing,score:null};
 const hold=/paused|inactive|cancel|draft/i.test(r.status);
 if(hold&&remaining>0&&asOf>=r.start&&!['Delivered','Over-delivered'].includes(status))status='Paused / inactive';
 let tests=[];const check=(label,value,pass,rec)=>{if(value==null||!Number.isFinite(value)){missing.push(label);return}tests.push({label,pass});if(!pass)recommend(rec)};
 if(elapsed>0){check('Impression pacing',pacing,delivery>=100||pacing>=cfg.under&&pacing<=cfg.over,'Review delivery constraints or pacing settings; compare against the approved flight curve.');
 if(r.budget>0)check('Budget pacing',budgetPacing,budgetDelivery<=100&&(delivery>=100||budgetPacing>=cfg.under&&budgetPacing<=cfg.over),'Review budget consumption and billing basis; reconcile planned and actual CPM.');
 if(r.cpm>0)check('CPM',cpm,cpm<=r.cpm*(1+cfg.cpmTolerance/100),'Review actual CPM versus booked CPM; compare fees, deal terms and inventory mix.');
 if(cfg.ctrMin!=null)check('CTR',ctr,ctr>=cfg.ctrMin,'Review creative relevance and clickable placements; confirm CTR is an applicable KPI.');
 if(cfg.vtrMin!=null&&video)check('VTR',vtr,vtr>=cfg.vtrMin,'Review video completion by device, placement and duration; validate trackers and format.');
 const max=cfg.freqMax??(r.freqTarget>0?r.freqTarget:null);if(max!=null)check('Frequency',freq,freq<=max,'Review frequency caps, reach overlap and audience breadth; do not change caps without approval.');
 if(r.bookedReach>0)check('1+ reach progress',reachPct,reachPct>=Math.min(100,expected)*cfg.reachTolerance/100,'Review unique reach trend; reach is not linear, so check the approved reach curve.');
 if(r.bookedEff>0)check('Effective reach progress',effPct,effPct>=Math.min(100,expected)*cfg.reachTolerance/100,'Inspect frequency distribution and effective reach definition; check the approved reach curve.');
 }
 if(status==='Underpacing')recommend('Check deal availability, creative approval, targeting, frequency caps and bid competitiveness; calculate recovery requirement.');
 if(status==='Overpacing')recommend('Check pacing controls, budget cap and planned curve before reducing delivery.');
 if(status==='Ended / underdelivered')recommend('Flight ended: reconcile final publisher delivery and review makegood or extension with stakeholders.');
 if(status==='Over-delivered')recommend('Verify final counts and commercial terms; investigate excess delivery.');
 if(status==='Delivered')recommend('Target achieved: reconcile budget and effective reach, then verify stop/closeout settings.');
 if(status==='Paused / inactive')recommend('Check pause reason and approval before restarting.');
 if(spendRemaining<0)recommend('Budget exceeded: reconcile spend and escalate before further delivery.');
 if(!recs.length)recommend(status==='Not started'?'Confirm pre-launch QA and approvals.':'Continue monitoring and confirm reporting freshness.');
 const score=tests.length?Math.round(tests.filter(t=>t.pass).length/tests.length*100):null;
 return {...r,days,elapsed,remaining,expected,delivery,pacing,budgetDelivery,budgetPacing,cpmActual:cpm,ctr,vtr,freq,reachPct,effPct,projection,spendProjection,required,forecastGap,daily,recovery,spendRemaining,status,tests,score,missing,issues,recs};
}
function analyze(rows,dateValue,cfg){const counts=new Map();for(const r of rows)if(r.id)counts.set(r.id,(counts.get(r.id)||0)+1);return rows.map(r=>evaluate(r,dateValue,cfg,counts.get(r.id)>1))}
function flexible(r){return /^(open auction|rtb|open exchange|flexible)$/i.test(r.deal)}
function scenario(a,b,amount){const errors=[];if(!a||!b||a===b||a.id===b.id)return {errors:['Select two distinct lines.']};if(!flexible(a)||!flexible(b))errors.push('Both lines must be explicitly flexible (open auction / RTB). PG, PMP and unknown are protected.');if(!a.advertiser||!a.market||a.advertiser!==b.advertiser||a.market!==b.market||a.start!==b.start||a.end!==b.end)errors.push('Both lines must share advertiser, market and flight dates.');if(a.status!=='Underpacing'||!['On track','Overpacing'].includes(b.status)||!(a.remaining>0&&b.remaining>0))errors.push('Choose an active underpacing donor and a healthy active receiver.');const surplus=a.spendProjection==null?0:Math.max(0,Math.min(a.budget-a.spendProjection,a.spendRemaining));if(!Number.isFinite(amount)||amount<=0||amount>surplus+1e-7)errors.push('Amount must be positive and no more than projected unspent donor budget.');return {errors,surplus,amount,donor:a.budget-amount,receiver:b.budget+amount,extra:ratio(amount,b.cpmActual,1000)}}
return {fields,req,configDefault,num,date,iso,mapping,headerRow,normalize,evaluate,analyze,scenario,flexible,ratio};
});
