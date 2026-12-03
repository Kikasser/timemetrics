"use strict";
(function(){
const config=window.STUDIO, model=window.MODEL, es=document.documentElement.lang==="es", t=(a,b)=>es?b:a, q=id=>document.getElementById(id);
if(!config||!model)return;
const e=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const copy=o=>JSON.parse(JSON.stringify(o));
const defaults=es&&config.localizedDefaults?config.localizedDefaults:config.defaults;
let state=copy(defaults), saved=[], active=null;
const key="studio:"+config.id+":v1";
const fmt=(v,d=2)=>new Intl.NumberFormat(es?"es-ES":"en-US",{maximumFractionDigits:d}).format(v);
const money=(v,c=state.currency||"EUR")=>new Intl.NumberFormat(es?"es-ES":"en-US",{style:"currency",currency:c,maximumFractionDigits:2}).format(v);
const units=(v,u)=>fmt(v)+" "+u;
const col=(en,sp)=>t(en,sp);
function status(msg,err=false){q("ws-status").textContent=msg;q("ws-status").classList.toggle("ws-alert",err);}
function fieldMarkup(f,value,attrs=""){
 const label=e(t(f.en,f.es));let input;
 if(f.options){input='<select '+attrs+' aria-label="'+label+'">'+f.options.map(o=>{const v=typeof o==="string"?o:o.v;const l=typeof o==="string"?o:t(o.en,o.es);return '<option value="'+e(v)+'" '+(String(v)===String(value)?"selected":"")+'>'+e(l)+'</option>'}).join("")+'</select>';}
 else input='<input '+attrs+' aria-label="'+label+'" type="'+(f.type||"number")+'" '+(f.type==="text"?'maxlength="100"':'min="'+(f.min??0)+'" max="'+(f.max??1000000000)+'" step="'+(f.step??"any")+'"')+' value="'+e(value)+'">';
 return input;
}
function renderEditor(){
 q("ws-fields").innerHTML=config.fields.map(f=>'<label class="ws-field">'+e(t(f.en,f.es))+fieldMarkup(f,state[f.k],'data-field="'+f.k+'"')+'</label>').join("");
 q("ws-tables").innerHTML=(config.tables||[]).map(tab=>'<section class="ws-card ws-editor"><div class="ws-head"><div><h2>'+e(t(tab.en,tab.es))+'</h2><p>'+e(t(tab.helpEn,tab.helpEs))+'</p></div>'+(tab.fixed?'':'<button type="button" class="ws-btn" data-add="'+tab.k+'">+ '+t("Add row","Añadir fila")+'</button>')+'</div><div class="ws-table-wrap"><table class="ws-table"><thead><tr>'+tab.fields.map(f=>'<th scope="col">'+e(t(f.en,f.es))+'</th>').join("")+(tab.fixed?'':'<th scope="col">'+t("Actions","Acciones")+'</th>')+'</tr></thead><tbody>'+state[tab.k].map((row,i)=>'<tr>'+tab.fields.map(f=>'<td>'+fieldMarkup(f,row[f.k], 'data-table="'+tab.k+'" data-index="'+i+'" data-key="'+f.k+'"')+'</td>').join("")+(tab.fixed?'':'<td><button type="button" class="ws-btn" data-remove="'+tab.k+'" data-index="'+i+'" aria-label="'+t("Remove row","Eliminar fila")+' '+(i+1)+'">×</button></td>')+'</tr>').join("")+'</tbody></table></div></section>').join("");
 q("ws-name").value=state.name||"";
}
function readValue(el,f){return f.type==="text"||f.options?el.value:el.value===""?null:Number(el.value)}
function validate(){
 const check=(f,v)=>f.options?f.options.some(o=>String(typeof o==="string"?o:o.v)===String(v)):f.type==="text"?typeof v==="string"&&v.length<=100:typeof v==="number"&&Number.isFinite(v)&&v>=(f.min??0)&&v<=(f.max??1000000000)&&(f.step!==1||Number.isInteger(v));
 return config.fields.every(f=>check(f,state[f.k]))&&(config.tables||[]).every(tab=>Array.isArray(state[tab.k])&&state[tab.k].length<=40&&state[tab.k].every(row=>tab.fields.every(f=>check(f,row[f.k]))));
}
let latest=null;
function update(){
 try{
 if(!validate())throw Error(t("Enter valid values in all fields.","Introduce valores válidos en todos los campos."));
 const r=model(state,{t,money,fmt,units});latest=r;
 if(!r||!r.kpis.every(x=>typeof x[1]==="string"))throw Error(t("Could not calculate.","No se ha podido calcular."));
 q("ws-kpis").innerHTML=r.kpis.map(([k,v])=>'<article class="ws-kpi"><span>'+e(k)+'</span><strong>'+e(v)+'</strong></article>').join("");
 q("ws-note").classList.remove("ws-error");q("ws-note").textContent=r.note;
 q("ws-results").innerHTML=(r.sections||[]).map(s=>'<section class="ws-card"><h2>'+e(s.title)+'</h2>'+(s.caption?'<p>'+e(s.caption)+'</p>':'')+(s.bars&&s.bars.length?'<div class="ws-bars">'+s.bars.map(([label,value,display])=>{const max=Math.max(1,...s.bars.map(x=>Math.abs(x[1])));return '<div class="ws-bar-row"><span>'+e(label)+'</span><div class="ws-track" aria-hidden="true"><span class="ws-fill '+(value<0?'neg':'')+'" style="width:'+Math.min(100,Math.abs(value)/max*100)+'%"></span></div><strong>'+e(display)+'</strong></div>'}).join("")+'</div>':'')+(s.rows?'<div class="ws-table-wrap"><table class="ws-table"><thead><tr>'+s.headers.map(h=>'<th scope="col">'+e(h)+'</th>').join("")+'</tr></thead><tbody>'+s.rows.map(row=>'<tr>'+row.map(v=>'<td>'+((typeof v==='string'&&/^https:\/\//.test(v))?'<a href="'+e(v)+'" target="_blank" rel="noopener noreferrer">'+t('Official source','Fuente oficial')+'</a>':e(v))+'</td>').join("")+'</tr>').join("")+'</tbody></table></div>':'')+'</section>').join("");
 }catch(err){latest=null;q("ws-kpis").innerHTML="";q("ws-results").innerHTML="";q("ws-note").classList.add("ws-error");q("ws-note").textContent=err.message;}
 q("ws-save").disabled=q("ws-export").disabled=!latest;
}
function refreshSaved(){q("ws-saved").innerHTML='<option value="">'+t("Select a saved project","Selecciona un proyecto guardado")+'</option>'+saved.map(x=>'<option value="'+e(x.id)+'" '+(x.id===active?"selected":"")+'>'+e(x.state.name||t("Unnamed","Sin nombre"))+'</option>').join("");q("ws-delete").disabled=!active;q("ws-copy").disabled=!active;}
function save(copyNew=false){if(!latest)return;if(!state.name.trim()){status(t("Enter a project name.","Introduce un nombre para el proyecto."),true);return;}let id=!copyNew&&active||String(Date.now())+"-"+Math.random().toString(36).slice(2);let next=saved.filter(x=>x.id!==id);if(next.length>=8){status(t("Limit of 8 projects. Delete an old project first.","Límite de 8 proyectos. Elimina uno antes."),true);return;}next.push({id,state:copy(state)});try{localStorage.setItem(key,JSON.stringify(next));saved=next;active=id;refreshSaved();status(t("Saved on this browser.","Guardado en este navegador."));}catch{status(t("Storage unavailable; export CSV instead.","Almacenamiento no disponible; exporta el CSV."),true);}}
function exportCSV(){if(!latest)return;const rows=[[config.id,state.name],[t("Inputs","Entradas")],...config.fields.map(f=>[t(f.en,f.es),state[f.k]])];for(const tab of config.tables||[]){rows.push([t(tab.en,tab.es)],tab.fields.map(f=>t(f.en,f.es)),...state[tab.k].map(r=>tab.fields.map(f=>r[f.k])))}for(const s of latest.sections||[]){rows.push([s.title]);if(s.rows)rows.push(s.headers,...s.rows);else if(s.bars)rows.push(...s.bars.map(x=>[x[0],x[2]]))}rows.push([t("Summary","Resumen")],...latest.kpis);const csv=rows.map(row=>row.map(v=>{let s=String(v??"");if(typeof v==="string"&&/^[\s]*[=+@-]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"'}).join(";")).join("\r\n");const u=URL.createObjectURL(new Blob(["\ufeff",csv],{type:"text/csv;charset=utf-8"}));const a=document.createElement("a");a.href=u;a.download=config.id+"-project.csv";a.click();setTimeout(()=>URL.revokeObjectURL(u),3000);}
document.addEventListener("input",ev=>{const el=ev.target;if(el.id==="ws-name"){state.name=el.value;return}if(el.dataset.field){const f=config.fields.find(x=>x.k===el.dataset.field);state[f.k]=readValue(el,f);update();}else if(el.dataset.table){const tab=config.tables.find(x=>x.k===el.dataset.table),f=tab.fields.find(x=>x.k===el.dataset.key);state[tab.k][+el.dataset.index][f.k]=readValue(el,f);update();}});
document.addEventListener("click",ev=>{const add=ev.target.closest("[data-add]"),rem=ev.target.closest("[data-remove]");if(add){const tab=config.tables.find(x=>x.k===add.dataset.add);if(state[tab.k].length>=40){status(t("Maximum 40 rows.","Máximo 40 filas."),true);return;}state[tab.k].push(copy(es&&tab.newRowEs?tab.newRowEs:tab.newRow));renderEditor();update();}if(rem){state[rem.dataset.remove].splice(+rem.dataset.index,1);renderEditor();update();}});
q("ws-save").onclick=()=>save();q("ws-copy").onclick=()=>save(true);q("ws-export").onclick=exportCSV;
q("ws-reset").onclick=()=>{state=copy(defaults);active=null;renderEditor();refreshSaved();update();status(t("Example restored. Saved projects unchanged.","Ejemplo restaurado. Proyectos guardados sin cambios."));};
q("ws-saved").onchange=ev=>{active=ev.target.value||null;const s=saved.find(x=>x.id===active);if(s){const previous=state;state=copy(s.state);try{if(!validate())throw Error();}catch{state=previous;active=null;refreshSaved();status(t("Invalid saved project.","Proyecto guardado no válido."),true);return;}renderEditor();update();status(t("Project loaded.","Proyecto recuperado."));}refreshSaved();};
q("ws-delete").onclick=()=>{if(!active)return;let next=saved.filter(x=>x.id!==active);try{localStorage.setItem(key,JSON.stringify(next));saved=next;active=null;refreshSaved();status(t("Saved copy deleted. Inputs remain visible.","Copia eliminada. Los datos actuales siguen visibles."));}catch{status(t("Could not delete.","No se pudo eliminar."),true);}};
try{const s=JSON.parse(localStorage.getItem(key)||"[]");if(Array.isArray(s))saved=s.filter(x=>x&&typeof x.id==="string"&&x.state&&typeof x.state.name==="string").slice(0,8)}catch{}
renderEditor();refreshSaved();update();
})();
