'use strict';
const $=q=>document.querySelector(q);
const el={main:$('#main'),top:$('#top'),nav:$('#nav'),modal:$('#modal'),toast:$('#toast')};
const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clean=v=>v.trim().toLocaleLowerCase('es').normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const fmt=n=>n.toLocaleString('es-ES');
const duration=n=>n<60?n+' min':Math.floor(n/60)+' h'+(n%60?' '+n%60+' min':'');
const digital=ms=>{const s=Math.floor(ms/1000);return [digits(Math.floor(s/3600)),digits(Math.floor(s/60)%60),digits(s%60)].join(':')};
const dateLabel=(time,options)=>new Date(time).toLocaleDateString('es-ES',options);
const hour=t=>new Date(t).toLocaleTimeString('es-ES',{hour:'2-digit',minute:'2-digit'});
const tabs=[['home','Inicio'],['list','Tareas'],['timer','Relojes'],['history','Historial'],['chart','Resumen']];
let S,view='home',pid=0,filter=-1,logType='all',page=1,period=7,cat=-1,query='',mode='all',currentDay=day();
let toastId,confirmFn,pendingFile,offline='Preparando el modo sin conexión…',installPrompt,channel,updating=false;
const person=k=>esc(S.kids[k].name);
const face=k=>avatar(S.kids[k].pet);
const pname=k=>'p'+k;
const status=(n)=>`<span class="time">${icon('clock',15)}${duration(n)}</span>`;
const tag=(n)=>`<span class="amount">${coin}${fmt(n)} <small>BC</small></span>`;
const head=(title,extra='')=>`<div class="section"><h2>${title}</h2>${extra}</div>`;
const empty=(title,desc,ico='history')=>`<div class="empty">${icon(ico,28)}<div><b>${title}</b><p>${desc}</p></div></div>`;
const openGear=()=>`<button class="round" data-act="settings" aria-label="Ajustes">${icon('gear',22)}</button>`;
function toast(message,id){
 clearTimeout(toastId);
 el.toast.innerHTML=`<span>${esc(message)}</span>${id?`<button data-act="undo" data-id="${id}">Deshacer</button>`:''}`;
 el.toast.classList.add('show');
 toastId=setTimeout(hideToast,4500);
}
function hideToast(){el.toast.classList.remove('show')}
function error(msg){if(el.modal.open&&$('#error')){$('#error').textContent=msg;$('#error').scrollIntoView({block:'nearest'})}else toast(msg)}
let focusReturn=null;
function showPanel(){
 const d=el.modal;
 if(!d.open)focusReturn=document.activeElement;
 d.open=true;
 d.setAttribute('aria-modal','true');
 d.querySelector('[data-act=close]')?.focus({preventScroll:true});
 d.querySelector('.sheet-body').scrollTop=0;
}
function dismiss(){
 const d=el.modal;
 if(!d.open)return;
 d.open=false;
 d.replaceChildren();
 d.removeAttribute('aria-modal');
 confirmFn=null;
 if(focusReturn?.isConnected)focusReturn.focus({preventScroll:true});
 focusReturn=null;
}
document.addEventListener('keydown',e=>{
 if(!el.modal.open)return;
 if(e.key==='Escape'){e.preventDefault();dismiss();return}
 if(e.key!=='Tab')return;
 const items=[...el.modal.querySelectorAll('button:enabled,input:enabled,select:enabled,a[href]')];
 if(!items.length)return;
 const first=items[0],last=items.at(-1),active=document.activeElement;
 if(!el.modal.contains(active)||(!e.shiftKey&&active===last)||(e.shiftKey&&active===first)){
  e.preventDefault();(e.shiftKey?last:first).focus();
 }
});

function modal(title,content,foot='',cls=''){
 hideToast();
 const d=el.modal;d.className=cls;
 d.innerHTML=`<div class="sheet"><div class="sheet-top"><h2 id="modalTitle">${title}</h2><button class="round" aria-label="Cerrar" data-act="close" autofocus>${icon('close')}</button></div><div class="sheet-body">${content}<p role="alert" id="error"></p></div>${foot?`<div class="sheet-foot">${foot}</div>`:''}</div>`;
 showPanel();
}
const solid=(act,text,attr='')=>`<button class="primary" data-act="${act}" ${attr}>${text}</button>`;
function confirmAction(title,text,label,fn){
 modal(title,text,solid('confirm',label));confirmFn=fn;
}
function render(){
 const navtab=view==='admin'?'list':view;
 const home=view==='home';
 const pageTitle=tabs.find(([v])=>v===view)?.[1]||({settings:'Ajustes',admin:'Editar tareas',earn:'Ganar BC',timer:'Cronómetros'}[view]);
 el.top.innerHTML=home?`<h1 class="brand"><img alt="" src="./icon-192.png"><span>Bali <em>Bank</em></span></h1><div class="today">${icon('calendar',16)}${dateLabel(Date.now(),{weekday:'short',day:'numeric',month:'short'}).replaceAll('.','')}</div>${openGear()}`:
 `<button class="round" aria-label="Volver" data-act="back">${icon('back')}</button><h1>${view==='timer'?'Cronómetros':pageTitle}</h1>${view==='settings'?'':openGear()}`;
 el.nav.innerHTML='<div>'+tabs.map(([v,label])=>`<button class="${navtab===v||view==='earn'&&v==='list'?'selected':''}" data-act="nav" data-view="${v}" ${navtab===v||view==='earn'&&v==='list'?'aria-current="page"':''}><span>${icon(v,22)}${v==='timer'&&S.timers.some(Boolean)?`<i>${S.timers.filter(Boolean).length}</i>`:''}</span>${label}</button>`).join('')+'</div>';
 el.main.innerHTML=({home:homeView,list:taskView,earn:taskView,admin:taskView,timer:timerView,settings:settingsView,history:historyView,chart:statsView})[view]();
 tick();
}
function go(v,k){
 hideToast();dismiss();
 if(k!==undefined)pid=k;
 if(v==='list'||v==='earn'||v==='admin'){cat=-1;query='';mode='all'}
 if(v==='history'||v==='chart'){filter=k??-1;logType='all';page=1}
 view=v;render();window.scrollTo(0,0);
}
function homeView(){
 const sum=total(S);
 return `<section class="hero"><img class="island" alt="" src="./island.svg"><div><div class="hero-label">Saldo familiar</div><div class="hero-value ${sum>9999?'big':''}">${coin}<b>${fmt(sum)}</b> <span>BC</span></div><div class="hero-sub">${icon('clock',16)}${duration(sum)}<span> de pantalla</span></div></div></section>
 ${head('Monederos','<span class="rate">1 BC = 1 min</span>')}
 <div class="grid">${everyone.map(wallet).join('')}</div>
 ${head('Últimos movimientos','<button class="link" data-act="nav" data-view="history">Ver todos '+icon('right',16)+'</button>')}
 <div class="panel">${logList(entries().filter(x=>!x.void).slice(0,4))}</div>`;
}
function wallet(k){
 const n=total(S,k),t=S.timers[k];
 return `<article class="card ${pname(k)}">
 <button class="profile" data-act="profile" data-k="${k}">${face(k)}<span class="who"><b>${person(k)}</b>${status(n)}</span>${tag(n)}${icon('right',19)}</button>
 ${t?`<button class="live" data-act="clock" data-k="${k}">${icon(t.start===null?'pause':'timer',16)}${t.start===null?'En pausa':'En curso'} <b data-clock="${k}"></b>${icon('right',16)}</button>`:''}
 <div class="actions">
 <button class="gain" data-act="earn" data-k="${k}">${icon('plus',18)}Ganar</button>
 <button class="spend" data-act="spend" data-k="${k}">${icon('minus',18)}Gastar</button>
 <button class="watch" data-act="clock" data-k="${k}" aria-label="Cronómetro de ${person(k)}">${icon('timer',21)}</button></div></article>`;
}
function profile(k){
 const n=total(S,k);
 modal('Monedero',`<div class="centered">${face(k)}<h2>${person(k)}</h2>${tag(n)} ${status(n)}</div>
 <div class="rows">${row('earn','Ganar BC','plus',k)}${row('spend','Gastar en pantallas','minus',k)}${row('clock','Cronómetro','timer',k)}${row('kidlog','Historial','history',k)}${row('kidstats','Resumen','chart',k)}${row('person','Cambiar nombre o avatar','edit',k)}</div>`,'',pname(k));
}
function kidTabs(sel,all=false,attr='kid'){
 return `<div class="kids ${all?'four':''}">${(all?[-1,...everyone]:everyone).map(k=>`<button class="${k<0?'':pname(k)} ${sel===k?'active':''}" aria-pressed="${sel===k}" data-act="${attr}" data-k="${k}">${k<0?'Todos':face(k)+'<span>'+person(k)+'</span>'}</button>`).join('')}</div>`;
}
const options=(items,selected)=>items.map(([v,t])=>`<option value="${v}" ${v===selected?'selected':''}>${esc(t)}</option>`).join('');
function taskView(){
 const admin=view==='admin';
 return `${admin?solid('newtask',icon('plus',20)+' Nueva tarea'):kidTabs(pid)}
 <div class="task-head">${admin?'<strong>Catálogo</strong>':tag(total(S,pid))}${admin?`<select aria-label="Estado" id="onfilter">${options([['all','Todas'],['on','Activas'],['off','Desactivadas']],mode)}</select>`:`<button class="link" data-act="admin">${icon('edit',16)}Editar tareas</button>`}</div>
 <div class="tools"><label class="search">${icon('search',19)}<input id="query" type="search" autocomplete="off" placeholder="Buscar tarea" value="${esc(query)}" aria-label="Buscar tarea"></label>
 <select id="category" aria-label="Categoría">${options([[-1,'Todas'],...categories.map((c,i)=>[i,c])],cat)}</select></div>
 ${admin?'<p class="admin-help">Toca un nombre para asignar o quitar una tarea. Se guarda al momento. El lápiz permite editar los detalles.</p>':''}
 <div id="results">${taskResults()}</div>`;
}
function matches(t){
 return (cat<0||cat===t.cat)&&(view==='admin'?(mode==='all'||(mode==='on')===t.on):t.on&&t.kids.includes(pid))&&clean(titleOf(t,S)).includes(clean(query));
}
function taskResults(){
 const admin=view==='admin';
 const list=S.tasks.filter(matches),today=day();
 if(!list.length)return empty('Sin tareas','Prueba con otra búsqueda o categoría.','search');
 return categories.map((c,i)=>{
  const rows=list.filter(t=>t.cat===i);if(!rows.length)return '';
  return head(icon(catIcons[i],18)+c,`<span class="rate">${rows.length}</span>`)+`<div class="panel rows">${rows.map(t=>{
   const disabled=!admin&&done(S,pid,t.id,today);
   const amounts=t.variants.filter(v=>admin||!v[2]||v[2].includes(pid)).map(v=>v[1]);
   const prize=amounts.length?Math.min(...amounts)+'–'+Math.max(...amounts):t.bc||'Libre';
   if(admin)return adminRow(t,prize);
   return `<button class="task" data-act="reward" data-id="${t.id}" ${disabled?'disabled':''}>
   <span><b>${esc(titleOf(t,S))}</b>${disabled?'<small>Completada hoy</small>':''}</span>
   ${disabled?icon('check'):`<span class="prize">${coin}${prize}</span>`}</button>`;
  }).join('')}</div>`;
 }).join('');
}
function reward(id){
 const t=S.tasks.find(t=>t.id===id),k=pid;
 const variants=t.variants.map(([txt,bc,kids],i)=>!kids||kids.includes(k)?`<button class="choice" data-act="give" data-id="${id}" data-k="${k}" data-i="${i}">${esc(txt)}${tag(bc)}</button>`:'').join('');
 const custom=!t.bc&&!variants;
 modal('Ganar BC',`<div class="recap">${face(k)}<div><small>${person(k)}</small><h3>${esc(titleOf(t,S))}</h3></div></div>
 ${variants?'<p>Elige la duración total de hoy.</p>'+variants:custom?`<label class="field">Bali Coins<input id="custom" type="number" inputmode="numeric" min="1" max="999999" placeholder="Cantidad"></label><label class="field">Motivo (opcional)<input id="note" maxlength="60"></label>`:`<div class="preview">${tag(total(S,k))}${icon('right')}${tag(total(S,k)+t.bc)}</div>`}
 <p class="hint">Una recompensa al día por esta tarea y perfil.</p>`,variants?'':solid('give',t.bc?'Sumar '+t.bc+' BC':'Sumar BC',`data-id="${id}" data-k="${k}"`),pname(k));
}
function spendView(k){
 const n=total(S,k);
 if(S.timers[k])return confirmAction('Sesión abierta',`<p>Finaliza el cronómetro de ${person(k)} antes de registrar otro consumo.</p>`,'Ver cronómetro',()=>focusTimer(k));
 if(!n)return confirmAction('Sin saldo',`<p>${person(k)} necesita ganar Bali Coins para gastar tiempo de pantalla.</p>`,'Ver tareas',()=>go('earn',k));
 modal('Gastar BC',`<div class="recap">${face(k)}<div><h3>${person(k)}</h3>${tag(n)} · ${duration(n)}</div></div>
 <p>¿Cuántos minutos de pantalla ha usado?</p>
 <div class="quick">${[5,10,15,30,45,60,120].map(v=>`<button data-act="quick" data-n="${v}" ${v>n?'disabled':''}>${v} min</button>`).join('')}<button data-act="quick" data-n="${n}">Todo</button></div>
 <label class="field">Minutos<input id="minutes" inputmode="numeric" type="number" placeholder="Otra cantidad" min="1" max="${n}" data-k="${k}"></label>
 <label class="field">Pantalla (opcional)<input id="device" maxlength="80" placeholder="Tablet, consola, tele…"></label>
 <p id="after" class="hint">1 minuto = 1 BC</p>`,solid('debit','Descontar BC',`data-k="${k}" disabled`),pname(k));
}
function calcSpend(){
 const f=$('#minutes'),n=Number(f.value),b=total(S,+f.dataset.k),ok=Number.isSafeInteger(n)&&n>0&&n<=b;
 $('[data-act="debit"]').disabled=!ok;
 $('[data-act="debit"]').textContent=ok?'Descontar '+n+' BC':'Descontar BC';
 $('#after').textContent=ok?'Quedarán '+(b-n)+' BC · '+duration(b-n):n>b?'El importe supera el saldo.':'Indica un número entero de minutos.';
}
function focusTimer(k){
 go('timer',k);
 requestAnimationFrame(()=>document.getElementById('clock'+k)?.scrollIntoView({block:'center'}));
}
function timerView(){
 return `<div class="grid timers">${everyone.map(k=>{
 const t=S.timers[k],n=total(S,k);
 const action=(act,ico,text,cls='primary')=>`<button class="${cls}" data-act="${act}" data-k="${k}">${icon(ico,17)}${text}</button>`;
 return `<article class="card ${pname(k)}" id="clock${k}">
 <div class="recap">${face(k)}<div><h3>${person(k)}</h3>${t?t.start===null?'En pausa':'En curso':'Disponible'}</div>${tag(n)}</div>
 <div class="readout"><strong data-clock="${k}">00:00:00</strong>
 <small data-cost="${k}">${t?'':n?'Hasta '+duration(n):'Sin saldo'}</small></div>
 ${t?`<div class="duo">${t.start===null?action('resume','play','Seguir','soft'):action('pause','pause','Pausa','soft')}${action('finish','stop','Finalizar')}</div>
 <button class="link cancel" data-act="cancel" data-k="${k}">Cancelar sin gastar</button>`:n?action('start','play','Iniciar'):action('earn','plus','Ganar BC','soft')}</article>`;
 }).join('')}</div>
 <div class="note">${icon('info',19)}<p>Cada minuto iniciado cuesta 1 BC. Al finalizar se descuenta el tiempo usado. El límite es el saldo al iniciar. Si cierras la app, el reloj sigue contando hasta ese límite. Bali Bank no bloquea la pantalla.</p></div>`;
}
function tick(){
 if(!S||updating)return;
 const now=Date.now();
 if(S.timers.some(t=>t&&t.start!==null&&used(t,now)>=t.cap*60000)){
  updating=true;sync().finally(()=>updating=false);return;
 }
 if(currentDay!==day(now)){currentDay=day(now);render();return}
 document.querySelectorAll('[data-clock]').forEach(node=>{
  const k=+node.dataset.clock,t=S.timers[k];if(!t)return;
  node.textContent=digital(used(t,now));
  const subtitle=$('[data-cost="'+k+'"]');
  if(subtitle)subtitle.textContent=charge(t,now)+' BC al finalizar · quedan '+digital(t.cap*60000-used(t,now));
 });
}
function entries(){return S.log.filter(x=>filter<0||view==='home'||x.k===filter).sort((a,b)=>b.time-a.time)}
function logList(rows){
 if(!rows.length)return empty('Sin movimientos','Aquí aparecerán las ganancias y los gastos.','history');
 return rows.map(x=>`<button class="entry ${pname(x.k)} ${x.void?'void':''}" data-act="entry" data-id="${x.id}">${face(x.k)}<span><b>${esc(x.title)}</b><small>${person(x.k)} · ${x.day===day()?'Hoy':dateLabel(x.time,{day:'numeric',month:'short',year:new Date(x.time).getFullYear()===new Date().getFullYear()?undefined:'numeric'})} · ${hour(x.time)}${x.void?' · Anulado':''}</small></span><strong class="${x.bc>0?'pos':'neg'}">${x.bc>0?'+':'−'}${fmt(Math.abs(x.bc))} BC</strong></button>`).join('');
}
function historyView(){
 const rows=entries().filter(x=>logType==='all'||(logType==='void'?x.void:!x.void&&(logType==='earn'?x.bc>0:x.bc<0)));
 return kidTabs(filter,true,'filter')+head('Movimientos',`<select id="logtype" aria-label="Tipo de movimiento">${options([['all','Todos'],['earn','Ganados'],['spend','Gastados'],['void','Anulados']],logType)}</select>`)+`<div class="panel">${logList(rows.slice(0,page*35))}</div>${rows.length>page*35?'<button class="soft more" data-act="more">Ver más</button>':''}`;
}
function showEntry(id){
 const x=S.log.find(x=>x.id===id);
 modal('Movimiento',`<div class="recap">${face(x.k)}<div><h3>${person(x.k)}</h3>${dateLabel(x.time,{dateStyle:'long'})} · ${hour(x.time)}</div></div><h3>${esc(x.title)}</h3>
 <p class="${x.bc>0?'pos':'neg'}">${x.bc>0?'+':''}${x.bc} BC · ${duration(Math.abs(x.bc))}</p>
 <p class="hint">${x.void?'Movimiento anulado. Se conserva solo como referencia.':'Puedes deshacer este movimiento si se ha registrado por error.'}</p>`,x.void?'':solid('undo',icon('undo',18)+'Deshacer movimiento',`data-id="${x.id}"`),pname(x.k));
}
function askUndo(id){
 const x=S.log.find(x=>x.id===id);
 confirmAction('¿Deshacer movimiento?',`<h3>${esc(x.title)}</h3><p>${person(x.k)} · ${x.bc>0?'+':''}${x.bc} BC</p><p class="hint">El movimiento quedará anulado en el historial.</p>`,'Sí, deshacer',()=>save(s=>undo(s,id),()=>{dismiss();toast('Movimiento anulado')}));
}
function statsView(){
 const rows=entries().filter(x=>!x.void);
 const dates=Array.from({length:period},(_,i)=>{const d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()+i-period+1);return d});
 const keys=dates.map(d=>day(d));
 const selected=rows.filter(x=>keys.includes(x.day));
 const plus=selected.reduce((sum,x)=>sum+Math.max(0,x.bc),0),minus=selected.reduce((sum,x)=>sum+Math.max(0,-x.bc),0);
 const b=total(S,filter<0?undefined:filter);
 let balance=b-plus+minus;
 const data=keys.map((key,i)=>{
  const r=selected.filter(x=>x.day===key);
  const a=r.reduce((z,x)=>z+Math.max(0,x.bc),0),c=r.reduce((z,x)=>z+Math.max(0,-x.bc),0);balance+=a-c;
  return {a,c,b:balance,label:dateLabel(dates[i],{day:'numeric',month:'short'}),short:period===7?dateLabel(dates[i],{weekday:'short'}).slice(0,2):dates[i].getDate()};
 });
 const high=Math.max(1,...data.flatMap(x=>[x.a,x.c]));
 const peak=Math.max(1,...data.map(x=>x.b)),low=Math.min(0,...data.map(x=>x.b));
 const points=data.map((x,i)=>[i*292/(period-1)+4,94-85*(x.b-low)/(peak-low)]);
 const path=points.map(p=>p.join(',')).join(' ');
 return kidTabs(filter,true,'filter')+head('Actividad',`<select id="period" aria-label="Periodo">${options([[7,'Últimos 7 días'],[30,'Últimos 30 días']],period)}</select>`)+
 `<div class="panel summary"><div><small>Ganados</small><b class="pos">+${fmt(plus)} BC</b></div><div><small>Gastados</small><b class="neg">−${fmt(minus)} BC</b></div><div><small>Ahorrados</small><b>${fmt(plus-minus)} BC</b></div></div>
 <div class="panels"><div class="panel graph"><h3>Ganancias y gastos</h3><p class="legend"><span class="pos">● Ganados</span><span class="neg">● Gastados</span> · BC</p>
 <div class="bars" aria-label="Ganancias y gastos por día">${data.map((x,i)=>`<div><div class="columns"><i style="height:${95*x.a/high}%"></i><i style="height:${95*x.c/high}%"></i></div><small>${period===7||i%5===0||i===29?x.short:''}</small></div>`).join('')}</div></div>
 <div class="panel graph"><h3>Evolución del saldo</h3><p class="legend">Saldo actual · ${fmt(b)} BC</p>
 <svg class="line" viewBox="0 0 300 100" preserveAspectRatio="none" aria-label="Saldo al final de cada día"><polygon points="4,100 ${path} 296,100" fill="#efe9ff"/><polyline points="${path}" stroke="#7550db" stroke-width="3" vector-effect="non-scaling-stroke" stroke-linejoin="round" fill="none"/>${points.map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="2.6" fill="#7345d7"/>`).join('')}</svg>
 <div class="axis"><span>${data[0].label}</span><span>Hoy</span></div></div></div>
 <details class="panel detail"><summary>Detalle diario en BC</summary><table><thead><tr><th>Día</th><th>Ganados</th><th>Gastos</th><th>Saldo</th></tr></thead><tbody>${data.reverse().map(x=>`<tr><td>${x.label}</td><td>${x.a}</td><td>${x.c}</td><td>${x.b}</td></tr>`).join('')}</tbody></table></details>`;
}
function row(act,label,ico,k){
 return `<button data-act="${act}" ${k===undefined?'':`data-k="${k}" class="${pname(k)}"`}>${ico?icon(ico):face(k)}<span>${label}</span>${icon('right',18)}</button>`;
}
function toggle(prop,label,ico){
 return `<button data-act="toggle" data-prop="${prop}" role="switch" aria-checked="${S[prop]}">${icon(ico)}<span>${label}</span><i class="toggle"></i></button>`;
}
function settingsView(){
 return `<div class="settings"><section>${head('Familia')}<div class="panel rows">${everyone.map(k=>row('person',person(k),null,k)).join('')}${row('admin','Gestionar tareas','list')}</div>
 ${head('Celebraciones')}<div class="panel rows">${toggle('sound','Sonidos','sound')}${toggle('effects','Monedas y confeti','star')}</div></section>
 <section>${head('Copia de seguridad')}<div class="panel rows">${row('export','Descargar copia','down')}${row('import','Restaurar copia','up')}</div>
 <p class="hint">Los datos se guardan en este navegador. Guarda una copia fuera del móvil antes de borrar datos o cambiar de dispositivo.</p>
 ${head('Aplicación')}<div class="panel rows">${installPrompt?row('install','Instalar Bali Bank','down'):''}${row('help','Cómo funciona','info')}</div>
 <p class="hint" id="offline">${esc(offline)}</p><p class="version">Bali Bank · v0.9.1</p></section></div>`;
}
function firstRun(){
 modal('Tu familia',`<p>Escribe los nombres o apodos. Se guardarán solo en este dispositivo.</p>
 ${['Mayor','Mediano','Pequeña'].map((label,k)=>`<label class="field">${label}<input autocomplete="off" id="first${k}" maxlength="18" placeholder="${person(k)}"></label>`).join('')}
 <p class="hint">El tercer perfil incluye las tareas de la pequeña. Puedes cambiar los tres perfiles desde Ajustes.</p>`,solid('setup','Guardar nombres'));
}
function editPerson(k){
 const p=S.kids[k];
 modal('Editar perfil',`<label class="field">Nombre<input id="nickname" autocomplete="off" maxlength="18" value="${esc(p.name)}"></label><h3>Avatar</h3>
 <div class="avatars">${pets.map((name,i)=>`<label><input type="radio" name="pet" value="${i}" ${p.pet===i?'checked':''} aria-label="${name}">${avatar(i)}</label>`).join('')}</div>`,solid('saveperson','Guardar perfil',`data-k="${k}"`),pname(k));
}
function updatePerson(k){
 const name=$('#nickname').value.trim(),pet=+$('input[name=pet]:checked').value;
 save(s=>{
   valid(str(name,18),'Escribe un nombre.');
   valid(!s.kids.some((p,i)=>i!==k&&clean(p.name)===clean(name)),'Ya existe otro perfil con ese nombre.');
   s.kids[k]={name,pet};s.setupNeeded=false;
 },()=>{dismiss();toast('Perfil actualizado')});
}
/* Edición de tareas. El guardado del formulario se gestiona en el propio diálogo. */
function adminRow(t,prize){
 const title=esc(titleOf(t,S));
 return `<article class="management">
 <button type="button" class="task edit-title" data-act="edittask" data-id="${t.id}">
 <span><b>${title}</b>${t.on?'':'<small>Desactivada · pulsa para editar</small>'}</span>
 <span class="prize">${coin}${prize}</span>${icon('edit',17)}</button>
 ${t.on?`<div class="assign" role="group" aria-label="Perfiles de ${title}">${everyone.map(k=>{
  const selected=t.kids.includes(k);
  return `<button type="button" data-act="assign" data-k="${k}" data-id="${t.id}" class="${pname(k)}" aria-pressed="${selected}" aria-label="${person(k)} · ${title}">${icon(selected?'check':'plus',16)}<span>${person(k)}</span></button>`;
 }).join('')}</div>`:''}</article>`;
}
function editTask(id){
 const t=id?S.tasks.find(x=>x.id===id):{id:'',cat:cat<0?0:cat,title:'',kids:everyone,on:true,bc:'',variants:[]};
 if(!t){toast('Vuelve a abrir la tarea desde el catálogo.');return}
 hideToast();confirmFn=null;
 const d=el.modal;
 d.className='task-dialog';
 d.innerHTML=`<form class="sheet" id="taskForm" novalidate autocomplete="off">
 <div class="sheet-top"><h2 id="modalTitle">${id?'Editar tarea':'Nueva tarea'}</h2><button class="round" type="button" aria-label="Cerrar" data-act="close" autofocus>${icon('close')}</button></div>
 <div class="sheet-body">
 <label class="field">Nombre<input name="taskTitle" maxlength="90" value="${esc(titleOf(t,S))}" placeholder="Nombre de la tarea"></label>
 <label class="field">Categoría<select name="taskCategory">${options(categories.map((c,i)=>[i,c]),t.cat)}</select></label>
 ${t.variants.length?`<h3>BC según la duración</h3>${t.variants.map(([label,bc,kids],i)=>`<label class="linefield">${esc(label)}${kids?' · '+kids.map(person).join(', '):''}<input type="number" inputmode="numeric" min="1" max="999999" name="price${i}" value="${bc}"></label>`).join('')}`:`<label class="field">Recompensa en BC<input type="number" name="taskPrice" inputmode="numeric" min="0" max="999999" value="${t.bc}" placeholder="Ej. 15"></label><p class="hint">Escribe 0 para elegir la cantidad al premiar.</p>`}
 <h3>Disponible para</h3><div class="checks">${everyone.map(k=>`<label class="${pname(k)}"><input type="checkbox" name="allowed" value="${k}" ${t.kids.includes(k)?'checked':''}><span>${person(k)}</span></label>`).join('')}</div>
 <label class="on"><input type="checkbox" name="active" ${t.on?'checked':''}>Tarea activa</label>
 <p class="hint">Una vez al día por perfil. Los movimientos anteriores se conservan.</p></div>
 <div class="sheet-foot"><p id="error" role="alert"></p><button class="primary" type="submit">Guardar tarea</button></div>
 </form>`;
 const form=d.querySelector('form');
 const submit=form.querySelector('button[type="submit"]');
 const exit=form.querySelector('[data-act="close"]');
 const note=form.querySelector('#error');
 form.addEventListener('input',()=>{note.textContent=''});
 form.addEventListener('submit',async e=>{
  e.preventDefault();
  if(submit.disabled)return;
  note.textContent='';submit.disabled=exit.disabled=true;
  submit.textContent='Guardando…';
  try{
   const data=new FormData(form);
   const name=String(data.get('taskTitle')||'').trim();
   const fields={
    name, cat:Number(data.get('taskCategory')), on:data.has('active'),
    kids:data.getAll('allowed').map(Number),
    price:data.get('taskPrice'),
    prices:t.variants.map((_,i)=>data.get('price'+i))
   };
   const result=await storeEdit(s=>replaceTask(s,t,fields));
   if(d.contains(form))dismiss();
   toast(savedText(result));
  }catch(err){
   note.textContent=editError(err);
  }finally{
   submit.disabled=exit.disabled=false;submit.textContent='Guardar tarea';
  }
 });
 showPanel();
}
function replaceTask(s,original,fields){
 const index=original.id?s.tasks.findIndex(x=>x.id===original.id):-1;
 valid(!original.id||index>=0,'La tarea ya no existe. Vuelve al catálogo.');
 const previous=index>=0?s.tasks[index]:original;
 valid(JSON.stringify(previous)===JSON.stringify(original),'La tarea se ha modificado en otra ventana. Ciérrala y vuelve a abrirla.');
 const t={...previous,id:original.id||uid(),cat:fields.cat,on:fields.on,kids:fields.kids};
 valid(str(fields.name,90),'Escribe el nombre de la tarea.');
 if(!original.id||fields.name!==titleOf(previous,s)){
  valid(!s.tasks.some(x=>x.id!==t.id&&clean(titleOf(x,s))===clean(fields.name)),'Ya hay una tarea con ese nombre.');
  t.title=fields.name;
 }
 if(!t.on&&!t.kids.length)t.kids=previous.kids.slice();
 valid(t.kids.length,'Elige al menos un perfil o desmarca «Tarea activa».');
 if(t.variants.length){
  t.variants=t.variants.map((v,i)=>{
   const price=Number(fields.prices[i]);
   valid(isAmount(price),'Indica un número entero de BC para cada duración.');
   return [v[0],price,...v.slice(2)];
  });
 }else{
  const price=Number(fields.price);
  valid(fields.price!==null&&String(fields.price).trim()!==''&&(price===0||isAmount(price)),'Escribe una recompensa entera de 0 a 999999 BC.');
  t.bc=price;
 }
 validateTask(t);
 if(index>=0)s.tasks[index]=t;else s.tasks.unshift(t);
 return t;
}
function editError(err){
 if(err?.name==='QuotaExceededError')return 'No hay espacio en el móvil para guardar. Libera espacio sin borrar los datos de Bali Bank.';
 if(err?.name==='Error'&&err.message)return err.message;
 return 'No se pudo confirmar el cambio. Vuelve a abrir Bali Bank e inténtalo de nuevo. ('+(err?.name||'Guardado')+')';
}
function savedText(t){return t.on?'Guardada para '+t.kids.map(k=>S.kids[k].name).join(' · '):'Tarea desactivada'}
let writingTask=false;
async function storeEdit(change){
 valid(!writingTask,'Hay otro cambio en curso. Espera un momento.');
 writingTask=true;
 try{
  const result=await transaction(change,8000);
  const written=result.value;
  valid(result.s.tasks.some(t=>t.id===written.id&&JSON.stringify(t)===JSON.stringify(written)),'No se pudo verificar el cambio. Vuelve a abrir la tarea.');
  accept(result);
  return written;
 }finally{writingTask=false}
}
async function toggleAssignment(b,id,k){
 if(b.disabled)return;
 const add=b.getAttribute('aria-pressed')!=='true';
 const t=S.tasks.find(t=>t.id===id);
 if(!t||!t.on)return;
 if(!add&&t.kids.length===1){editTask(id);error('Para quitarla a todos, desmarca «Tarea activa» y guarda.');return}
 b.disabled=true;
 try{
  const result=await storeEdit(s=>{
   const current=s.tasks.find(t=>t.id===id);
   valid(current?.on&&isKid(k),'Revisa la tarea antes de cambiar el perfil.');
   current.kids=everyone.filter(n=>n===k?add:current.kids.includes(n));
   valid(current.kids.length,'Selecciona un perfil o desactiva la tarea.');
   validateTask(current);return current;
  });
  toast(savedText(result));
 }catch(e){toast(editError(e))}
 finally{b.disabled=false}
}

async function download(){
 try{
  const {s}=await transaction(),copy=backup(s);
  validateBackup(copy.data);
  const a=document.createElement('a');
  const url=URL.createObjectURL(new Blob([JSON.stringify(copy)],{type:'application/json'}));
  a.href=url;a.download='BaliBank-'+day()+'-'+hour(Date.now()).replace(':','')+'.json';
  document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);
  toast('Copia preparada. Guárdala fuera del repositorio.');
 }catch(e){error('No se pudo exportar la copia. '+e.message)}
}
async function readFile(file){
 if(!file)return;
 try{
  const obj=JSON.parse(await file.text());
  valid(obj?.format==='Bali Bank'&&isTime(obj.savedAt));
  pendingFile=validateBackup(obj.data);
  confirmAction('Restaurar copia',`<p>${dateLabel(obj.savedAt,{dateStyle:'long'})} · ${hour(obj.savedAt)} · ${pendingFile.log.length} movimientos</p>
  ${pendingFile.kids.map((p,k)=>`<div class="choice">${esc(p.name)} ${tag(total(pendingFile,k))}</div>`).join('')}
  <p>Se reemplazarán los tres perfiles, las tareas, el historial y los relojes de este móvil. Los relojes de la copia quedarán en pausa.</p>
  <button data-act="export" class="link">${icon('down',17)}Guardar antes una copia actual</button>`,'Reemplazar mis datos',()=>{
   const data=pendingFile;
   return save(s=>{validateBackup(data);Object.assign(s,data)},()=>{pendingFile=null;go('home');toast('Copia restaurada')});
  });
 }catch{pendingFile=null;toast('Copia no válida. Se han conservado los datos.')}
}
function help(){
 modal('Cómo funciona',`<h3>Ganar y gastar</h3><p>Elige Ganar en un monedero y confirma la tarea. Cada perfil puede cobrarla una vez al día, según la fecha del móvil. Si hay varias duraciones, elige el total de hoy. Para corregirlo, deshaz el movimiento y vuelve a premiar.</p>
 <p>1 BC equivale a un minuto de cualquier pantalla. El saldo no caduca. Usa Gastar para descontar minutos o inicia un cronómetro, una sola opción por sesión.</p>
 <h3>Relojes</h3><p>Puedes usar los tres a la vez. Cada minuto iniciado cuenta al finalizar. El reloj sigue en segundo plano, con el saldo inicial como límite. No bloquea dispositivos ni garantiza un aviso si la app está cerrada.</p>
 <h3>Datos locales</h3><p>Guarda la copia JSON en un lugar privado. Incluye los datos de la familia y los relojes en pausa. Quien tenga acceso a esta app en el móvil puede modificar los saldos.</p>
 <h3>Instalación</h3><p>En Chrome para Android, abre el menú y selecciona Instalar. En Safari para iPhone, usa Compartir y Añadir a pantalla de inicio. Comprueba en Ajustes que ya funciona sin conexión.</p>`,solid('close','Entendido'));
}
let soundContext;
function chime(){
 try{
  const ctx=soundContext??=new AudioContext();ctx.resume().catch(()=>{});
  [659,988,1318].forEach((freq,i)=>{
   const a=ctx.createOscillator(),gain=ctx.createGain(),start=ctx.currentTime+i*.088;
   a.type='sine';a.frequency.value=freq;gain.gain.setValueAtTime(.001,start);gain.gain.exponentialRampToValueAtTime(.08,start+.012);gain.gain.exponentialRampToValueAtTime(.001,start+.29);
   a.connect(gain);gain.connect(ctx.destination);a.start(start);a.stop(start+.31);
  });
 }catch{}
}
function celebrate(x){
 if(S.sound)chime();
 if(!S.effects||!Element.prototype.animate||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const b=total(S,x.k),milestone=Math.floor(b/60)>Math.floor((b-x.bc)/60);
 const fx=$('#fx');fx.innerHTML='';
 for(let i=0;i<(milestone?43:9);i++){
  const item=document.createElement('i');
  if(i<9)item.innerHTML=coin;
  else item.style.background=['#f45c87','#14c3a0','#fbd051','#9866ef'][i%4];
  fx.append(item);
  const dx=(Math.random()-.5)*Math.min(700,innerWidth)*1.3,dy=60+Math.random()*180;
  setTimeout(()=>item.remove(),1750);
  item.animate([{transform:'scale(.1)'},{transform:`translate(${dx*.55}px,-${dy}px) rotate(${dx}deg)`,opacity:1,offset:.46},{transform:`translate(${dx}px,40vh) rotate(360deg)`,opacity:0}],{duration:880+Math.random()*500,easing:'ease-out'}).onfinish=()=>item.remove();
 }
}
function accept({s,update,auto}){
 S=s;
 if(update&&channel){
  try{channel.postMessage('refresh')}catch{channel=null}
 }
 render();
 if(auto.length)toast('Tiempo agotado · '+auto.map(x=>s.kids[x.k].name).join(', '));
}
async function sync(){
 try{accept(await transaction())}catch(e){error(e.message)}
}
// Solo se bloquea el control que ha iniciado la operación.
let sourceButton=null;
const pendingPanels=new WeakSet();
async function save(fn,after){
 const source=sourceButton;
 const panel=el.modal.open?el.modal.firstElementChild:null;
 if(panel&&pendingPanels.has(panel)){error('Este cambio ya se está guardando.');return}
 if(panel)pendingPanels.add(panel);
 const label=source?.innerHTML;
 if(source){
  source.disabled=true;source.setAttribute('aria-busy','true');
  if(panel)source.textContent='Guardando…';
 }
 try{
  const result=await transaction(fn);
  accept(result);
  if(panel&&!panel.isConnected){
   toast('Movimiento o cambio guardado.');return;
  }
  if(after)after(result.value);
 }catch(e){error(editError(e))}
 finally{
  if(panel)pendingPanels.delete(panel);
  if(source?.isConnected){
   source.disabled=false;source.removeAttribute('aria-busy');
   if(panel)source.innerHTML=label;
  }
 }
}

function action(b){
 const {act,id,i,prop}=b.dataset,k=+b.dataset.k;
 switch(act){
 case 'nav':return go(b.dataset.view);
 case 'back':return go(view==='admin'?'list':'home');
 case 'settings':case 'admin':return go(act);
 case 'help':return help();
 case 'close':return dismiss();
 case 'confirm':return confirmFn?.();
 case 'profile':return profile(k);
 case 'kidlog':return go('history',k);
 case 'kidstats':return go('chart',k);
 case 'kid':pid=k;render();return;
 case 'filter':filter=k;page=1;render();return;
 case 'earn':return go('earn',k);
 case 'reward':return reward(id);
 case 'give':{
  const amount=Number($('#custom')?.value),note=$('#note')?.value.trim();
  return save(s=>earn(s,k,id,+i,amount,note),x=>{
   const returnHome=view==='earn';dismiss();if(returnHome)go('home');
   toast(S.kids[k].name+' · +'+x.bc+' BC',x.id);celebrate(x);
  });
 }
 case 'spend':return spendView(k);
 case 'quick':$('#minutes').value=b.dataset.n;calcSpend();return;
 case 'debit':{
  const n=+$('#minutes').value,note=$('#device').value;
  return save(s=>spend(s,k,n,note),x=>{dismiss();toast(S.kids[k].name+' · −'+n+' BC',x.id)});
 }
 case 'clock':return focusTimer(k);
 case 'start':case 'pause':case 'resume':case 'finish':
  return save(s=>timerOp(s,k,act),x=>{if(x)toast(S.kids[k].name+' · −'+Math.abs(x.bc)+' BC',x.id)});
 case 'cancel':return confirmAction('¿Cancelar sesión?',`<p>${person(k)} conservará el saldo. Se descartará el tiempo contabilizado en esta sesión.</p>`,'Cancelar sin gastar',()=>save(s=>timerOp(s,k,'cancel'),()=>{dismiss();toast('Sesión cancelada')}));
 case 'more':page++;render();return;
 case 'entry':return showEntry(id);
 case 'undo':return askUndo(id);
 case 'setup':{
  const names=everyone.map(i=>$('#first'+i).value.trim());
  if(!namesOK(names))return error('Escribe tres nombres distintos.');
  return save(s=>{s.kids.forEach((p,i)=>p.name=names[i]);s.setupNeeded=false},()=>{dismiss();toast('Monederos preparados')});
 }
 case 'person':return editPerson(k);
 case 'saveperson':return updatePerson(k);
 case 'edittask':return editTask(id);
 case 'newtask':return editTask();
 case 'assign':return toggleAssignment(b,id,k);
 case 'toggle':return save(s=>s[prop]=!s[prop],()=>{if(prop==='sound'&&S.sound)chime()});
 case 'export':return download();
 case 'import':$('#file').click();return;
 case 'install':if(installPrompt){installPrompt.prompt();installPrompt=null;render()}return;
 }
}
function activateControl(e){
 if(e.target===el.modal){dismiss();return}
 const b=e.target.closest('button[data-act]');
 if(!b||b.disabled||(el.modal.open&&!el.modal.contains(b)))return;
 try{
  sourceButton=b;
  const result=action(b);
  if(result?.catch)result.catch(err=>error(editError(err)));
 }catch(err){error(editError(err))}finally{sourceButton=null}
}
for(const area of [el.top,el.nav,el.main,el.modal,el.toast])area.addEventListener('click',activateControl);
document.addEventListener('input',e=>{
 if(e.target.id==='query'){query=e.target.value;$('#results').innerHTML=taskResults()}
 if(e.target.id==='minutes')calcSpend();
});
document.addEventListener('change',e=>{
 const v=e.target.value;
 switch(e.target.id){
  case 'category':cat=+v;$('#results').innerHTML=taskResults();break;
  case 'onfilter':mode=v;$('#results').innerHTML=taskResults();break;
  case 'logtype':logType=v;page=1;render();break;
  case 'period':period=+v;render();break;
  case 'file':readFile(e.target.files[0]);e.target.value='';break;
 }
});
function updateOffline(msg){
 offline=msg;if($('#offline'))$('#offline').textContent=msg;
}
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e;if(S&&view==='settings')render()});
window.addEventListener('appinstalled',()=>{installPrompt=null;if(S&&view==='settings')render()});
async function prepareOffline(){
 if(!('serviceWorker' in navigator))return updateOffline('Sin modo offline. Abre la app desde GitHub Pages por HTTPS.');
 try{
  const registration=await navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'});
  if(navigator.onLine)registration.update().catch(()=>{});
  await navigator.serviceWorker.ready;
  updateOffline('Lista para usar sin conexión.');
 }catch{updateOffline('No se pudo preparar el modo sin conexión. Comprueba Internet y vuelve a abrir la app.')}
}
(async()=>{
 if(location.protocol==='file:'){
  el.main.innerHTML=empty('Abre Bali Bank desde GitHub Pages','Sube los archivos descomprimidos siguiendo el README y abre la dirección HTTPS.','info');return;
 }
 prepareOffline();
 try{
  const fresh=await openBank();
  if(fresh)await loadNames();
  if('BroadcastChannel' in window){channel=new BroadcastChannel(dbName);channel.onmessage=sync}
  accept(await transaction());
  if(S.setupNeeded)firstRun();
  setInterval(tick,500);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)sync()});
  window.addEventListener('pageshow',e=>{if(e.persisted)sync()});
 }catch(e){
  console.error(e);
  el.main.innerHTML=empty('No se pudieron abrir los monederos','Comprueba que el navegador permite guardar datos y vuelve a abrir la aplicación.','info');
 }
})();
