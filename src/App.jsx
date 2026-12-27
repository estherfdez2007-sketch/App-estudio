import {useState} from 'react';
import {useStore,rows,put} from './store';
import {iso,plus,streak,active} from './logic';
import Calendar from './components/Calendar';import Pomodoro from './components/Pomodoro';
import History from './components/History';import Confirm from './components/Confirm';
import Progress from './components/Progress';import Subjects from './components/Subjects';import Settings from './components/Settings';
const TABS={Calendario:Calendar,Pomodoro,Progreso:Progress,Temario:Subjects,'Historial de aprobadas':History,Ajustes:Settings};
export default function App(){
 const {db,status}=useStore(),[tab,setTab]=useState('Calendario'),[all,setAll]=useState(false);
 const s=streak(db),subjects=rows(db,'subjects'),shown=all?subjects:subjects.filter(x=>active(x));
 const View=TABS[tab];
 return <main className="mx-auto max-w-3xl p-3">
  <header className="flex justify-between text-xs"><span>{status}</span><label><input type="checkbox" checked={all} onChange={e=>setAll(e.target.checked)}/> Ver todas</label></header>
  <div className="card text-center"><span className={'text-4xl '+(s.now?'':'grayscale opacity-40')}>🔥</span> <b className="text-4xl">{s.now}</b><p className="text-sm">Mejor {s.best} · Días cumplidos {s.total}</p>
   {s.lost>0&&<p className="text-orange-600">Racha reiniciada a 0. Llevabas {s.lost} días seguidos. ¡Hoy puedes empezar una nueva!</p>}</div>
  {subjects.filter(x=>x.exam&&x.exam<=iso()&&x.grade==null&&!(x.ask>iso())).map(x=><form key={x.id} className="card border-2 border-orange-400" onSubmit={e=>{e.preventDefault();const g=Number(e.target.g.value.replace(',','.'));if(e.target.g.value.trim()&&g>=0&&g<=10)put('subjects',x.id,{grade:g,state:g>=5?'aprobada':'recuperacion',closedAt:g>=5?iso():''});else alert('Nota entre 0 y 10')}}>
   Cierre de examen de {x.name} <input name="g" inputMode="decimal" placeholder="Nota" size="5"/> <button>Guardar nota</button> <button type="button" onClick={()=>put('subjects',x.id,{ask:plus(iso(),15),state:'pendiente_nota'})}>Preguntar en 15 días</button></form>)}
  <nav className="flex gap-1 overflow-x-auto">{Object.keys(TABS).map(t=><button key={t} className={t===tab?'!bg-blue-600 text-white':''} onClick={()=>setTab(t)}>{t}</button>)}</nav>
  <View db={db} subjects={shown} allSubjects={subjects} all={all}/>
  <Confirm/>
 </main>;
}
