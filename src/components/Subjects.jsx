import {rows,put,uid} from '../store';
import {iso,archived,active} from '../logic';
import {ask} from './Confirm';
export default function Subjects({db,subjects}){
 const add=(e,table,data)=>{e.preventDefault();const v=e.target.n.value.trim();if(v){put(table,uid(),{...data,name:v});e.target.reset()}};
 const sel=(t,x,k,opts)=><select value={x[k]||opts[0]} onChange={e=>put(t,x.id,{[k]:e.target.value})}>{opts.map(o=><option key={o}>{o}</option>)}</select>;
 const del=(t,id,what)=><button aria-label="Borrar" onClick={()=>ask(`¿Borrar ${what}?`,()=>put(t,id,{},true))}>✕</button>;
 const state=(s,v)=>{if(v==='aprobada'&&!(s.grade>=5))return alert('Para aprobar, registra antes una nota de 5 o más en el cierre de examen.');put('subjects',s.id,{state:v,...(v==='aprobada'&&{closedAt:iso()})})};
 const windowAdd=(e,s)=>{e.preventDefault();const v=Object.fromEntries(new FormData(e.target));if(v.desde>v.hasta)return alert('"Desde" debe ser anterior o igual a "hasta"');const cur=Array.isArray(s.ventanasEstudio)?s.ventanasEstudio:[];put('subjects',s.id,{ventanasEstudio:[...cur,v]});e.target.reset()};
 return <>{subjects.map(s=><div key={s.id} className="card border-l-4" style={{borderColor:s.color}}>
  <b>{s.name}</b> {s.grade!=null&&<span>Nota {s.grade}</span>} {!active(s)&&<small>({archived(s)?s.state:'hibernada'})</small>} {del('subjects',s.id,'la asignatura '+s.name)}
  <div className="flex flex-wrap gap-2">
   <label>Examen <input type="date" value={s.exam||''} onChange={e=>put('subjects',s.id,{exam:e.target.value,grade:null,ask:''})}/></label>
   {sel('subjects',s,'term',['C1','C2','Anual'])}
   <select value={s.state||'activa'} onChange={e=>state(s,e.target.value)}>{['activa','hibernada','pendiente_nota','recuperacion','aprobada'].map(o=><option key={o}>{o}</option>)}</select>
  </div>
  <p className="mt-2 font-semibold">Ventanas de estudio</p>
  {(s.ventanasEstudio||[]).map((v,i)=><div key={i} className="flex gap-2 text-sm">
   <span className="flex-1">{v.desde} a {v.hasta} · {v.motivo}</span>
   <button onClick={()=>ask('¿Borrar la ventana?',()=>{const cur=Array.isArray(s.ventanasEstudio)?s.ventanasEstudio:[];put('subjects',s.id,{ventanasEstudio:cur.filter((_,j)=>j!==i)})})}>✕</button>
  </div>)}
  <form className="flex flex-wrap gap-1" onSubmit={e=>windowAdd(e,s)}>
   <input type="date" name="desde" aria-label="Desde" required/>
   <input type="date" name="hasta" aria-label="Hasta" required/>
   <input name="motivo" placeholder="Motivo (ordinaria, recuperación…)" required/>
   <button>Añadir ventana</button>
  </form>
  <p className="mt-2 font-semibold">Temario</p>
  {rows(db,'topics').filter(t=>t.subjectId===s.id).map(t=><div key={t.id} className="flex flex-wrap gap-1 py-1">
   <span className="w-full">{t.name}</span>
   {sel('topics',t,'status',['Pendiente','En progreso','Completado'])}
   {sel('topics',t,'priority',['Alta','Media','Baja'])}
   <input type="date" value={t.review||''} onChange={e=>put('topics',t.id,{review:e.target.value})}/>
   {del('topics',t.id,'el tema')}
  </div>)}
  <form onSubmit={e=>add(e,'topics',{subjectId:s.id})}><input name="n" placeholder="Nuevo tema"/> <button>Añadir</button></form>
  <p className="mt-2 font-semibold">Fallos y trampas</p>
  {rows(db,'mistakes').filter(m=>m.subjectId===s.id).map(m=><div key={m.id} className="flex gap-1">
   <input className="flex-1" key={m.id+'-'+(m.text||'')} defaultValue={m.text||''} onBlur={e=>put('mistakes',m.id,{text:e.target.value})}/>
   {del('mistakes',m.id,'el fallo')}
  </div>)}
 </div>)}
 <form className="card" onSubmit={e=>add(e,'subjects',{color:'#af52de',term:'C2',state:'activa'})}><input name="n" placeholder="Nueva asignatura"/> <button>Añadir</button></form>
 </>;
}
