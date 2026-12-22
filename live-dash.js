(function(){
const $=id=>document.getElementById(id);
const D={
ott:{imp:3520000,rate:5200,win:[52,58],ctr:[.03,.06],vtr:[86,92],vl:'VTR',li:46,pace:94,el:61,base:118000,rows:[['Cat-A · CTV · Metro cluster 1',97,'Hold, monitor daily'],['Cat-A · Mobile · Metro cluster 2',92,'Lift bid 5% in peak hours'],['Cat-B · CTV · Regional 1',81,'Widen geo, raise bid 8%'],['Cat-C · Mobile · Regional 3',103,'Trim daily cap to avoid overspend'],['Cat-D · Direct · Pan-India',99,'Hold, share in tracker']]},
yt:{imp:2870000,rate:4300,win:[44,50],ctr:[.3,.45],vtr:[24,31],vl:'View rate',li:61,pace:89,el:61,base:94000,rows:[['Cat-A · Non-skip · Metro',96,'Hold, monitor daily'],['Cat-B · Bumper + Shorts · Top 6 cities',88,'Check frequency cap, add inventory'],['Cat-C · Non-skip · State',79,'Review targeting overlap']]},
aud:{imp:1310000,rate:2100,win:[48,55],ctr:[.1,.18],vtr:[91,96],vl:'Completion',li:12,pace:97,el:61,base:41000,rows:[['Cat-B · Audio PG · 18–44',95,'Hold, monitor daily'],['Cat-C · Audio PMP · Retail audience',101,'Hold, near cap']]}
};
let cur='ott',live=true,t=null;
const st={};Object.keys(D).forEach(k=>{st[k]={imp:D[k].imp,pace:D[k].pace,rows:D[k].rows.map(r=>r[1]),series:null}});
const rnd=(a,b)=>a+Math.random()*(b-a);
const fmt=n=>n>=1e6?(n/1e6).toFixed(2)+'M':n>=1e3?(n/1e3).toFixed(1)+'K':String(Math.round(n));
function series(k){const d=D[k],s=[];for(let i=1;i<=19;i++){const ramp=Math.min(1,i/3),wave=1+Math.sin(i/2.3)*.08,j=rnd(-.05,.05);s.push(d.base*ramp*wave*(.95+j+(d.pace-90)/200))}return s}
function health(p){return p>=105?['status-warn','Ahead']:p>=95?['status-good','On track']:p>=85?['status-warn','Watch']:['status-alert','Under-pacing']}
function color(p){return p>=105||p<95&&p>=85?'var(--status-warn)':p>=95?'var(--status-good)':'var(--status-alert)'}
function drawChart(k){const d=D[k],s=st[k].series,W=640,H=230,L=44,B=24,T=10,R=10,max=d.base*1.35,N=31;
const x=i=>L+(i-1)/(N-1)*(W-L-R),y=v=>T+(1-v/max)*(H-T-B);
let g='';for(let i=0;i<=4;i++){const v=max*i/4,yy=y(v);g+='<line x1="'+L+'" x2="'+(W-R)+'" y1="'+yy+'" y2="'+yy+'" stroke="rgba(255,255,255,.07)"/><text x="'+(L-6)+'" y="'+(yy+3)+'" text-anchor="end">'+fmt(v)+'</text>'}
[1,8,15,22,31].forEach(i=>g+='<text x="'+x(i)+'" y="'+(H-6)+'" text-anchor="middle">Day '+i+'</text>');
const pts=s.map((v,i)=>x(i+1)+','+y(v)).join(' ');
const area='M'+x(1)+','+y(0)+' L'+pts.replace(/ /g,' L')+' L'+x(s.length)+','+y(0)+'Z';
const py=y(d.base);
g+='<line x1="'+L+'" x2="'+(W-R)+'" y1="'+py+'" y2="'+py+'" stroke="#e6c65c" stroke-dasharray="5 5" opacity=".7"/><text x="'+(W-R)+'" y="'+(py-5)+'" text-anchor="end" style="fill:#e6c65c">Daily plan</text>';
g+='<path d="'+area+'" fill="rgba(212,175,55,.12)"/><polyline points="'+pts+'" fill="none" stroke="#d4af37" stroke-width="2.2" stroke-linejoin="round"/>';
const lx=x(s.length),ly=y(s[s.length-1]);g+='<circle cx="'+lx+'" cy="'+ly+'" r="4.5" fill="#34d399"/><text x="'+lx+'" y="'+(ly-9)+'" text-anchor="middle" style="fill:#34d399">Today</text>';
$('chart').innerHTML=g}
function renderRows(k){const rows=D[k].rows;$('dRows').innerHTML=rows.map((r,i)=>{const p=st[k].rows[i],h=health(p);return '<tr><td class="platform-col">'+r[0]+'</td><td><span class="pbar"><i style="width:'+Math.min(100,p/1.1)+'%;background:'+color(p)+'"></i></span>'+Math.round(p)+'%</td><td><span class="status-badge '+h[0]+'">'+h[1]+'</span></td><td class="act">'+r[2]+'</td></tr>'}).join('')}
function paint(){const d=D[cur],s=st[cur],p=s.pace,h=health(p);
$('paceNum').textContent=Math.round(p)+'%';const b=$('paceBadge');b.className='status-badge '+h[0];b.textContent=p>=95&&p<105?'Pace evenly':h[1];
$('paceFill').style.width=Math.min(100,p/1.1)+'%';$('paceMark').style.left=d.el+'%';$('paceSub').textContent='Day 19 of 31 · flight to date';
$('kImp').textContent=fmt(s.imp);$('kBids').textContent=fmt(s.imp/rnd(.52,.56));
$('kWin').textContent=rnd(d.win[0],d.win[1]).toFixed(1)+'%';$('kCtr').textContent=rnd(d.ctr[0],d.ctr[1]).toFixed(2)+'%';
$('kVl').textContent=d.vl;$('kVtr').textContent=rnd(d.vtr[0],d.vtr[1]).toFixed(1)+'%';$('kLi').textContent=d.li;
renderRows(cur);drawChart(cur)}
function tick(){const d=D[cur],s=st[cur];s.imp+=d.rate*rnd(.7,1.3);s.pace=Math.max(70,Math.min(112,s.pace+rnd(-.35,.35)));
s.rows=s.rows.map(v=>Math.max(60,Math.min(115,v+rnd(-.6,.6))));
const last=s.series.length-1;s.series[last]=Math.max(0,s.series[last]+rnd(-d.base*.01,d.base*.015));
$('liveClock').textContent=new Date().toLocaleTimeString('en-GB');paint()}
function start(){if(t)clearInterval(t);t=setInterval(tick,2500)}
Object.keys(D).forEach(k=>st[k].series=series(k));
document.querySelectorAll('.dtab').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('.dtab').forEach(x=>x.classList.remove('active'));b.classList.add('active');cur=b.dataset.p;$('liveClock').textContent=new Date().toLocaleTimeString('en-GB');paint()}));
$('livePause').addEventListener('click',function(){live=!live;this.textContent=live?'Pause':'Resume';document.querySelector('.dash').classList.toggle('paused',!live);if(live)start();else clearInterval(t)});
$('liveClock').textContent=new Date().toLocaleTimeString('en-GB');paint();start();
})();

