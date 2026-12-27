import {useState,useEffect} from 'react';
let open=()=>{};
export const ask=(text,fn)=>open({text,fn});
export default function Confirm(){
 const [q,set]=useState(null);useEffect(()=>{open=set},[]);
 if(!q)return null;
 return <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" role="dialog" aria-modal="true"><div className="card max-w-sm"><p>{q.text}</p><div className="mt-3 flex justify-end gap-2"><button onClick={()=>set(null)}>Cancelar</button><button className="!bg-red-600 text-white" onClick={()=>{q.fn();set(null)}}>Confirmar</button></div></div></div>;
}
