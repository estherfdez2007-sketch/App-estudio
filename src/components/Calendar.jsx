import {useState} from 'react';
import {rows,put,uid} from '../store';
import {ask} from './Confirm';
import {iso,plus,active,archived,expected,studied,real,num} from '../logic';
export default function Calendar({db,allSubjects,all}){
 const [sel,setSel]=useState(iso());
 const visible=(s,d)=>all||(!archived(s)&&active(s,d));
 const allDays=rows(db,'days');
 const days=allDays.filter(x=>allSubjects.some(s=>s.id===x.subjectId&&visible(s,x.date)));
 const first=sel.slice(0,8)+'01';
 const offset=(new Date(first+'T12:00').getDay()+6)%7;
 const month=Array.from({length:31},(_,i)=>plus(first,i)).filter(d=>d.slice(0,7)===sel.slice(0,7));
 const badge=d=>{
  const l=days.filter(x=>x.date===d);
  const hasExam=allSubjects.some(s=>s.exam===d&&(all||!archived(s)));
  return (hasExam?'📝':'')+(studied(db,d)?'🔥':d<iso()&&l.some(x=>num(x.expected)>0)?'✖':'')+(l.length&&l.every(x=>!num(x.expected))?'🌴':'');
 };
 const list=allSubjects.filter(s=>visible(s,sel));
 return <>
  <div className="card">
   <input type="month" value={sel.slice(0,7)} onChange={e=>e.target.value&&setSel(e.target.value+'-01')}/>
   {allSubjects.some(s=>s.state==='pendiente_nota')&&<span className="ml-2 text-orange-600">Nota pendiente</span>}
   <div className="mt-2 grid grid-cols-7 gap-1">
    {Array.from({length:offset},(_,i)=><span key={i}/>)}
    {month.map(d=><button key={d} className={'h-14 text-sm '+(d===sel?'!border-blue-600 !border-2':'')} onClick={()=>setSel(d)}>{+d.slice(8)}<div className="text-xs">{badge(d)}</div></button>)}
   </div>
  </div>
  {list.map(s=><Day key={sel+'_'+s.id} db={db} date={sel} s={s}/>)}
  {!list.length&&<div className="card text-sm text-gray-500">No hay asignaturas activas para este día (activa "Ver todas" arriba para ver hibernadas o archivadas).</div>}
 </>;
}
function Day({db,date,s}){
 const id=date+'_'+s.id;
 const x=rows(db,'days').find(r=>r.id===id)||{};
 const save=d=>put('days',id,{date,subjectId:s.id,...d});
 const add=(e,table,data)=>{
  e.preventDefault();
  const v=e.target.t.value.trim();
  if(v){put(table,uid(),{subjectId:s.id,...data,text:v});e.target.reset()}
 };
 const expVal=expected(s,{...x,date});
 return <div className="card border-l-4" style={{borderColor:s.color}}>
  <b>{s.name}</b> <small>{x.plan}</small>{!active(s,date)&&<small> ({s.state==='aprobada'?'archivada':'hibernada'})</small>}
  {x.id&&<button className="float-right text-xs" onClick={()=>ask('¿Borrar este día? Puede afectar a la racha.',()=>put('days',id,{},true))}>Borrar día</button>}
  <input className="my-1 w-full" defaultValue={x.goal||''} key={(x.id||'new')+'-g-'+(x.goal||'')} placeholder="Meta del día" onBlur={e=>save({goal:e.target.value})}/>
  <div className="flex flex-wrap gap-2 text-sm">
   <label>Previstas <input className="w-16" inputMode="decimal" key={(x.id||'new')+'-e-'+expVal} defaultValue={expVal} disabled={date>iso()&&!active(s,date)} onBlur={e=>{const v=num(e.target.value);if(v!==expVal)save({expected:v})}}/></label>
   <label>Reales a mano <input className="w-16" inputMode="decimal" key={(x.id||'new')+'-m-'+(x.manual||0)} defaultValue={x.manual||0} onBlur={e=>{const v=num(e.target.value);if(v!==(x.manual||0))save({manual:v})}}/></label>
   <span>Reales: {real(db,date,s.id).toFixed(2)} h</span>
   <label><input type="checkbox" checked={!!x.done} onChange={e=>save({done:e.target.checked})}/> Hecho</label>
  </div>
  {rows(db,'subtasks').filter(t=>t.date===date&&t.subjectId===s.id).map(t=><div key={t.id} className="flex gap-2 py-1">
   <input type="checkbox" checked={!!t.done} onChange={e=>put('subtasks',t.id,{done:e.target.checked})}/>
   <input className="flex-1" key={t.id+'-'+(t.text||'')} defaultValue={t.text||''} onBlur={e=>put('subtasks',t.id,{text:e.target.value})}/>
   <button onClick={()=>ask('¿Borrar la subtarea?',()=>put('subtasks',t.id,{},true))}>✕</button>
  </div>)}
  <form className="mt-1" onSubmit={e=>add(e,'subtasks',{date})}><input name="t" placeholder="Nueva subtarea"/> <button>Añadir</button></form>
  <form className="mt-1" onSubmit={e=>add(e,'mistakes',{})}><input name="t" placeholder="Fallo o trampa"/> <button>Registrar</button></form>
 </div>;
}
