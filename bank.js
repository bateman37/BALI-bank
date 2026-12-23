'use strict';
const categories = ['Casa','Familia','Aprender','Crear','Especiales'];
const catIcons = ['home','heart','book','sun','star'];
const everyone=[0,1,2], older=[0,1], little=[2];
const pathKey = new URL('./',location.href).pathname;
const dbName='bali-bank:'+pathKey;
const uid=()=>crypto.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36).slice(2);
const digits=n=>String(n).padStart(2,'0');
function day(time=Date.now()){
 const d=new Date(time);
 return d.getFullYear()+'-'+digits(d.getMonth()+1)+'-'+digits(d.getDate());
}
let setupNeeded=true;
let defaultNames=['Estrella','Rayo','Luna'];
function namesOK(a){
 return Array.isArray(a)&&a.length===3&&a.every(n=>str(n,18))&&new Set(a.map(n=>n.trim().toLowerCase())).size===3;
}
async function loadNames(){
 try{
  const res=await fetch('./nombres.json',{cache:'no-store'});
  if(!res.ok)return false;
  const names=await res.json();
  if(!namesOK(names))return false;
  defaultNames=names.map(n=>n.trim());setupNeeded=false;return true;
 }catch{return false}
}
function initial(){
 const tasks=[];
 function section(cat,rows){
   rows.forEach(([title,bc,kids=everyone,variants=[]])=>tasks.push({id:'b'+tasks.length,title,cat,bc,kids:[...kids],variants,on:true}));
 }
 section(0,[
 ['Vaciar el lavavajillas',20],['Fregar los platos',15],['Hacer una cama',5],['Poner la mesa',5],['Recoger la mesa',5],['Llenar el lavavajillas',10],
 ['Cambiar las bolsas de basura de los baños',5],['Dejar la cocina recogida del todo',20],['Barrer el comedor',10],['Pasar la aspiradora por toda la casa',25],
 ['Limpiar el polvo del comedor',10],['Limpiar el baño',20,older],['Doblar y repartir la ropa',15],['Ayudar a guardar la compra',10],['Ayudar a preparar la cena',10],
 ['Emparejar los calcetines',10,little],['Clasificar la ropa por personas',10,little],['Colocar los zapatos de la familia',5,little],['Ayudar a preparar el desayuno',10,little],
 ['Colocar los cojines y las mantas del sofá',5,little],['Limpiar la mesa después de comer',5,little],
 ['Limpiar los espejos',10],['Limpiar las puertas',15],['Ordenar el cajón de los cubiertos',10,older],['Ordenar la nevera con un adulto',15],
 ['Preparar el desayuno para todos',20,older],['Preparar la merienda para los hermanos',10],['Limpiar las zapatillas',10]]);
 section(1,[
 ['Jugar con {3}',0,older,[['30 min',15],['1 hora',30]]],['Leerle un cuento a {3}',10,older],['Preparar una manualidad con {3}',20,older],
 ['Enseñarle algo nuevo a {3}',15,older],['Ayudar a un hermano con los deberes',15],['Preparar un juego de mesa para todos',10],
 ['Organizar una actividad familiar',20],['Preparar una búsqueda del tesoro',30],['Preparar un escape room familiar',45],
 ['Ayudar a los yayos',20],['Preparar una sorpresa para alguien de la familia',15],['Organizar una competición en la que participemos todos',20],
 ['Hacer una excursión familiar',30],['Preparar un trivial sobre la familia',25]]);
 section(2,[
 ['Leer',0,everyone,[['15 min',10,[2]],['30 min',15],['1 hora',30]]],['Terminar un libro y contar de qué trata',30],['Practicar inglés 20 minutos',10],
 ['Hacer ejercicios extra de matemáticas',10,older],['Escribir un cuento',20],['Aprender una receta nueva',15],
 ['Investigar un tema y explicarlo en familia',20],['Aprender una habilidad nueva y demostrarla',30],['Completar un reto de lógica',10],
 ['Practicar la escritura 15 minutos',10,little],['Practicar sumas y restas',10,little],['Aprender cinco palabras en inglés',10,little],
 ['Inventar un cuento y contarlo',10,little],['Aprender a hacer una tarea de los padres',20]]);
 section(3,[['Hacer un dibujo elaborado',10],['Hacer una manualidad',15],['Crear una construcción original con LEGO',15],
 ['Inventar un juego de mesa',30],['Crear un cómic',25],['Preparar un concurso de preguntas',25],['Hacer un dibujo para los yayos',10,little],['Crear adornos para una fiesta',15]]);
 section(4,[['Tener iniciativa sin que se lo pidamos',5],['Ayudar por iniciativa propia',10],['Resolver un conflicto entre hermanos de forma ejemplar',10],
 ['Hacer un esfuerzo extraordinario',15],['Cumplir las responsabilidades de toda la semana',30],['Completar un reto especial familiar',45],['Premio personalizado',0]]);
 return {schema:1,setupNeeded,kids:defaultNames.map((name,pet)=>({name,pet})),tasks,log:[],timers:[null,null,null],sound:false,effects:true};
}
const titleOf=(task,s)=>task.title.replaceAll('{3}',()=>s.kids[2].name);
const total=(s,k)=>s.log.reduce((z,x)=>z+((k===undefined||k===x.k)&&!x.void?x.bc:0),0);
const done=(s,k,id,date=day())=>s.log.some(x=>x.k===k&&x.task===id&&!x.void&&x.day===date);
const used=(timer,now=Date.now())=>Math.min(timer.cap*60000,timer.elapsed+(timer.start===null?0:Math.max(now-timer.start,0)));
const charge=(timer,now)=>Math.ceil(used(timer,now)/60000);
const valid=(v,msg='La copia está incompleta o tiene datos incompatibles.')=>{if(!v)throw Error(msg)};
const isAmount=n=>Number.isSafeInteger(n)&&n>0&&n<=999999;
const isKid=n=>everyone.includes(n);
const str=(v,max=128)=>typeof v==='string'&&v.trim().length>0&&v.length<=max;
const isTime=t=>Number.isSafeInteger(t)&&t>=0&&t<8640000000000000;
const isId=id=>str(id,72)&&/^[A-Za-z0-9-]+$/.test(id);
function validateTask(t) {
 valid(isId(t.id)&&str(t.title,90)&&typeof t.on==='boolean'&&Number.isInteger(t.cat)&&!!categories[t.cat]);
 valid(Array.isArray(t.kids)&&t.kids.length&&t.kids.every(isKid)&&new Set(t.kids).size===t.kids.length);
 valid(t.bc===0||isAmount(t.bc));
 valid(Array.isArray(t.variants)&&t.variants.length<=10);
 for(const v of t.variants)valid(Array.isArray(v)&&str(v[0],26)&&isAmount(v[1])&&(!v[2]||(Array.isArray(v[2])&&v[2].every(isKid))));
}
function validateBackup(s) {
 valid(s&&s.schema===1&&typeof s.sound==='boolean'&&typeof s.effects==='boolean'&&Array.isArray(s.kids)&&s.kids.length===3);
 for(const p of s.kids)valid(str(p.name,18)&&Number.isInteger(p.pet)&&p.pet>=0&&p.pet<8);
 valid(Array.isArray(s.tasks)&&s.tasks.length>0&&Array.isArray(s.log)&&Array.isArray(s.timers)&&s.timers.length===3);
 const tid=new Set(),ids=new Set(),days=new Set();
 for(const t of s.tasks){validateTask(t); valid(!tid.has(t.id));tid.add(t.id)}
 for(const x of s.log) {
  valid(isId(x.id)&&!ids.has(x.id)&&isKid(x.k)&&isTime(x.time)&&/^\d{4}-\d{2}-\d{2}$/.test(x.day)&&str(x.title,180)&&Number.isSafeInteger(x.bc)&&x.bc!==0&&typeof x.void==='boolean');
  ids.add(x.id);
  if(x.bc>0){
    valid(tid.has(x.task)&&isAmount(x.bc)&&x.type==='earn');
    if(!x.void){const key=x.day+'/'+x.k+'/'+x.task;valid(!days.has(key));days.add(key)}
  }else valid((x.type==='spend'||x.type==='timer')&&x.task===null);
 }
 everyone.forEach(k=>{
  const t=s.timers[k],b=total(s,k);valid(Number.isSafeInteger(b)&&b>=0);
  if(t!==null)valid(isTime(t.elapsed)&&t.elapsed<t.cap*60000&&t.start===null&&Number.isSafeInteger(t.cap)&&t.cap>0&&t.cap<=b);
 });
 return s;
}
function post(s,k,bc,title,type,task=null,time=Date.now()){
 valid(isKid(k)&&Number.isSafeInteger(bc)&&bc!==0&&total(s,k)+bc>=0,'Saldo insuficiente.');
 const row={id:uid(),k,bc,title,type,task,day:day(time),time,void:false};
 s.log.push(row);return row;
}
function earn(s,k,id,variant,custom,note=''){
 const t=s.tasks.find(t=>t.id===id);
 valid(t?.on&&t.kids.includes(k),'La tarea no está disponible.');
 valid(!done(s,k,id),'Esta tarea ya se ha premiado hoy.');
 let title=titleOf(t,s),bc=t.bc;
 if(t.variants.length){
  const v=t.variants[variant]; valid(v&&(!v[2]||v[2].includes(k)),'Elige una duración válida.');
  title+=' · '+v[0];bc=v[1];
 }else if(!bc){bc=custom;if(note)title+=' · '+note.slice(0,60)}
 valid(isAmount(bc),'Introduce una cantidad entera de BC.');
 return post(s,k,bc,title,'earn',id);
}
function spend(s,k,n,note){
 valid(!s.timers[k],'Finaliza primero el cronómetro.');
 valid(Number.isSafeInteger(n)&&n>0,'Introduce los minutos.');
 return post(s,k,-n,note?.trim().slice(0,80)||'Tiempo de pantalla','spend');
}
function undo(s,id){
 const x=s.log.find(t=>t.id===id);
 valid(x&&!x.void,'El movimiento ya no está disponible.');
 const b=total(s,x.k)-x.bc;
 valid(b>=0,'Esta recompensa ya se ha gastado. Revisa primero los consumos.');
 valid(!s.timers[x.k]||b>=s.timers[x.k].cap,'Finaliza primero el cronómetro de este perfil.');
 x.void=true;x.voidAt=Date.now();return x;
}
function timerOp(s,k,op,now=Date.now()){
 const t=s.timers[k];
 if(op==='start'){
  const cap=total(s,k);valid(!t&&cap>0,'Hace falta saldo para iniciar el cronómetro.');
  s.timers[k]={cap,elapsed:0,start:now};return;
 }
 valid(t,'La sesión ya ha terminado.');
 if(op==='pause'){t.elapsed=used(t,now);t.start=null}
 if(op==='resume'&&t.start===null)t.start=now;
 if(op==='cancel')s.timers[k]=null;
 if(op==='finish'){
  const bc=charge(t,now);
  s.timers[k]=null;
  if(bc)return post(s,k,-bc,'Sesión de pantalla','timer',null,now);
 }
}
function settle(s,now=Date.now()){
 const settled=[];
 s.timers.forEach((t,k)=>{
  if(t&&t.start!==null&&used(t,now)>=t.cap*60000){
    const end=t.start+t.cap*60000-t.elapsed;
    settled.push(timerOp(s,k,'finish',end));
  }
 });return settled;
}
function backup(s,now=Date.now()){
 const copy=JSON.parse(JSON.stringify(s));settle(copy,now);
 copy.timers.forEach(t=>{if(t){t.elapsed=used(t,now);t.start=null}});
 return {format:'Bali Bank',version:'0.9.1',savedAt:now,data:copy};
}
/* IndexedDB serializa las escrituras. Nunca se reintenta automáticamente un cobro. */
let db,opening;
function openBank(){
 if(db)return Promise.resolve(false);
 if(opening)return opening;
 opening=new Promise((resolve,reject)=>{
  const req=indexedDB.open(dbName,1);
  let fresh=false,expired=false;
  const guard=setTimeout(()=>{
   expired=true;
   reject(Error('El almacenamiento no responde. Cierra las demás pestañas de Bali Bank y vuelve a abrir la app.'));
  },8000);
  req.onupgradeneeded=()=>{req.result.createObjectStore('bank');fresh=true};
  req.onsuccess=()=>{
   clearTimeout(guard);
   const connection=req.result;
   if(expired){connection.close();return}
   db=connection;
   const detach=()=>{if(db===connection)db=null};
   connection.onclose=detach;
   connection.onversionchange=()=>{connection.close();detach()};
   resolve(fresh);
  };
  req.onerror=()=>{clearTimeout(guard);reject(req.error)};
 }).finally(()=>{opening=null});
 return opening;
}
async function transaction(change,deadline=8000){
 await openBank();
 const connection=db;
 return new Promise((resolve,reject)=>{
  let tx,s,value,err,update,auto,finished=false;
  const stop=reason=>{if(finished)return;finished=true;clearTimeout(watch);reject(reason)};
  function disconnect(){
   if(connection===db)db=null;
   try{connection.close()}catch{}
  }
  const watch=setTimeout(()=>{
   if(finished)return;
   try{tx.abort()}catch{}
   disconnect();
   stop(Error('No se pudo confirmar el guardado. Cierra esta ventana y revisa el saldo o la tarea antes de repetir.'));
  },deadline);
  try{
   tx=connection.transaction('bank','readwrite');
   const bank=tx.objectStore('bank');
   const r=bank.get('state');
   r.onsuccess=()=>{
    if(finished)return;
    try{
     s=r.result||initial();auto=settle(s);
     if(change)value=change(s);
     update=!!(change||!r.result||auto.length);
     if(update){
      bank.put(s,'state');
      if(change){
       const verify=bank.get('state');
       verify.onsuccess=()=>{s=verify.result};
      }
     }
    }catch(e){err=e;tx.abort()}
   };
   tx.oncomplete=()=>{
    if(finished)return;
    finished=true;clearTimeout(watch);
    resolve({s,value,update,auto});
   };
   tx.onabort=()=>{
    if(finished)return;
    if(!err)disconnect();
    stop(err||Error(tx.error?.name==='QuotaExceededError'?'No hay espacio en el móvil para guardar. Libera espacio sin borrar los datos de Bali Bank.':'No se pudo guardar. Vuelve a abrir la app sin borrar sus datos.'));
   };
  }catch(e){disconnect();stop(Error('Se interrumpió la conexión con los datos del móvil. Vuelve a intentarlo.'))}
 });
}
