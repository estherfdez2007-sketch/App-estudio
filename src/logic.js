import {rows,getDb} from './store';
export const iso=(d=new Date())=>new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,10);
export const plus=(d,n)=>{const x=new Date(d+'T12:00');x.setDate(x.getDate()+n);return iso(x)};
export const num=v=>{const n=Number(String(v??'').replace(',','.'));return n>0?n:0};
export const SEMESTERS={C1:{from:'2026-09-01',to:'2027-02-28'},C2:{from:'2027-02-01',to:'2027-06-30'},Anual:{from:'2026-09-01',to:'2027-06-30'}};
export const semester=(db,k)=>({...SEMESTERS[k],...rows(db,'semesters').find(x=>x.id===k)});
export const archived=s=>s.state==='aprobada'||s.state==='hibernada';
export function active(s,d=iso(),db=getDb()){
 if(archived(s))return false;
 // Con ventanas propias, mandan ellas; sin ventanas, cuatrimestre hasta el examen
 if(s.ventanasEstudio?.length)return s.ventanasEstudio.some(v=>d>=v.desde&&d<=v.hasta);
 if(s.exam&&d>s.exam)return false;
 const {from,to}=semester(db,s.term||'C1'),m=d.slice(5),a=from.slice(5),b=to.slice(5);
 // Se repite cada año; admite rangos que cruzan diciembre
 return a<=b?m>=a&&m<=b:m>=a||m<=b;
}
// Lo futuro de una asignatura no activa no suma; el historial se conserva
export const expected=(s,x)=>!x||(x.date>iso()&&!active(s,x.date))?0:num(x.expected);
export const real=(db,date,sid)=>num(rows(db,'days').find(x=>x.date===date&&x.subjectId===sid)?.manual)+rows(db,'pomodoros').filter(x=>x.date===date&&x.subjectId===sid).reduce((n,x)=>n+x.minutes/60,0);
export const studied=(db,d)=>rows(db,'days').some(x=>x.date===d&&(x.done||num(x.manual)>0))||rows(db,'pomodoros').some(x=>x.date===d&&x.minutes>0);
export function streak(db){
 const dates=[...new Set([...rows(db,'days'),...rows(db,'pomodoros')].map(x=>x.date))].filter(d=>d<=iso()&&studied(db,d)).sort();
 let run=0,best=0,prev='';
 for(const d of dates){run=prev&&plus(prev,1)===d?run+1:1;best=Math.max(best,run);prev=d}
 const alive=prev>=plus(iso(),-1);
 return{now:alive?run:0,lost:alive?0:run,best,total:dates.length};
}
