import {BarChart,Bar,XAxis,YAxis,Tooltip,Legend,ResponsiveContainer} from 'recharts';
import {rows} from '../store';
import {real,expected,studied} from '../logic';
export default function Progress({db,subjects}){
 const days=rows(db,'days').filter(x=>subjects.some(s=>s.id===x.subjectId));
 const dates=[...new Set([...days,...rows(db,'pomodoros')].map(x=>x.date))].filter(Boolean).sort();
 const daily=dates.map(d=>{
  const r={d:d.slice(5),date:d,Previstas:0,Reales:0,det:[]};
  for(const s of subjects){
   const dayRow=days.find(x=>x.date===d&&x.subjectId===s.id);
   const e=expected(s,dayRow);
   const h=real(db,d,s.id);
   r.Previstas+=e;
   r.Reales+=+h.toFixed(2);
   if(e||h)r.det.push(`${s.name}: ${h.toFixed(2)} / ${e} h`);
  }
  r.Previstas=+r.Previstas.toFixed(2);
  r.Reales=+r.Reales.toFixed(2);
  return r;
 });
 const per=subjects.map(s=>{
  const tp=rows(db,'topics').filter(x=>x.subjectId===s.id);
  const sDays=days.filter(x=>x.subjectId===s.id);
  const prevSum=sDays.reduce((n,x)=>n+expected(s,x),0);
  const realSum=dates.reduce((n,d)=>n+real(db,d,s.id),0);
  return{
   name:s.name,
   '% temario':tp.length?Math.round(tp.filter(x=>x.status==='Completado'||x.status==='Hecho').length/tp.length*100):0,
   Previstas:+prevSum.toFixed(2),
   Reales:+realSum.toFixed(2)
  };
 });
 const tip=({active,payload})=>active&&payload?.[0]?<div className="card text-xs shadow"><b>{payload[0].payload.date}</b><p>{payload[0].payload.Reales} h de {payload[0].payload.Previstas} h</p>{payload[0].payload.det.map(x=><p key={x}>{x}</p>)}<p>{studied(db,payload[0].payload.date)?'Cumplido':'No cumplido'}</p></div>:null;
 const chart=(data,x,keys,extra)=><ResponsiveContainer width="100%" height={260}><BarChart data={data} barGap={2}><XAxis dataKey={x}/><YAxis width={34}/>{extra}<Legend/>{keys.map((k,i)=><Bar key={k} dataKey={k} fill={['#8e8e93','#34c759','#007aff'][i]}/>)}</BarChart></ResponsiveContainer>;
 return <>
  <div className="card overflow-x-auto"><b>Horas por día</b><div style={{minWidth:Math.max(320,daily.length*36)}}>{chart(daily,'d',['Previstas','Reales'],<Tooltip content={tip}/>)}</div></div>
  <div className="card"><b>Horas por asignatura</b>{chart(per,'name',['Previstas','Reales'],<Tooltip/>)}<b>Temario completado (%)</b>{chart(per,'name',['% temario'],<Tooltip/>)}</div>
 </>;
}
