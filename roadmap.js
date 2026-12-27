/* Programmatic Roadmap: local self-paced progress, search, checks and study-plan export. */
(() => {
'use strict';
const stages=Array.isArray(window.ROADMAP_DATA)?window.ROADMAP_DATA:[];
const modules=stages.flatMap((stage,i)=>stage.modules.map((m,j)=>({...m,stageId:stage.id,stageTitle:stage.title,level:stage.level,stageNumber:i+1,number:j+1})));
const moduleIds=new Set(modules.map(m=>m.id)),totalHours=modules.reduce((n,m)=>n+m.hours,0);
const KEY='mithilesh.programmatic.roadmap.v1';
const norm=v=>String(v??'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const fresh=()=>({done:{},answers:{},notes:{},weekly:8});
function clean(raw){
 const state=fresh(),x=raw&&typeof raw==='object'?raw:{};
 for(const m of modules){
  if(x.done?.[m.id]===true)state.done[m.id]=true;
  const a=x.answers?.[m.id];if(Number.isInteger(a)&&a>=0&&a<m.quiz.choices.length)state.answers[m.id]=a;
  const n=x.notes?.[m.id];if(typeof n==='string'&&n)state.notes[m.id]=n.slice(0,3000);
 }
 if(Number.isFinite(x.weekly))state.weekly=Math.min(20,Math.max(2,Math.round(x.weekly)));
 return state;
}
function stats(state){const complete=modules.filter(m=>state.done[m.id]),hours=complete.reduce((n,m)=>n+m.hours,0),remaining=totalHours-hours;
 return {total:modules.length,done:complete.length,hours,remaining,percent:modules.length?Math.round(100*complete.length/modules.length):0,weeks:Math.ceil(remaining/state.weekly),stagesDone:stages.filter(s=>s.modules.every(m=>state.done[m.id])).length};
}
function matches(m,{query='',level='',status=''},state){
 const terms=norm(query).split(' ').filter(Boolean);
 return (!level||m.level===level)&&(!status||(status==='done'?!!state.done[m.id]:!state.done[m.id]))&&terms.every(t=>norm([m.title,m.level,m.stageTitle,m.concept,...m.points,m.example,m.assignment,m.output,...m.links.map(x=>x.label)].join(' ')).includes(t));
}
function studyPlan(state){
 const p=stats(state),lines=['# Programmatic Roadmap — Personal Study Plan','',`Modules completed: ${p.done}/${p.total} (${p.percent}%)`,`Completed estimated hours: ${p.hours}h; remaining: ${p.remaining}h`,`Study commitment: ${state.weekly}h/week; estimated remaining study period: ${p.weeks} week(s)`,'','Use synthetic data and authorized practice environments. Hours are planning estimates, and progress is self-assessed.',''];
 let upcomingWeek=1,remainingInWeek=state.weekly;
 for(const [i,s] of stages.entries()){
  lines.push(`## Stage ${i+1}: ${s.title} (${s.level})`,s.goal,`Milestone: ${s.milestone}`,'');
  for(const m of s.modules){
   let schedule='';
   if(!state.done[m.id]){
    const start=upcomingWeek;let time=m.hours;
    while(time>remainingInWeek){time-=remainingInWeek;upcomingWeek++;remainingInWeek=state.weekly}
    remainingInWeek-=time;schedule=upcomingWeek===start?` • Week ${start}`:` • Weeks ${start}–${upcomingWeek}`;
    if(remainingInWeek===0){upcomingWeek++;remainingInWeek=state.weekly}
   }
   lines.push(`- [${state.done[m.id]?'x':' '}] ${m.title} (${m.hours}h)${schedule}`,`  - Practice: ${m.assignment}`,`  - Evidence: ${m.output}`);
   if(Object.hasOwn(state.answers,m.id))lines.push('  - Knowledge check: '+(state.answers[m.id]===m.quiz.answer?'correct':'needs review'));
   if(state.notes[m.id])lines.push('  - Notes: '+state.notes[m.id].replace(/\n/g,'\n    '));
   for(const l of m.links)lines.push(`  - ${l.label}: ${l.url}`);
  }lines.push('');
 }
 return lines.join('\n');
}
const engine={stages,modules,totalHours,fresh,clean,stats,matches,studyPlan};
if(typeof module!=='undefined'&&module.exports)module.exports=engine;
if(typeof document==='undefined')return;
const $=id=>document.getElementById(id),root=$('rm-stages');
if(!root)return;
if(!modules.length){$('rm-load-error').hidden=false;return}
let storageOk=true;
function load(){try{return clean(JSON.parse(localStorage.getItem(KEY)||'null'))}catch(_){storageOk=false;return fresh()}}
let state=load();
function save(){
 try{localStorage.setItem(KEY,JSON.stringify(state));storageOk=true}catch(_){storageOk=false}
 $('rm-storage').textContent=storageOk?'Progress, notes and answers saved on this browser.':'Browser storage is unavailable. Progress is temporary; export your study plan.';
}
const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n};
const attr=(node,atts)=>{for(const [k,v] of Object.entries(atts))node.setAttribute(k,String(v));return node};
const nodes=new Map(),stageNodes=new Map();
const filters={search:$('rm-search'),level:$('rm-level'),status:$('rm-status')};
let visibleCount=0;
function row(title,body,cls){const n=el('div',cls);n.append(el('h4','',title),el('p','',body));return n}
function anchor(l){const a=el('a','',l.label+(l.url.startsWith('https://')?' ↗':' →'));a.href=l.url;if(l.url.startsWith('https://')){a.target='_blank';a.rel='noopener noreferrer'}return a}
function createModule(m,stage,stageNo,moduleNo){
 const d=el('details','rm-module');d.id='module-'+m.id;
 const summary=el('summary');const idx=el('span','rm-module-index',stageNo+'.'+moduleNo);
 summary.append(idx,el('span','rm-module-title',m.title));
 const meta=el('span','rm-module-meta'),status=el('span','rm-module-state','To do');meta.append(el('span','',m.hours+'h'),status);summary.append(meta);d.append(summary);
 const body=el('div','rm-module-body');body.append(el('h4','','Concept'),el('p','',m.concept),el('h4','','What to master'));
 const list=el('ul','rm-concepts');for(const point of m.points)list.append(el('li','',point));body.append(list,row('Worked example',m.example,'rm-example'));
 const practice=el('div','rm-practice');practice.append(row('Practice assignment',m.assignment),row('Evidence to produce',m.output));body.append(practice);
 const res=el('div','rm-resources');for(const l of m.links)res.append(anchor(l));body.append(res);
 const quiz=el('div','rm-quiz'),fs=el('fieldset'),legend=el('legend','','Knowledge check · '+m.quiz.question);fs.append(legend);
 const choices=[];
 m.quiz.choices.forEach((choice,i)=>{
  const l=el('label','rm-choice'),radio=el('input');radio.type='radio';radio.name='quiz-'+m.id;radio.value=String(i);radio.checked=state.answers[m.id]===i;
  radio.addEventListener('change',()=>{feedback.hidden=true;delete state.answers[m.id];save()});choices.push(radio);l.append(radio,el('span','',choice));fs.append(l);
 });
 const check=el('button','rm-button rm-secondary','Check answer');check.type='button';
 const feedback=attr(el('div','rm-feedback'),{role:'status','aria-live':'polite'});feedback.hidden=true;
 function showFeedback(i){const correct=i===m.quiz.answer;feedback.hidden=false;feedback.dataset.correct=String(correct);feedback.textContent=(correct?'Correct. ':'Not quite. Correct answer: '+m.quiz.choices[m.quiz.answer]+'. ')+m.quiz.why}
 if(Object.hasOwn(state.answers,m.id))showFeedback(state.answers[m.id]);
 check.addEventListener('click',()=>{
  const selected=choices.findIndex(r=>r.checked);
  if(selected<0){feedback.hidden=false;feedback.dataset.correct='false';feedback.textContent='Select an answer first.';return}
  state.answers[m.id]=selected;save();showFeedback(selected);
 });
 quiz.append(fs,check,feedback);body.append(quiz);
 const noteLabel=el('label','rm-notes','Your practice notes (optional; use only synthetic data)');const note=el('textarea');note.maxLength=3000;note.rows=2;note.placeholder='What did you learn? What evidence did you produce?';note.value=state.notes[m.id]||'';
 note.addEventListener('input',()=>{if(note.value)state.notes[m.id]=note.value.slice(0,3000);else delete state.notes[m.id];save()});noteLabel.append(note);body.append(noteLabel);
 const foot=el('div','rm-module-foot'),doneLabel=el('label','rm-done'),done=el('input');done.type='checkbox';done.checked=!!state.done[m.id];
 doneLabel.append(done,el('span','','Mark module complete'));foot.append(doneLabel,el('small','','Self-assessed completion'));body.append(foot);d.append(body);
 done.addEventListener('change',()=>{if(done.checked)state.done[m.id]=true;else delete state.done[m.id];save();refresh()});
 nodes.set(m.id,{m,d,summary,idx,status,done,choices,feedback,note,label:stageNo+'.'+moduleNo,showFeedback});
 return d;
}
function createStage(s,i){
 const section=el('section','rm-stage');section.id='stage-'+s.id;section.setAttribute('aria-labelledby','rm-title-'+s.id);
 const heading=el('div','rm-stage-heading'),num=el('span','rm-stage-number',String(i+1));num.setAttribute('aria-hidden','true');
 const top=el('div','rm-stage-top'),left=el('div'),meta=el('div','rm-stage-meta');meta.append(el('span','rm-level',s.level),el('span','',s.modules.length+' modules · '+s.modules.reduce((n,m)=>n+m.hours,0)+'h'));
 const title=el('h3','',s.title);title.id='rm-title-'+s.id;left.append(meta,title);
 const prog=el('div','rm-stage-progress'),count=el('span','','0 of '+s.modules.length+' complete'),bar=el('progress');bar.max=s.modules.length;bar.value=0;bar.setAttribute('aria-label',s.title+' completion');prog.append(count,bar);top.append(left,prog);
 const milestone=el('div','rm-milestone');milestone.append(el('strong','','Milestone: '),document.createTextNode(s.milestone));
 heading.append(num,top,el('p','',s.goal),milestone);section.append(heading);
 const cards=el('div','rm-modules');s.modules.forEach((m,j)=>cards.append(createModule(m,s,i+1,j+1)));section.append(cards);
 const link=el('a','rm-stage-link');link.href='#'+section.id;const linkNum=el('span','',String(i+1)),linkCount=el('small','','0/'+s.modules.length);
 link.append(linkNum,el('span','',s.title),linkCount);
 link.addEventListener('click',e=>{e.preventDefault();jumpStage(s.id)});
 $('rm-stage-nav').append(link);
 const opt=el('option','',(i+1)+'. '+s.title);opt.value=s.id;$('rm-jump').append(opt);
 stageNodes.set(s.id,{s,section,num,count,bar,link,linkCount,linkNum});
 return section;
}
stages.forEach((s,i)=>root.append(createStage(s,i)));
function filterState(){return {query:filters.search.value,level:filters.level.value,status:filters.status.value}}
function applyFilters(){
 const f=filterState();visibleCount=0;
 for(const [id,v] of nodes){const full=modules.find(m=>m.id===id),show=matches(full,f,state);v.d.hidden=!show;if(show)visibleCount++}
 for(const v of stageNodes.values())v.section.hidden=v.s.modules.every(m=>nodes.get(m.id).d.hidden);
 $('rm-match-count').textContent=visibleCount+' of '+modules.length+' modules';
 $('rm-empty').hidden=visibleCount!==0;
}
function refresh(){
 const st=stats(state);$('rm-percent').textContent=st.percent+'%';$('rm-progress').value=st.percent;
 $('rm-completion').textContent=st.done+' of '+st.total+' modules';$('rm-completed-hours').textContent=st.hours+'h completed';$('rm-remaining').textContent=st.remaining+'h remaining';
 $('rm-stage-progress').textContent=st.stagesDone+' of '+stages.length+' stages complete';$('rm-weekly').value=state.weekly;$('rm-weekly-value').textContent=state.weekly+'h';
 $('rm-weeks').textContent=st.weeks===0?'Complete':st.weeks+' '+(st.weeks===1?'week':'weeks');
 $('rm-plan-detail').textContent=st.remaining===0?'All modules checked off':st.remaining+' estimated hours at '+state.weekly+'h/week';
 $('rm-stage-total').textContent=stages.length;$('rm-module-total').textContent=modules.length;$('rm-hour-total').textContent=totalHours+'h';$('rm-check-total').textContent=modules.length;
 $('rm-resume').replaceChildren(document.createTextNode(st.done===0?'Start learning ':st.done===st.total?'Review capstone ':'Continue learning '),attr(el('span','','→'),{'aria-hidden':'true'}));
 for(const [id,v] of nodes){const done=!!state.done[id];v.done.checked=done;v.d.dataset.done=String(done);v.status.dataset.done=String(done);v.status.textContent=done?'Complete':'To do';v.idx.textContent=done?'✓':v.label}
 for(const v of stageNodes.values()){const n=v.s.modules.filter(m=>state.done[m.id]).length,complete=n===v.s.modules.length;
  v.count.textContent=n+' of '+v.s.modules.length+' complete';v.bar.value=n;v.linkCount.textContent=n+'/'+v.s.modules.length;
  v.section.dataset.complete=String(complete);v.link.dataset.complete=String(complete);v.num.textContent=complete?'✓':String(stages.indexOf(v.s)+1);v.linkNum.textContent=v.num.textContent;
 }applyFilters();
}
function clearFilters(){filters.search.value='';filters.level.value='';filters.status.value='';applyFilters()}
function scrollTo(n){n.scrollIntoView({block:'start',behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})}
function activeStage(id){for(const [name,v] of stageNodes){if(name===id)v.link.setAttribute('aria-current','location');else v.link.removeAttribute('aria-current')} $('rm-jump').value=id}
function jumpStage(id){const v=stageNodes.get(id);if(!v)return;if(v.section.hidden)clearFilters();activeStage(id);scrollTo(v.section)}
function openModule(id){const v=nodes.get(id);if(!v)return;clearFilters();v.d.open=true;activeStage(modules.find(m=>m.id===id).stageId);scrollTo(v.d);v.summary.focus({preventScroll:true})}
filters.search.addEventListener('input',applyFilters);for(const x of [filters.level,filters.status])x.addEventListener('change',applyFilters);
$('rm-clear').addEventListener('click',clearFilters);
$('rm-expand').addEventListener('click',()=>{for(const v of nodes.values())if(!v.d.hidden)v.d.open=true});
$('rm-collapse').addEventListener('click',()=>{for(const v of nodes.values())v.d.open=false});
$('rm-jump').addEventListener('change',e=>jumpStage(e.target.value));
$('rm-weekly').addEventListener('input',e=>{state.weekly=Math.max(2,Math.min(20,Number(e.target.value)||8));save();refresh()});
$('rm-resume').addEventListener('click',()=>openModule((modules.find(m=>!state.done[m.id])||modules.at(-1)).id));
$('rm-export').addEventListener('click',()=>{
 const blob=new Blob([studyPlan(state)],{type:'text/markdown;charset=utf-8'}),href=URL.createObjectURL(blob),a=el('a');a.href=href;a.download='programmatic-roadmap-study-plan.md';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(href),1000);
});
$('rm-reset').addEventListener('click',()=>{
 if(!window.confirm('Reset all roadmap completion, quiz answers and practice notes on this browser? Your weekly study commitment will be kept.'))return;
 const weekly=state.weekly;state=fresh();state.weekly=weekly;
 for(const v of nodes.values()){for(const radio of v.choices)radio.checked=false;v.note.value='';v.feedback.hidden=true}
 clearFilters();save();refresh();
});
window.addEventListener('storage',e=>{
 if(e.key!==KEY&&e.key!==null)return;
 state=load();
 for(const [id,v] of nodes){v.choices.forEach((r,i)=>r.checked=state.answers[id]===i);v.note.value=state.notes[id]||'';if(Object.hasOwn(state.answers,id))v.showFeedback(state.answers[id]);else v.feedback.hidden=true}
 refresh();
});
$('rm-storage').textContent=storageOk?'Progress, notes and answers saved on this browser.':'Browser storage unavailable. Progress is temporary; export your study plan.';
refresh();
const first=modules.find(m=>!state.done[m.id])||modules[0];activeStage(first.stageId);nodes.get(first.id).d.open=true;
const hash=location.hash.slice(1);if(hash.startsWith('module-')&&moduleIds.has(hash.slice(7)))openModule(hash.slice(7));else if(hash.startsWith('stage-')&&stageNodes.has(hash.slice(6)))jumpStage(hash.slice(6));
})();
