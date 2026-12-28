import {useState, useEffect} from 'react';
import {useStore,rows,put} from './store';
import {iso,plus,streak,active} from './logic';
import Calendar from './components/Calendar';
import Pomodoro from './components/Pomodoro';
import History from './components/History';
import Confirm from './components/Confirm';
import Progress from './components/Progress';
import Subjects from './components/Subjects';
import Settings from './components/Settings';

const TABS={Inicio:null,Temario:Subjects,'Historial de aprobadas':History,Ajustes:Settings};

export default function App(){
 const {db,status}=useStore(),[tab,setTab]=useState('Inicio'),[all,setAll]=useState(false);
 const s=streak(db),subjects=rows(db,'subjects'),shown=all?subjects:subjects.filter(x=>active(x));
 const View=TABS[tab];

 useEffect(()=>{
  const theme=localStorage.getItem('app_estudio_theme')||'dark';
  const accent=localStorage.getItem('app_estudio_accent')||'blue';
  document.documentElement.dataset.theme=theme;
  document.documentElement.dataset.accent=accent;
 },[]);

 return <main className="mx-auto max-w-6xl min-h-screen p-3 bg-[var(--bg-app)] text-[var(--text-app)] transition-colors">
  <header className="flex justify-between items-center text-xs mb-3">
   <span>{status}</span>
   <label className="flex items-center gap-1.5 cursor-pointer">
    <input type="checkbox" checked={all} onChange={e=>setAll(e.target.checked)}/> Ver todas
   </label>
  </header>

  <div className="card text-center mb-3 bg-[var(--bg-card)] border border-[var(--border-card)] rounded-2xl p-4">
   <span className={'text-4xl '+(s.now?'':'grayscale opacity-40')}>🔥</span>{' '}
   <b className="text-4xl">{s.now}</b>
   <p className="text-sm opacity-80 mt-1">Mejor {s.best} · Días cumplidos {s.total}</p>
   {s.lost>0&&<p className="text-orange-500 text-sm mt-1">Racha reiniciada a 0. Llevabas {s.lost} días seguidos. ¡Hoy puedes empezar una nueva!</p>}
  </div>

  {subjects.filter(x=>x.exam&&x.exam<=iso()&&x.grade==null&&!(x.ask>iso())).map(x=>
   <form key={x.id} className="card border-2 border-orange-400 rounded-2xl p-3 mb-3 bg-[var(--bg-card)] flex flex-wrap items-center gap-2" onSubmit={e=>{
    e.preventDefault();
    const g=Number(e.target.g.value.replace(',','.'));
    if(e.target.g.value.trim()&&g>=0&&g<=10)put('subjects',x.id,{grade:g,state:g>=5?'aprobada':'recuperacion',closedAt:g>=5?iso():''});
    else alert('Nota entre 0 y 10');
   }}>
    <span>Cierre de examen de {x.name}</span>
    <input name="g" inputMode="decimal" placeholder="Nota" size="5" className="px-2 py-1 rounded border border-[var(--border-card)] bg-transparent"/>
    <button className="px-3 py-1 rounded-lg bg-[var(--accent)] text-white">Guardar nota</button>
    <button type="button" className="px-2 py-1 text-xs underline" onClick={()=>put('subjects',x.id,{ask:plus(iso(),15),state:'pendiente_nota'})}>Preguntar en 15 días</button>
   </form>
  )}

  <nav className="flex gap-1.5 overflow-x-auto mb-4 pb-1">
   {Object.keys(TABS).map(t=>
    <button
     key={t}
     className={'px-3 py-2 rounded-xl text-sm whitespace-nowrap transition-colors '+(t===tab?'bg-[var(--accent)] text-white font-semibold':'bg-[var(--bg-card)] border border-[var(--border-card)]')}
     onClick={()=>setTab(t)}
    >{t}</button>
   )}
  </nav>

  {tab==='Inicio'?(
   <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
    <section className="lg:col-span-7 bg-[var(--bg-card)] border border-[var(--border-card)] rounded-2xl p-3">
     <Calendar db={db} subjects={shown} allSubjects={subjects} all={all}/>
    </section>
    <div className="lg:col-span-5 flex flex-col gap-4">
     <section className="bg-[var(--bg-card)] border border-[var(--border-card)] rounded-2xl p-3">
      <Pomodoro db={db} subjects={shown} allSubjects={subjects} all={all}/>
     </section>
     <section className="bg-[var(--bg-card)] border border-[var(--border-card)] rounded-2xl p-3">
      <Progress db={db} subjects={shown} allSubjects={subjects} all={all}/>
     </section>
    </div>
   </div>
  ):(
   <View db={db} subjects={shown} allSubjects={subjects} all={all}/>
  )}

  <Confirm/>
 </main>;
}

