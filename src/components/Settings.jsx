import {useState} from 'react';
import {connect,disconnect,exportJSON,importJSON,put,reset} from '../store';
import {semester,SEMESTERS} from '../logic';
import {exportCSV,preview,apply} from '../csv';
import {ask} from './Confirm';

const ACCENTS=[
 ['blue','Azul','#2563eb'],
 ['pink','Rosa','#ec4899'],
 ['red','Rojo','#ef4444'],
 ['yellow','Amarillo','#eab308'],
 ['white','Blanco','#cbd5e1'],
 ['gray','Gris','#64748b'],
];

export default function Settings({db}){
 const [msg,setMsg]=useState(''),[list,setList]=useState(null),[over,setOver]=useState(false);
 const [theme,setTheme]=useState(()=>localStorage.getItem('app_estudio_theme')||'dark');
 const [accent,setAccent]=useState(()=>localStorage.getItem('app_estudio_accent')||'blue');

 const applyTheme=t=>{
  setTheme(t);
  localStorage.setItem('app_estudio_theme',t);
  document.documentElement.dataset.theme=t;
 };
 const applyAccent=a=>{
  setAccent(a);
  localStorage.setItem('app_estudio_accent',a);
  document.documentElement.dataset.accent=a;
 };

 const submit=async e=>{e.preventDefault();setMsg('Probando...');try{await connect(Object.fromEntries(new FormData(e.target)));setMsg('Conexión iniciada: mira el indicador de arriba')}catch(x){setMsg(x.message)}};
 const download=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([exportJSON()]));a.download='copia-estudio.json';a.click()};
 const file=fn=>async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{fn(await f.text())}catch(x){setMsg(x.message)}};
 const term=(k,field,v)=>{const s={...semester(db,k),[field]:v};if(!v||s.from>s.to)return setMsg('El inicio debe ser anterior o igual al fin');setMsg('');put('semesters',k,{from:s.from,to:s.to})};
 const count=s=>list.filter(x=>x.state.startsWith(s)).length;

 return <>
  <div className="card bg-[var(--bg-card)] border border-[var(--border-card)] rounded-2xl p-4 mb-3">
   <b>Apariencia</b>
   <div className="flex flex-wrap items-center gap-2 mt-2">
    <button type="button" onClick={()=>applyTheme('dark')} className={'px-3 py-1.5 rounded-xl text-sm border '+(theme==='dark'?'bg-[var(--accent)] text-white border-transparent font-semibold':'border-[var(--border-card)]')}>Oscuro</button>
    <button type="button" onClick={()=>applyTheme('light')} className={'px-3 py-1.5 rounded-xl text-sm border '+(theme==='light'?'bg-[var(--accent)] text-white border-transparent font-semibold':'border-[var(--border-card)]')}>Claro</button>
   </div>
   <div className="flex flex-wrap items-center gap-2.5 mt-3">
    {ACCENTS.map(([id,label,hex])=>
     <button
      key={id}
      type="button"
      title={label}
      aria-label={label}
      onClick={()=>applyAccent(id)}
      className={'w-7 h-7 rounded-full border-2 transition-transform '+(accent===id?'scale-110 border-[var(--text-app)]':'border-transparent opacity-80')}
      style={{backgroundColor:hex}}
     />
    )}
   </div>
  </div>

  <div className="card"><b>Cuatrimestres</b> <small>(se repiten cada año)</small>{Object.keys(SEMESTERS).map(k=><div key={k} className="flex flex-wrap gap-2 py-1"><span className="w-12">{k}</span>{['from','to'].map(f=><input key={f} type="date" aria-label={k+' '+f} value={semester(db,k)[f]} onChange={e=>term(k,f,e.target.value)}/>)}</div>)}</div>
  <p className="text-red-600">{msg}</p>
  <div className="card"><b>CSV</b> <button onClick={exportCSV}>Exportar CSV</button> Importar y fusionar <input type="file" accept=".csv" onChange={file(t=>{setMsg('');setOver(false);setList(preview(t))})}/>
   {list&&<><p>{count('nueva')} nuevas, {count('conflicto')} conflictos, {count('igual')} iguales, {count('error')} errores</p>
    <div className="max-h-60 overflow-auto text-xs">{list.map(x=><p key={x.line}>Fila {x.line}: {x.state} · {x.o.asignatura} · {x.o.fecha} · {x.o.texto}</p>)}</div>
    <label><input type="checkbox" checked={over} onChange={e=>setOver(e.target.checked)}/> Sobrescribir conflictos</label> <button onClick={()=>{const go=()=>{apply(list,over);setList(null)};over?ask('Se sobrescribirán los datos en conflicto.',go):go()}}>Aplicar</button> <button onClick={()=>setList(null)}>Cancelar</button></>}</div>
  <div className="card"><b>Copias</b> <button onClick={download}>Exportar JSON</button> Importar <input type="file" accept=".json" onChange={file(t=>ask('La copia sobrescribirá los datos con el mismo identificador.',()=>{try{importJSON(t);setMsg('Importado')}catch(x){setMsg(x.message)}}))}/>
   <p className="mt-2"><button className="text-red-600" onClick={()=>ask('Se restaurará el Excel original y se borrará todo lo añadido, también en la nube. ¿Continuar?',reset)}>Resetear al Excel</button></p></div>
  <form className="card flex flex-col gap-2" onSubmit={submit}><b>Configuración de Supabase</b>{[['url','URL del proyecto','url'],['key','Anon Key','text'],['email','Email','email'],['password','Contraseña','password']].map(([n,p,t])=><input key={n} name={n} placeholder={p} type={t} required/>)}<button>Conectar</button> <button type="button" className="text-xs text-gray-600" onClick={()=>{disconnect();setMsg('Desconectado')}}>Cerrar sesión / Desconectar</button></form>
 </>;
}
