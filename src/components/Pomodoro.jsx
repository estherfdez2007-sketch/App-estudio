import {useState,useEffect} from 'react';
import {put,uid} from '../store';
import {iso,active} from '../logic';
// El estado vive fuera del componente para que no se pierda al cambiar de pestaña
let t={end:0,left:1500,total:1500,rest:false,sid:'',date:iso(),work:25,pause:5};
const save=sec=>{if(sec>=60)put('pomodoros',uid(),{subjectId:t.sid,date:t.date,minutes:Math.round(sec/6)/10})};
const reset=(rest=t.rest)=>{const s=(rest?t.pause:t.work)*60;Object.assign(t,{end:0,left:s,total:s,rest})};
const left=()=>t.end?Math.max(0,Math.ceil((t.end-Date.now())/1000)):t.left;
setInterval(()=>{
 if(t.end&&!left()){if(!t.rest)save(t.total);reset(!t.rest);
  if(localStorage.getItem('mute')!=='1')try{const a=new AudioContext(),o=a.createOscillator();o.connect(a.destination);o.start();o.stop(a.currentTime+.5)}catch{}}
 const l=left();document.title=t.end?`${l/60|0}:${String(l%60).padStart(2,'0')} · Estudio`:'Estudio';
},500);
export default function Pomodoro({subjects}){
 const [,set]=useState(0),draw=()=>set(n=>n+1);useEffect(()=>{const i=setInterval(draw,500);return()=>clearInterval(i)},[]);
 if(t.sid&&!t.end&&!subjects.some(s=>s.id===t.sid))t.sid='';
 const l=left(),act=f=>()=>{f();draw()};
 return <div className="card text-center">
  <input type="date" value={t.date} onChange={e=>{t.date=e.target.value||iso();draw()}}/> <select value={t.sid} onChange={e=>{t.sid=e.target.value;draw()}}><option value="">Asignatura</option>{subjects.map(s=><option key={s.id} value={s.id}>{s.name}{active(s)?'':s.state==='aprobada'?' (archivada)':' (hibernada)'}</option>)}</select>
  <p className="text-6xl font-light">{l/60|0}:{String(l%60).padStart(2,'0')}</p><p>{t.rest?'Descanso':'Estudio'}</p>
  <button disabled={!t.sid} onClick={act(()=>{if(t.end){t.left=left();t.end=0}else t.end=Date.now()+t.left*1000})}>{t.end?'Pausar':'Iniciar'}</button> <button onClick={act(()=>reset())}>Reiniciar</button> <button onClick={act(()=>reset(!t.rest))}>Saltar</button> <button disabled={!t.sid||t.rest} onClick={act(()=>{save(t.total-left());reset()})}>Guardar sesión</button>
  <p className="mt-2">Estudio <input type="number" min="1" className="w-16" value={t.work} onChange={e=>{t.work=Math.max(1,+e.target.value);reset();draw()}}/> Descanso <input type="number" min="1" className="w-16" value={t.pause} onChange={e=>{t.pause=Math.max(1,+e.target.value);reset();draw()}}/></p>
  <label><input type="checkbox" defaultChecked={localStorage.getItem('mute')!=='1'} onChange={e=>localStorage.setItem('mute',e.target.checked?'0':'1')}/> Sonido</label>
 </div>;
}
