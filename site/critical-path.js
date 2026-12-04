(function(){
'use strict';
function calculate(text){
 const tasks=text.trim().split(/\r?\n/).filter(x=>x.trim()).map(line=>{const p=line.split('|').map(x=>x.trim());if(p.length!==3)throw Error('format');const [id,d,preds]=p, duration=Number(d);if(!/^[A-Za-z0-9_-]{1,32}$/.test(id)||d===''||!Number.isFinite(duration)||duration<0||duration>1e6)throw Error('format');return{id,duration,preds:preds?preds.split(',').map(x=>x.trim()):[]};});
 if(!tasks.length||tasks.length>100)throw Error('format');
 const map=new Map(tasks.map(x=>[x.id,x]));if(map.size!==tasks.length)throw Error('duplicate');
 const successors=new Map(tasks.map(x=>[x.id,[]])), counts=new Map();
 for(const t of tasks){if(new Set(t.preds).size!==t.preds.length)throw Error('duplicate');for(const p of t.preds){if(!map.has(p))throw Error('missing');successors.get(p).push(t.id)}counts.set(t.id,t.preds.length)}
 const queue=tasks.filter(t=>!t.preds.length).map(t=>t.id), ordered=[], rows=new Map();
 while(queue.length){const id=queue.shift(),t=map.get(id),earlyStart=Math.max(0,...t.preds.map(p=>rows.get(p).earlyFinish));rows.set(id,{...t,earlyStart,earlyFinish:earlyStart+t.duration});ordered.push(id);for(const next of successors.get(id)){counts.set(next,counts.get(next)-1);if(counts.get(next)===0)queue.push(next)}}
 if(ordered.length!==tasks.length)throw Error('cycle');const duration=Math.max(...Array.from(rows.values(),r=>r.earlyFinish));
 for(const id of [...ordered].reverse()){const r=rows.get(id),next=successors.get(id);r.latestFinish=next.length?Math.min(...next.map(n=>rows.get(n).latestStart)):duration;r.latestStart=r.latestFinish-r.duration;r.float=Math.max(0,r.latestStart-r.earlyStart);r.critical=r.float<1e-8}
 return {duration,rows:ordered.map(id=>rows.get(id))};
}
if(typeof module!=='undefined'&&module.exports){module.exports={calculate};return}
const $=id=>document.getElementById(id),es=document.documentElement.lang==='es',headers=JSON.parse($('headers').textContent),fmt=new Intl.NumberFormat(es?'es-ES':'en-GB',{maximumFractionDigits:3}),example=$('tasks').value;
let result=null;
function values(r){return[r.id,r.duration,r.earlyStart,r.earlyFinish,r.latestStart,r.latestFinish,r.float,r.critical?(es?'Sí':'Yes'):(es?'No':'No')]}
function update(event){try{result=calculate($('tasks').value);$('error').textContent='';$('export').disabled=false;if(event?.isTrusted){window.portfolioTrack?.('calculator_used');window.portfolioTrack?.('result_generated');}const label=document.createElement('div');label.className='metric';label.textContent=(es?'Duración mínima del proyecto: ':'Minimum project duration: ')+fmt.format(result.duration)+(es?' días':' days');$('duration').replaceChildren(label);const t=document.createElement('table');let row=t.createTHead().insertRow();headers.forEach(h=>{const th=document.createElement('th');th.textContent=h;row.append(th)});const b=t.createTBody();result.rows.forEach(r=>{const row=b.insertRow();values(r).forEach(x=>row.insertCell().textContent=typeof x==='number'?fmt.format(x):x)});$('schedule').replaceChildren(t)}catch(e){result=null;$('export').disabled=true;$('duration').replaceChildren();$('schedule').replaceChildren();const m={format:es?'Formato incorrecto: usa ID | duración | predecesores, máximo 100 tareas.':'Invalid format: use ID | duration | predecessors, maximum 100 tasks.',duplicate:es?'Hay IDs o predecesores duplicados.':'Duplicate IDs or predecessors.',missing:es?'Falta una tarea predecesora.':'A predecessor task is missing.',cycle:es?'Existe una dependencia circular.':'There is a circular dependency.'};$('error').textContent=m[e.message]||m.format}}
$('calculate').onclick=update;$('reset').onclick=()=>{$('tasks').value=example;update()};$('tasks').oninput=update;$('export').onclick=event=>{if(!result)return;if(event.isTrusted)window.portfolioTrack?.('download_requested');const csv=[headers,...result.rows.map(values)].map(row=>row.map(x=>'"'+String(x).replace(/"/g,'""')+'"').join(';')).join('\r\n'),url=URL.createObjectURL(new Blob(['\uFEFF',csv],{type:'text/csv'})),a=document.createElement('a');a.href=url;a.download='critical-path.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};update();
})();
