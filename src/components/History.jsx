export default function History({allSubjects}){
 const list=allSubjects.filter(s=>s.state==='aprobada');
 return <div className="card"><b>Historial de aprobadas</b>{list.map(s=><div key={s.id} className="border-b py-2"><p>{s.name}</p><small>{s.term} · Nota {s.grade??'sin registrar'} · Cerrada {s.closedAt||'sin fecha'}</small></div>)}{!list.length&&<p>Aún no hay asignaturas aprobadas.</p>}</div>;
}
