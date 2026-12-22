(function(){
const $=id=>document.getElementById(id);
const STD=[['date','Date',['date','day','reportdate']],['campaign','Campaign',['campaignname','campaign','lineitem','lineitemname']],['platform','Platform (optional)',['platform','dsp','source']],['device','Device',['device','devicetype','environment']],['impressions','Impressions',['impressions','totalimpressions','servedimpressions']],['spend','Spend',['spend','mediacost','cost','totalcost']],['clicks','Clicks',['clicks','totalclicks']],['views','Video views',['videoviews','views','videostarts']],['completions','Completions',['videocompletions','completeviews','completions']]];
const REQ=['date','campaign','impressions','spend'],NUMF=['impressions','spend','clicks','views','completions'];
const PLATS=['DV360','The Trade Desk','YouTube','OTT / CTV','Display','Digital Audio','Other'];
const MET={impressions:['Impressions','n'],spend:['Spend','c'],clicks:['Clicks','n'],views:['Video views','n'],completions:['Completions','n'],cpm:['CPM','c2'],cpc:['CPC','c2'],ctr:['CTR','p2'],cpv:['CPV','c2'],vtr:['VTR','p'],vcr:['VCR','p']};
const TPL={ott:['OTT Campaign Performance Report',/ott|ctv|connected/i,['impressions','spend','cpm','completions','vcr']],yt:['YouTube Campaign Report',/youtube/i,['impressions','views','vtr','cpv','spend','ctr']],disp:['Display Campaign Report',/display|dv360|trade desk/i,['impressions','clicks','ctr','cpc','cpm','spend']],aud:['Digital Audio Campaign Report',/audio|spotify/i,['impressions','completions','vcr','cpm','spend']],all:['Consolidated Programmatic Report',null,Object.keys(MET)],pace:['Daily Campaign Pacing Report',null,['impressions','spend','cpm']]};
let F=[],DATA=null,REP=null,uid=0;
const fmt=(v,t)=>v==null||!isFinite(v)?'—':t==='n'?TL.n(v):t==='c'?TL.cur(v):t==='c2'?TL.cur(v,2):t==='p'?TL.pct(v):t==='p2'?TL.pct(v,2):v;
const norm=s=>String(s).toLowerCase().replace(/[^a-z0-9]/g,'');
function pdate(v,dmy){if(v==null||v==='')return null;if(typeof v==='number'){if(v>20000&&v<80000)return new Date(Math.round((v-25569)*864e5)).toISOString().slice(0,10);return undefined}
 const s=String(v).trim();let y,m,d,x;
 if(x=s.match(/^(\d{4})[-\/.](\d{1,2})[-\/.](\d{1,2})/)){y=+x[1];m=+x[2];d=+x[3]}
 else if(x=s.match(/^(\d{1,2})[-\/.](\d{1,2})[-\/.](\d{2,4})$/)){y=+x[3];if(y<100)y+=2000;if(dmy==='dmy'){d=+x[1];m=+x[2]}else{m=+x[1];d=+x[2]}}
 else if(x=s.match(/^(\d{1,2})[- ]([A-Za-z]{3})[a-z]*[- ,]+(\d{2,4})$/)){const mi='janfebmaraprmayjunjulaugsepoctnovdec'.indexOf(x[2].toLowerCase());if(mi<0)return undefined;m=mi/3+1;d=+x[1];y=+x[3];if(y<100)y+=2000}
 else return undefined;
 const t=new Date(Date.UTC(y,m-1,d));return t.getUTCFullYear()===y&&t.getUTCMonth()===m-1&&t.getUTCDate()===d?t.toISOString().slice(0,10):undefined}
const pnum=v=>{if(typeof v==='number')return v;const s=String(v??'').replace(/[,$₹€£%\s]/g,'');if(s==='')return null;const n=Number(s);return isNaN(n)?NaN:n};
const guessPlat=n=>/dv360|dbm/i.test(n)?'DV360':/ttd|trade/i.test(n)?'The Trade Desk':/youtube|yt_/i.test(n)?'YouTube':/ott|ctv|hotstar/i.test(n)?'OTT / CTV':/audio|spotify/i.test(n)?'Digital Audio':/display/i.test(n)?'Display':'Other';
function automap(h){const m={},used=new Set();STD.forEach(([k,,syn])=>{for(const s of syn){const i=h.findIndex((x,j)=>!used.has(j)&&norm(x)===s);if(i>=0){m[k]=i;used.add(i);break}}if(m[k]==null)m[k]=-1});return m}
function ingest(name,size,type,aoa){let hi=aoa.findIndex(r=>r.some(c=>String(c).trim()!==''));if(hi<0)hi=0;const h=(aoa[hi]||[]).map(x=>String(x).trim()),rows=aoa.slice(hi+1);
 const f={id:++uid,name,size,type,at:new Date().toLocaleString(),h,rows,map:automap(h),plat:guessPlat(name),status:'Ready',n:0,iss:[],sum:{},hdrWarn:[]};
 if(h.some(x=>x===''))f.hdrWarn.push('blank column header');if(new Set(h.map(norm)).size<h.length)f.hdrWarn.push('duplicate column headers');
 if(rows.some(r=>r.length>h.length&&r.slice(h.length).some(c=>String(c).trim()!=='')))f.hdrWarn.push('rows have more values than headers');
 if(rows.length&&rows.some(r=>r.length<h.length-1&&r.some(c=>String(c).trim()!=='')))f.hdrWarn.push('some rows are shorter than the header');F.push(f)}
function readFile(file){return new Promise(res=>{const rd=new FileReader();rd.onload=()=>{try{const wb=XLSX.read(rd.result,{type:'array'});const ws=wb.Sheets[wb.SheetNames[0]];const aoa=XLSX.utils.sheet_to_json(ws,{header:1,raw:true,defval:''});ingest(file.name,file.size,(file.name.split('.').pop()||'').toUpperCase(),aoa)}catch(e){F.push({id:++uid,name:file.name,size:file.size,type:'?',at:new Date().toLocaleString(),h:[],rows:[],map:{},plat:'Other',status:'Unreadable file',n:0,iss:[],sum:{},hdrWarn:[]})}res()};rd.onerror=()=>res();rd.readAsArrayBuffer(file)})}
/* ---- processing ---- */
function processAll(){const dmy=$('rpDF').value,pol=$('rpPol').value,neg=$('rpNeg').value;const perFile=[];let allIssues=0;
 for(const f of F){f.iss=[];f.sum={empty:0,noCamp:0,noDate:0,badDate:0,badNum:0,neg:0,noImp:0,dup:0};f.n=0;f.recs=null;
  if(f.status==='Unreadable file')continue;const miss=REQ.filter(k=>f.map[k]==null||f.map[k]<0);
  if(miss.length){f.status='Needs mapping: '+miss.join(', ');continue}
  const seen=new Set(),agg=new Map(),get=(r,k)=>f.map[k]>=0?r[f.map[k]]:'';
  f.rows.forEach((r,i)=>{const line=i+2,add=(t,d,c)=>{f.sum[c]++;f.iss.push({row:line,type:t,detail:d})};
   if(r.every(c=>String(c).trim()===''))return void f.sum.empty++;
   const camp=String(get(r,'campaign')).trim();if(!camp)return add('Missing campaign name','Row excluded','noCamp');
   const rawD=get(r,'date');if(rawD===''||rawD==null)return add('Missing date','Campaign '+camp,'noDate');const dt=pdate(rawD,dmy);if(!dt)return add('Invalid date format','"'+rawD+'" ('+camp+')','badDate');
   const v={};let bad=null;for(const k of NUMF){if(f.map[k]<0){v[k]=0;continue}const n=pnum(get(r,k));if(Number.isNaN(n)){bad=k+' = "'+get(r,k)+'"';break}v[k]=n==null?0:n;if(k==='impressions'&&n==null)f.sum.noImp++}
   if(bad)return add('Invalid number',bad,'badNum');
   if(v.spend<0&&neg==='excl')return add('Negative spend','Spend '+v.spend+' ('+camp+', '+dt+'); excluded by setting','neg');
   if(v.spend<0)f.sum.neg++;
   const plat=f.map.platform>=0&&String(get(r,'platform')).trim()?String(get(r,'platform')).trim():f.plat,dev=f.map.device>=0&&String(get(r,'device')).trim()?String(get(r,'device')).trim():'Unspecified';
   const key=[plat,camp,dt,dev].join('|'),sig=key+'|'+NUMF.map(k=>v[k]).join('|');
   if(seen.has(sig))return add('Exact duplicate row','Removed ('+camp+', '+dt+')','dup');seen.add(sig);
   const a=agg.get(key)||{platform:plat,campaign:camp,date:dt,device:dev,impressions:0,spend:0,clicks:0,views:0,completions:0};NUMF.forEach(k=>a[k]+=v[k]);agg.set(key,a);f.n++});
  f.recs=agg;f.status=f.n?'Processed':'No valid rows';allIssues+=f.iss.length}
 const out=new Map();let ovl=0,dropped=0;
 for(const f of F){if(!f.recs)continue;for(const [k,a] of f.recs){if(!out.has(k)){out.set(k,{...a,srcs:[f.name]});continue}ovl++;const o=out.get(k);if(pol==='sum'){NUMF.forEach(m=>o[m]+=a[m]);o.srcs.push(f.name)}else if(pol==='latest'){Object.assign(o,a,{srcs:[...o.srcs,f.name]});dropped++}else{dropped++;o.srcs.push(f.name)}}}
 DATA={recs:[...out.values()].sort((a,b)=>a.date.localeCompare(b.date)),ovl,dropped,pol,files:F.filter(f=>f.recs).length}}
/* ---- render files / mapping ---- */
const kb=n=>n>1e6?(n/1e6).toFixed(2)+' MB':(n/1e3).toFixed(1)+' KB';
function renderFiles(){processAll();$('rpFiles').innerHTML='<thead><tr><th>File</th><th>Size</th><th>Uploaded</th><th>Type</th><th>Platform</th><th>Status</th><th>Records</th><th></th></tr></thead><tbody>'+(F.length?F.map(f=>`<tr><td>${TL.esc(f.name)}</td><td>${kb(f.size)}</td><td>${f.at}</td><td>${f.type}</td><td><select data-p="${f.id}">${PLATS.map(p=>`<option${f.plat===p?' selected':''}>${p}</option>`).join('')}</select></td><td class="${f.status==='Processed'?'ok':'warn'}">${TL.esc(f.status)}</td><td>${TL.n(f.n)} of ${TL.n(f.rows.length)}</td><td><button class="bt d" data-x="${f.id}">Remove</button></td></tr>`).join(''):'<tr><td colspan="8">No files yet.</td></tr>')+'</tbody>';
 $('rpMap').innerHTML=F.map(f=>{const s=f.sum,badges=[['Empty rows',s.empty],['Missing campaign',s.noCamp],['Missing date',s.noDate],['Invalid date',s.badDate],['Invalid number',s.badNum],['Negative spend',s.neg],['Missing impressions',s.noImp],['Exact duplicates',s.dup]];
  return `<details open class="cbox" style="margin-bottom:.7rem"><summary><b>${TL.esc(f.name)}</b> · ${TL.esc(f.status)}</summary>${f.hdrWarn.length?`<p class="warn note2">Structure warnings: ${f.hdrWarn.join('; ')}.</p>`:''}<div class="frm" style="margin:.6rem 0">${STD.map(([k,l])=>`<label class="fld">${l}${REQ.includes(k)?' *':''}<select data-m="${f.id}|${k}"><option value="-1">— not mapped —</option>${f.h.map((h,i)=>`<option value="${i}"${f.map[k]===i?' selected':''}>${TL.esc(h||'(blank)')}</option>`).join('')}</select></label>`).join('')}</div>
  <div class="bar2">${badges.map(b=>`<span class="st ${b[1]?'sy':'sg'}">${b[0]}: ${b[1]}</span>`).join('')}</div>${f.iss.length?`<div class="tw2" style="max-height:170px;margin-top:.5rem"><table><thead><tr><th>Row</th><th>Issue</th><th>Detail</th></tr></thead><tbody>${f.iss.slice(0,40).map(i=>`<tr><td>${i.row}</td><td>${i.type}</td><td class="wrap">${TL.esc(i.detail)}</td></tr>`).join('')}</tbody></table></div><p class="note2">${f.iss.length>40?'Showing 40 of '+f.iss.length+'. ':''}<a href="#" data-iss="${f.id}">Download full issue list (CSV)</a></p>`:'<p class="note2 ok">No row-level issues.</p>'}</details>`}).join('')||'<p class="note2">Upload files to see column mapping and validation.</p>';
 renderCons()}
function totals(rs){const t={impressions:0,spend:0,clicks:0,views:0,completions:0};rs.forEach(r=>NUMF.forEach(k=>t[k]+=r[k]));return der(t)}
function der(t){t.cpm=t.impressions?t.spend/t.impressions*1e3:null;t.cpc=t.clicks?t.spend/t.clicks:null;t.ctr=t.impressions?t.clicks/t.impressions:null;t.cpv=t.views?t.spend/t.views:null;t.vtr=t.impressions?t.views/t.impressions:null;t.vcr=t.impressions?t.completions/t.impressions:null;return t}
function renderCons(){const box=$('rpCons');if(!DATA||!DATA.recs.length){box.innerHTML='<p class="note2">Nothing consolidated yet.</p>';fillSel();return}
 const t=totals(DATA.recs),qi=F.reduce((s,f)=>s+f.iss.length,0);
 box.innerHTML=`<div class="kpis">${['impressions','spend','clicks','views','completions','cpm','cpc','ctr','cpv','vtr','vcr'].map(k=>`<div class="kp"><span>${MET[k][0]}</span><b>${fmt(t[k],MET[k][1])}</b></div>`).join('')}</div><p class="note2"><b>${TL.n(DATA.recs.length)}</b> standardised records from <b>${DATA.files}</b> file(s). Overlapping records found: <b>${DATA.ovl}</b> (policy: ${$('rpPol').selectedOptions[0].text.toLowerCase()}; ${DATA.dropped} dropped). Rows listed as issues: <b>${qi}</b>.</p>`;fillSel()}
function fillSel(){const rs=DATA?DATA.recs:[],uniq=k=>[...new Set(rs.map(r=>r[k]))].sort(),keep=(id,vals,all)=>{const cur=$(id).value;$(id).innerHTML=`<option value="">${all}</option>`+vals.map(v=>`<option>${TL.esc(v)}</option>`).join('');$(id).value=vals.includes(cur)?cur:''};
 keep('rpCamp',uniq('campaign'),'All campaigns');keep('rpPlat',uniq('platform'),'All platforms');keep('rpDev',uniq('device'),'All devices');
 if(rs.length){const d=rs.map(r=>r.date);if(!$('rpFrom').value||$('rpFrom').value<d[0])$('rpFrom').value=d[0];if(!$('rpTo').value||$('rpTo').value>d[d.length-1])$('rpTo').value=d[d.length-1]}}
/* ---- report ---- */
function metBoxes(sel){$('rpMet').innerHTML=Object.keys(MET).map(k=>`<label style="font-size:.78rem"><input type="checkbox" data-k="${k}" ${sel.includes(k)?'checked':''}> ${MET[k][0]}</label>`).join(' ')}
function group(rs,key){const m={};rs.forEach(r=>{const k=r[key];m[k]=m[k]||{k,impressions:0,spend:0,clicks:0,views:0,completions:0};NUMF.forEach(n=>m[k][n]+=r[n])});return Object.values(m).map(der)}
function build(){if(!DATA||!DATA.recs.length){TL.toast('Upload or load data first');return null}
 const c=$('rpCamp').value,p=$('rpPlat').value,d=$('rpDev').value,fr=$('rpFrom').value,to=$('rpTo').value,tp=TPL[$('rpTpl').value];
 const rs=DATA.recs.filter(r=>(!c||r.campaign===c)&&(!p||r.platform===p)&&(!d||r.device===d)&&(!fr||r.date>=fr)&&(!to||r.date<=to));
 if(!rs.length){TL.toast('No records match these filters');return null}
 const mets=[...document.querySelectorAll('#rpMet input:checked')].map(i=>i.dataset.k),T=totals(rs),byC=group(rs,'campaign').sort((a,b)=>b.spend-a.spend),byP=group(rs,'platform').sort((a,b)=>b.impressions-a.impressions),byD=group(rs,'device').sort((a,b)=>b.impressions-a.impressions),byT=group(rs,'date').sort((a,b)=>a.k.localeCompare(b.k));
 const ob=[];if(byC.length>1&&T.spend)ob.push(`${byC[0].k} is the largest campaign by spend (${TL.pct(byC[0].spend/T.spend,0)} of total).`);
 const pc=byP.filter(x=>x.cpm!=null);if(pc.length>1){const lo=pc.reduce((a,b)=>b.cpm<a.cpm?b:a),hi=pc.reduce((a,b)=>b.cpm>a.cpm?b:a);ob.push(`CPM is lowest on ${lo.k} (${TL.cur(lo.cpm,2)}) and highest on ${hi.k} (${TL.cur(hi.cpm,2)}).`)}
 if(byD.length>1)ob.push(`${byD[0].k} carries the most impressions (${TL.pct(byD[0].impressions/T.impressions,0)}).`);
 const all=[];for(let t=Date.parse(byT[0].k);t<=Date.parse(byT[byT.length-1].k);t+=864e5)all.push(new Date(t).toISOString().slice(0,10));const have=new Set(byT.map(x=>x.k)),gaps=all.filter(x=>!have.has(x));if(gaps.length)ob.push(`No delivery data on ${gaps.length} day(s) in the period (${gaps.slice(0,5).join(', ')}${gaps.length>5?'…':''}).`);
 if(T.views)ob.push(`View rate (VTR) is ${TL.pct(T.vtr)} of impressions.`);if(T.completions)ob.push(`Completions are ${TL.pct(T.vcr)} of impressions.`);
 const dq=[];const qi=F.reduce((s,f)=>s+f.iss.length,0);if(qi)dq.push(`${qi} row(s) were listed as issues and excluded or removed (see the mapping step).`);if(DATA.ovl)dq.push(`${DATA.ovl} overlapping record(s) across files were handled with the policy "${$('rpPol').selectedOptions[0].text}".`+(DATA.pol==='sum'?' Totals may be double counted.':''));
 F.forEach(f=>{if(f.sum.neg&&$('rpNeg').value==='incl')dq.push(`${f.name}: ${f.sum.neg} negative-spend row(s) were included.`);if(f.sum.noImp)dq.push(`${f.name}: ${f.sum.noImp} row(s) had no impressions value (treated as 0).`);if(f.hdrWarn.length)dq.push(`${f.name}: ${f.hdrWarn.join('; ')}.`);if(f.status!=='Processed')dq.push(`${f.name}: ${f.status}.`)});
 if(!dq.length)dq.push('No data quality warnings.');
 const sum=`Between ${byT[0].k} and ${byT[byT.length-1].k}, ${byC.length} campaign(s) across ${byP.length} platform(s) delivered ${TL.n(T.impressions)} impressions for ${TL.cur(T.spend)}, a blended CPM of ${fmt(T.cpm,'c2')}.`+(T.clicks?` CTR was ${fmt(T.ctr,'p2')}.`:'')+(T.views?` VTR was ${fmt(T.vtr,'p')}.`:'');
 return{title:tp[0],gen:new Date().toISOString().slice(0,10),period:byT[0].k+' to '+byT[byT.length-1].k,filters:[c||'All campaigns',p||'All platforms',d||'All devices'].join(' · '),mets,T,byC,byP,byD,byT,ob,dq,sum,rs,tpl:$('rpTpl').value}}
function tbl(rows,cols,first){return `<table><thead><tr><th>${first}</th>${cols.map(c=>`<th>${MET[c][0]}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr><td>${TL.esc(r.k)}</td>${cols.map(c=>`<td>${fmt(r[c],MET[c][1])}</td>`).join('')}</tr>`).join('')}</tbody></table>`}
function show(R){REP=R;const pace=R.tpl==='pace';let cum=0;
 $('rpOut').innerHTML=`<div class="rep"><h1>${R.title}</h1><p><b>Period:</b> ${R.period} · <b>Filters:</b> ${TL.esc(R.filters)} · <b>Generated:</b> ${R.gen}</p><p class="syn" style="color:#7a5c00;background:#fff6dd;border-color:#e5c872">Synthetic Demo Data or your uploaded files: figures come only from the data loaded above</p>
 <h2>Executive summary</h2><p>${R.sum}</p><h2>KPI overview</h2><div class="kpis">${R.mets.map(k=>`<div class="kp"><span>${MET[k][0]}</span><b>${fmt(R.T[k],MET[k][1])}</b></div>`).join('')}</div>
 <div class="cgrid2"><div class="cbox"><h3>Daily impressions and spend</h3><div class="cv"><canvas id="rpC1"></canvas></div></div><div class="cbox"><h3>Spend by platform</h3><div class="cv"><canvas id="rpC2"></canvas></div></div></div>
 <h2>Campaign performance</h2>${tbl(R.byC,R.mets,'Campaign')}<h2>Platform comparison</h2>${tbl(R.byP,R.mets,'Platform')}<h2>Device performance</h2>${tbl(R.byD,R.mets,'Device')}
 <h2>Daily delivery</h2><div class="tw2" style="max-height:300px">${tbl(R.byT.map(x=>(cum+=x.spend,{...x,cumSpend:cum})),R.mets,'Date')}</div>${pace?`<p class="note2">Cumulative spend at period end: ${TL.cur(cum)}</p>`:''}
 <h2>Key observations</h2><ul>${R.ob.map(o=>`<li>${TL.esc(o)}</li>`).join('')||'<li>No observations for this selection.</li>'}</ul><h2>Data quality warnings</h2><ul>${R.dq.map(o=>`<li>${TL.esc(o)}</li>`).join('')}</ul></div>`;
 TL.mk('rpC1',{type:'line',data:{labels:R.byT.map(x=>x.k.slice(5)),datasets:[{label:'Impressions',data:R.byT.map(x=>x.impressions),borderColor:'#0e7490',yAxisID:'y',pointRadius:0},{label:'Spend',data:R.byT.map(x=>x.spend),borderColor:'#b45309',yAxisID:'y1',pointRadius:0}]},options:{color:'#333',scales:{y:{beginAtZero:true},y1:{position:'right',beginAtZero:true,grid:{display:false}}}}});
 TL.mk('rpC2',{type:'bar',data:{labels:R.byP.map(x=>x.k),datasets:[{label:'Spend',data:R.byP.map(x=>x.spend),backgroundColor:'#0e7490'}]}})}
const rowsOf=(a,first,cols)=>[[first,...cols.map(c=>MET[c][0])]].concat(a.map(r=>[r.k,...cols.map(c=>r[c]==null?'':+(+r[c]).toFixed(4))]));
function need(){if(!REP){const R=build();if(!R)return null;show(R)}return REP}
$('rpXls').onclick=()=>{const R=need();if(!R)return;const cols=R.mets;TL.xlsx('programmatic_report.xlsx',{Summary:[[R.title],['Period',R.period],['Filters',R.filters],['Generated',R.gen],[],['Executive summary'],[R.sum],[],['KPI','Value'],...cols.map(k=>[MET[k][0],R.T[k]==null?'':+(+R.T[k]).toFixed(4)])],Campaigns:rowsOf(R.byC,'Campaign',cols),Platforms:rowsOf(R.byP,'Platform',cols),Devices:rowsOf(R.byD,'Device',cols),Daily:rowsOf(R.byT,'Date',cols),Observations:[['Observation'],...R.ob.map(o=>[o])],'Data quality':[['Warning'],...R.dq.map(o=>[o])]})};
$('rpCsv').onclick=()=>{const R=need();if(!R)return;TL.save('consolidated_filtered_data.csv',TL.csv([['date','campaign','platform','device','impressions','spend','clicks','views','completions','source_files']].concat(R.rs.map(r=>[r.date,r.campaign,r.platform,r.device,r.impressions,r.spend,r.clicks,r.views,r.completions,r.srcs.join(' + ')]))),'text/csv')};
$('rpPdf').onclick=()=>{const R=need();if(!R)return;const c=R.mets;const T=(a,f)=>[[f,...c.map(k=>MET[k][0])]].concat(a.map(r=>[r.k,...c.map(k=>fmt(r[k],MET[k][1]))]));TL.pdf(R.title,['Period: '+R.period,'Filters: '+R.filters,'Generated: '+R.gen],[{h:'Executive summary',p:R.sum},{h:'KPI overview',t:[['KPI','Value']].concat(c.map(k=>[MET[k][0],fmt(R.T[k],MET[k][1])]))},{h:'Campaigns',t:T(R.byC,'Campaign')},{h:'Platform comparison',t:T(R.byP,'Platform')},{h:'Devices',t:T(R.byD,'Device')},{h:'Key observations',p:R.ob.map(o=>'• '+o).join('\n')||'None'},{h:'Data quality warnings',p:R.dq.map(o=>'• '+o).join('\n')}],'programmatic_report.pdf')};
$('rpGen').onclick=()=>{const R=build();if(R)show(R)};
/* ---- demo files ---- */
function demo(){let s=42;const r=()=>(s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296,days=[];for(let i=0;i<30;i++)days.push(new Date(Date.UTC(2026,10,20+i)).toISOString().slice(0,10));
 const A=[['Date','Campaign Name','Device Type','Total Impressions','Media Cost','Total Clicks']],B=[['Day','Campaign','Environment','Impressions','Cost','Video Views','Complete Views','Clicks']],Cc=[['Report Date','Line Item','Device','Served Impressions','Spend','Video Starts','Video Completions','Source']];
 const g=(camp,devs,base,cpm,ctr,out,kind)=>days.forEach((d,i)=>devs.forEach(([dv,sh])=>{const im=Math.round(base*sh*(.85+.3*r())*(1+.1*Math.sin(i*.9)));const sp=+(im*cpm/1000*(.95+.1*r())).toFixed(2);if(kind==='a')out.push([d,camp,dv,im,sp,Math.round(im*ctr*(.8+.4*r()))]);if(kind==='b')out.push([d,camp,dv,im,sp,Math.round(im*.31),Math.round(im*.21),Math.round(im*ctr)]);if(kind==='c')out.push([d,camp,dv,im,sp,Math.round(im*.97),Math.round(im*.9),'OTT / CTV'])}));
 g('NOVA Home Care | Always-on Display',[['Mobile',.5],['Desktop',.4],['Tablet',.1]],90000,3.2,.0011,A,'a');g('NOVA Beauty | Prospecting Display',[['Mobile',.55],['Desktop',.35],['Tablet',.1]],70000,6.5,.0012,A,'a');
 g('NOVA Foods | Launch Video',[['Mobile',.6],['Connected TV',.4]],110000,5.5,.0035,B,'b');g('NOVA Beauty | Spring OTT',[['Connected TV',.75],['Mobile',.25]],100000,14,.0004,Cc,'c');g('NOVA Wellness | Festive CTV',[['Connected TV',.9],['Mobile',.1]],60000,13,.0004,Cc,'c');
 A.push(A[5].slice());A.push(['', 'NOVA Beauty | Prospecting Display','Mobile',50000,300,40]);A.push(['not a date','NOVA Home Care | Always-on Display','Mobile',40000,150,30]);A.push([days[3],'NOVA Home Care | Always-on Display','Mobile',45000,-120,20]);A.push([days[4],'NOVA Home Care | Always-on Display','Desktop','n/a',200,10]);
 for(let i=0;i<3;i++){const row=B[1+i*2].slice();Cc.push([row[0],row[1],row[2],row[3],row[4],row[5],row[6],'YouTube'])}
 return[['dv360_daily_report.csv','CSV',A],['youtube_report.xlsx','XLSX',B],['ott_delivery_report.csv','CSV',Cc]]}
$('rpDemo').onclick=()=>{F=[];demo().forEach(([n,t,a])=>{ingest(n,JSON.stringify(a).length,t+' (demo)',a)});$('rpDemoB').hidden=false;REP=null;$('rpOut').innerHTML='';renderFiles();TL.toast('Synthetic demo files loaded')};
$('rpSamples').onclick=()=>{demo().forEach(([n,t,a])=>{if(t==='CSV')TL.save(n,TL.csv(a),'text/csv');else{const wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet(a),'Report');XLSX.writeFile(wb,n)}})};
$('rpClear').onclick=()=>{F=[];DATA=null;REP=null;$('rpOut').innerHTML='';$('rpDemoB').hidden=true;renderFiles()};
/* ---- events ---- */
async function take(list){for(const f of list){if(!/\.(csv|xlsx|xls)$/i.test(f.name)){TL.toast(f.name+': only CSV, XLSX and XLS are supported');continue}await readFile(f)}REP=null;renderFiles()}
const dz=$('rpDrop');dz.onclick=()=>$('rpFile').click();dz.onkeydown=e=>{if(e.key==='Enter'||e.key===' ')$('rpFile').click()};['dragenter','dragover'].forEach(v=>dz.addEventListener(v,e=>{e.preventDefault();dz.classList.add('over')}));['dragleave','drop'].forEach(v=>dz.addEventListener(v,e=>{e.preventDefault();dz.classList.remove('over')}));
dz.addEventListener('drop',e=>take([...e.dataTransfer.files]));$('rpFile').onchange=e=>{take([...e.target.files]);e.target.value=''};
['rpPol','rpDF','rpNeg'].forEach(i=>$(i).onchange=()=>{REP=null;renderFiles()});
$('rpFiles').addEventListener('click',e=>{const b=e.target.closest('[data-x]');if(b){F=F.filter(f=>f.id!=b.dataset.x);REP=null;renderFiles()}});
$('rpFiles').addEventListener('change',e=>{const s=e.target.closest('[data-p]');if(s){F.find(f=>f.id==s.dataset.p).plat=s.value;REP=null;renderFiles()}});
$('rpMap').addEventListener('change',e=>{const s=e.target.closest('[data-m]');if(!s)return;const [id,k]=s.dataset.m.split('|');F.find(f=>f.id==id).map[k]=+s.value;REP=null;renderFiles()});
$('rpMap').addEventListener('click',e=>{const a=e.target.closest('[data-iss]');if(!a)return;e.preventDefault();const f=F.find(x=>x.id==a.dataset.iss);TL.save('issues_'+f.name+'.csv',TL.csv([['row','issue','detail']].concat(f.iss.map(i=>[i.row,i.type,i.detail]))),'text/csv')});
$('rpTpl').innerHTML=Object.entries(TPL).map(([k,v])=>`<option value="${k}">${v[0]}</option>`).join('');
$('rpTpl').onchange=()=>{const t=TPL[$('rpTpl').value];metBoxes(t[2]);const pl=[...$('rpPlat').options].map(o=>o.value).filter(v=>v&&t[1]&&t[1].test(v));$('rpPlat').value=pl.length===1?pl[0]:''};
['rpCamp','rpPlat','rpDev','rpFrom','rpTo'].forEach(i=>$(i).addEventListener('change',()=>{REP=null}));$('rpMet').addEventListener('change',()=>{REP=null});
metBoxes(TPL.ott[2]);renderFiles();window.__rp={ingest,renderFiles,build,get DATA(){return DATA},pdate,get F(){return F}};
})();
