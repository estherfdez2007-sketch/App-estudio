import {useSyncExternalStore} from 'react';
import {createClient} from '@supabase/supabase-js';
import seed from './data/seed.json';
const TABLES=['subjects','semesters','days','subtasks','pomodoros','topics','mistakes'];
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}};
let db=load('db',seed),queue=new Set(load('queue',[])),client=null,userId=null,busy=false,channel=null;
let state={db,status:'Sin nube configurada'};const subs=new Set();
function emit(status=state.status){
 try{localStorage.setItem('db',JSON.stringify(db));localStorage.setItem('queue',JSON.stringify([...queue]))}catch{}
 state={db,status};subs.forEach(f=>f());
}
export const useStore=()=>useSyncExternalStore(f=>(subs.add(f),()=>subs.delete(f)),()=>state);
export const rows=(d,t)=>Object.values(d?.[t]||{}).filter(r=>r&&!r.deleted).map(r=>({...r.data,id:r.id}));
export function put(t,id,data,deleted=false){
 const old=db[t]?.[id];
 const nextData=deleted?(old?.data||{}):{...(old?.data||{}),...data};
 db={...db,[t]:{...db[t],[id]:{id,data:nextData,deleted:!!deleted,updated_at:new Date().toISOString()}}};
 queue.add(t+'/'+id);emit();sync();
}
export const uid=()=>crypto.randomUUID?.()??Date.now().toString(36)+Math.random().toString(36).slice(2);
function merge(t,row){
 if(!row?.id)return;
 const {id,data,updated_at,deleted}=row;
 const mine=db[t]?.[id];
 const remoteTs=Date.parse(updated_at||0)||0;
 const localTs=Date.parse(mine?.updated_at||0)||0;
 if(!mine||remoteTs>localTs){
  db={...db,[t]:{...db[t],[id]:{id,data:data||{},updated_at:updated_at||new Date().toISOString(),deleted:!!deleted}}};
 }
}
export async function sync(){
 if(!client||!userId)return;
 if(busy)return;
 if(!navigator.onLine)return emit(`Offline (${queue.size} pendientes)`);
 busy=true;emit('Sincronizando...');
 try{
  for(const t of TABLES){
   const keys=[...queue].filter(k=>k.startsWith(t+'/'));
   if(!keys.length)continue;
   const sent=keys.map(k=>{
    const id=k.slice(t.length+1);
    const r=db[t]?.[id];
    return r?{user_id:userId,id:r.id,data:r.data||{},updated_at:r.updated_at||new Date().toISOString(),deleted:!!r.deleted}:null;
   }).filter(Boolean);
   if(!sent.length){keys.forEach(k=>queue.delete(k));continue;}
   const {error}=await client.from(t).upsert(sent,{onConflict:'user_id,id'});
   if(error)throw error;
   sent.forEach(r=>{
    const k=t+'/'+r.id;
    if(db[t]?.[r.id]?.updated_at===r.updated_at)queue.delete(k);
   });
  }
  for(const t of TABLES){
   for(let from=0;;from+=1000){
    const {data,error}=await client.from(t).select('id,data,updated_at,deleted').eq('user_id',userId).order('id').range(from,from+999);
    if(error)throw error;
    (data||[]).forEach(r=>merge(t,r));
    if(!data||data.length<1000)break;
   }
  }
  emit(queue.size?`${queue.size} pendientes`:'Sincronizado');
 }catch(e){
  emit(`Error: ${e?.message||e} (${queue.size} pendientes)`);
 }finally{
  busy=false;
 }
}
export async function connect({url,key,email,password}){
 if(!url||!key)throw new Error('Faltan URL o Anon Key');
 const c=createClient(url,key);
 let {data:{session}}=await c.auth.getSession();
 if(!session){
  if(!email||!password)throw new Error('Sin sesión activa: introduce email y contraseña');
  const {data,error}=await c.auth.signInWithPassword({email,password});
  if(error)throw error;
  session=data.session;
 }
 userId=session?.user?.id||(await c.auth.getUser()).data?.user?.id||null;
 if(!userId)throw new Error('No se pudo obtener el usuario de Supabase');
 localStorage.setItem('cfg',JSON.stringify({url,key}));
 client=c;
 if(channel){try{await c.removeChannel(channel)}catch{}}
 TABLES.forEach(t=>Object.keys(db[t]||{}).forEach(id=>queue.add(t+'/'+id)));
 channel=c.channel('study-sync-'+userId);
 for(const t of TABLES){
  channel.on('postgres_changes',{event:'*',schema:'public',table:t,filter:`user_id=eq.${userId}`},p=>{
   const row=p.new||p.old;
   if(p.eventType==='DELETE'&&row?.id){merge(t,{id:row.id,data:db[t]?.[row.id]?.data||{},updated_at:new Date().toISOString(),deleted:true});emit();}
   else if(row?.id){merge(t,row);emit();}
  });
 }
 channel.subscribe();
 await sync();
}
export async function disconnect(){
 if(client&&channel){try{await client.removeChannel(channel)}catch{}}
 if(client){try{await client.auth.signOut()}catch{}}
 client=null;userId=null;channel=null;
 localStorage.removeItem('cfg');
 emit('Sin nube configurada');
}
const cfg=load('cfg',null);
if(cfg?.url&&cfg?.key){
 (async()=>{
  try{
   const c=createClient(cfg.url,cfg.key);
   const {data:{session}}=await c.auth.getSession();
   if(session){await connect({url:cfg.url,key:cfg.key});}
   else{emit('Sin sesión: inicia sesión en Ajustes');}
  }catch{emit('Sin sesión: inicia sesión en Ajustes');}
 })();
}
addEventListener('online',sync);
addEventListener('offline',()=>emit(`Offline (${queue.size} pendientes)`));
setInterval(sync,30000);
export const exportJSON=()=>JSON.stringify(db,null,2);
export function importJSON(text){
 const n=JSON.parse(text);
 if(!n||typeof n!=='object'||!n.subjects)throw new Error('Copia no válida');
 for(const t of TABLES){
  for(const r of Object.values(n[t]||{})){
   if(r&&r.id)put(t,r.id,r.data||{},!!r.deleted);
  }
 }
}
export const getDb=()=>db;
export function reset(){
 const now=new Date().toISOString(),next={};
 for(const t of TABLES){
  next[t]={};
  for(const id of new Set([...Object.keys(db[t]||{}),...Object.keys(seed[t]||{})])){
   const s=seed[t]?.[id];
   const prev=db[t]?.[id];
   next[t][id]={id,data:s?s.data:(prev?.data||{}),deleted:!s,updated_at:now};
   queue.add(t+'/'+id);
  }
 }
 db=next;emit();sync();
}
