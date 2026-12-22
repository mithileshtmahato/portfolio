/* shared helpers for the ad-ops tools */
const TL={
 esc:s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),
 n:(x,d=0)=>x==null||!isFinite(x)?'—':Number(x).toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d}),
 pct:(x,d=1)=>x==null||!isFinite(x)?'—':(x*100).toFixed(d)+'%',
 cur:(x,d=0)=>x==null||!isFinite(x)?'—':'$'+Number(x).toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d}),
 csv:rows=>rows.map(r=>r.map(v=>{v=v==null?'':String(v);return /[",\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v}).join(',')).join('\n'),
 save(name,data,type){const b=data instanceof Blob?data:new Blob([data],{type:type||'text/plain'});const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),2000)},
 toast(m){const t=document.getElementById('toast');if(!t)return;t.textContent=m;t.classList.add('show');clearTimeout(TL._h);TL._h=setTimeout(()=>t.classList.remove('show'),2400)},
 async copy(txt){try{await navigator.clipboard.writeText(txt);TL.toast('Copied')}catch(_){const a=document.createElement('textarea');a.value=txt;document.body.appendChild(a);a.select();try{document.execCommand('copy');TL.toast('Copied')}catch(__){TL.toast('Copy not available')}a.remove()}},
 xlsx(name,sheets){const wb=XLSX.utils.book_new();for(const [n,rows] of Object.entries(sheets))XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet(rows),n.slice(0,31));XLSX.writeFile(wb,name)},
 pdf(title,sub,blocks,name){const {jsPDF}=window.jspdf;const d=new jsPDF({unit:'pt',format:'a4'});let y=48;d.setFontSize(18);d.text(title,40,y);y+=18;d.setFontSize(9);d.setTextColor(110);sub.forEach(s=>{d.text(s,40,y);y+=12});d.setTextColor(0);y+=6;
  for(const b of blocks){if(b.h){if(y>760){d.addPage();y=48}d.setFontSize(12);d.text(b.h,40,y);y+=8}
   if(b.p){d.setFontSize(9);const l=d.splitTextToSize(b.p,515);if(y+l.length*11>790){d.addPage();y=48}d.text(l,40,y+8);y+=l.length*11+12}
   if(b.t){d.autoTable({startY:y+4,head:[b.t[0]],body:b.t.slice(1),styles:{fontSize:7.5,cellPadding:3},headStyles:{fillColor:[20,23,29]},margin:{left:40,right:40}});y=d.lastAutoTable.finalY+14}}
  d.save(name)},
 chartDefaults(){if(window.Chart){Chart.defaults.color='#8b9ab5';Chart.defaults.borderColor='rgba(255,255,255,.07)';Chart.defaults.font.size=11}},
 charts:{},mk(id,cfg){const el=document.getElementById(id);if(!el)return;if(TL.charts[id])TL.charts[id].destroy();cfg.options=Object.assign({responsive:true,maintainAspectRatio:false},cfg.options||{});TL.charts[id]=new Chart(el,cfg)},
 PAL:['#22d3ee','#8b5cf6','#f59e0b','#22c55e','#ef4444','#a855f7','#64748b']
};
document.addEventListener('DOMContentLoaded',()=>{TL.chartDefaults();document.querySelectorAll('[data-scroll]').forEach(b=>b.addEventListener('click',e=>{e.preventDefault();document.getElementById(b.dataset.scroll).scrollIntoView({behavior:'smooth'})}))});
