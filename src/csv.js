import {rows,put,uid,getDb} from './store';
import {real,num} from './logic';
const H=['tipo','fecha','asignatura','texto','plan','nota','previstas','reales','hecho','estado','prioridad'];
const TYPES={dia:'days',subtarea:'subtasks',tema:'topics',fallo:'mistakes'};
export function exportCSV(){
 const db=getDb(),names=Object.fromEntries(Object.values(db.subjects).map(r=>[r.id,r.data.name])),days=rows(db,'days');
 const keys=new Set([...days,...rows(db,'pomodoros')].map(x=>x.date+'_'+x.subjectId));
 const out=[...keys].sort().map(k=>{const [fecha,...r]=k.split('_'),sid=r.join('_'),x=days.find(d=>d.id===k)||{};return{tipo:'dia',fecha,asignatura:names[sid],texto:x.goal,plan:x.plan,nota:x.note,previstas:x.expected||0,reales:+real(db,fecha,sid).toFixed(2),hecho:x.done?'S':'N'}});
 for(const [tipo,t] of Object.entries(TYPES))if(tipo!=='dia')for(const x of rows(db,t))out.push({tipo,fecha:x.date||x.review,asignatura:names[x.subjectId],texto:x.text||x.name,hecho:t==='subtasks'?(x.done?'S':'N'):'',estado:x.status,prioridad:x.priority});
 const q=v=>'"'+String(v??'').replace(/^[=+@-]/,"'$&").replace(/"/g,'""')+'"';
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+[H,...out.map(o=>H.map(h=>o[h]))].map(r=>r.map(q).join(';')).join('\r\n')],{type:'text/csv'}));a.download='estudio.csv';a.click();
}
function parse(text){
 text=text.replace(/^\ufeff/,'');const sep=text.split('\n')[0].includes(';')?';':',';
 const out=[[]];let v='',q=false;
 for(let i=0;i<text.length;i++){const c=text[i];
  if(q){if(c!=='"')v+=c;else if(text[i+1]==='"'){v+='"';i++}else q=false}
  else if(c==='"')q=true;else if(c===sep){out.at(-1).push(v);v=''}else if(c==='\n'){out.at(-1).push(v);v='';out.push([])}else if(c!=='\r')v+=c}
 out.at(-1).push(v);return out.filter(r=>r.some(Boolean));
}
export function preview(text){
 const [head,...body]=parse(text),h=head.map(x=>x.trim().toLowerCase());
 if(!['tipo','asignatura','texto'].every(x=>h.includes(x)))throw Error('Faltan columnas: tipo, asignatura, texto (usa el formato de Exportar CSV)');
 const db=getDb(),subs=rows(db,'subjects');
 return body.map((r,i)=>{
  const o=Object.fromEntries(h.map((k,j)=>[k,(r[j]??'').trim()])),table=TYPES[o.tipo],name=o.asignatura;
  const bad=!table?'tipo no válido':!name?'sin asignatura':(o.tipo==='dia'||o.tipo==='subtarea')&&!/^\d{4}-\d{2}-\d{2}$/.test(o.fecha)?'fecha no válida (AAAA-MM-DD)':['previstas','reales'].some(k=>o[k]&&!(Number(o[k].replace(',','.'))>=0))?'horas no válidas':table!=='days'&&!o.texto?'sin texto':'';
  if(bad)return{line:i+2,o,state:'error: '+bad};
  const sid=subs.find(s=>s.name.toLowerCase()===name.toLowerCase())?.id;
  const old=sid&&rows(db,table).find(x=>x.subjectId===sid&&(table==='days'?x.date===o.fecha:(x.text||x.name)===o.texto&&(table!=='subtasks'||x.date===o.fecha)));
  const done=o.hecho.toUpperCase()==='S';
  const same=old&&(table==='days'?(old.goal||'')===o.texto&&num(old.expected)===num(o.previstas)&&!!old.done===done&&Math.abs(real(db,o.fecha,sid)-num(o.reales))<.01:table==='subtasks'?!!old.done===done:table!=='topics'||(old.status===o.estado&&old.priority===o.prioridad));
  return{line:i+2,o,table,old,state:!old?'nueva':same?'igual':'conflicto'};
 });
}
export function apply(list,overwrite){
 const made={};
 for(const {o,table,old,state} of list){
  if(!(state==='nueva'||(state==='conflicto'&&overwrite)))continue;
  const key=o.asignatura.toLowerCase();let sid=rows(getDb(),'subjects').find(s=>s.name.toLowerCase()===key)?.id||made[key];
  if(!sid){sid=made[key]=uid();put('subjects',sid,{name:o.asignatura,color:'#af52de',term:'C1',state:'activa'})}
  const done=o.hecho.toUpperCase()==='S';
  if(table==='days'){const pomo=rows(getDb(),'pomodoros').filter(p=>p.date===o.fecha&&p.subjectId===sid).reduce((n,p)=>n+p.minutes/60,0);
   put(table,o.fecha+'_'+sid,{date:o.fecha,subjectId:sid,goal:o.texto,plan:o.plan,note:o.nota,expected:num(o.previstas),manual:Math.max(0,num(o.reales)-pomo),done})}
  else put(table,old?.id||uid(),{subjectId:sid,...(table==='subtasks'?{date:o.fecha,text:o.texto,done}:table==='topics'?{name:o.texto,status:o.estado||'Pendiente',priority:o.prioridad||'Media',review:o.fecha}:{text:o.texto})});
 }
}
