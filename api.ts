import { io, Socket } from 'socket.io-client';
export const API_URL=(import.meta.env.VITE_API_URL||'').trim().replace(/\/$/,'');
const TOKEN_KEY='mf_session_v1';
export const getToken=()=>localStorage.getItem(TOKEN_KEY)||'';
export const setToken=(v:string|null)=>v?localStorage.setItem(TOKEN_KEY,v):localStorage.removeItem(TOKEN_KEY);
export async function api<T=any>(path:string,options:RequestInit={}) : Promise<T>{
 if(!API_URL) throw new Error('O site ainda não foi conectado ao servidor. Configure VITE_API_URL no Render Static Site com a URL HTTPS do MiraServer.');
 const headers=new Headers(options.headers||{});if(!(options.body instanceof FormData)&&!headers.has('Content-Type'))headers.set('Content-Type','application/json');
 const token=getToken();if(token)headers.set('Authorization',`Bearer ${token}`);
 const response=await fetch(`${API_URL}/api${path}`,{...options,headers});
 const data=await response.json().catch(()=>({error:'Resposta inválida do servidor.'}));
 if(!response.ok)throw new Error(data.error||`Erro HTTP ${response.status}`);return data as T;
}
export const post=<T=any>(path:string,body:any={}):Promise<T>=>api<T>(path,{method:'POST',body:JSON.stringify(body)});
export const patch=<T=any>(path:string,body:any={}):Promise<T>=>api<T>(path,{method:'PATCH',body:JSON.stringify(body)});
export const put=<T=any>(path:string,body:any={}):Promise<T>=>api<T>(path,{method:'PUT',body:JSON.stringify(body)});
export const remove=(path:string)=>api(path,{method:'DELETE'});
export function connectSocket():Socket{if(!API_URL)throw new Error('Configure VITE_API_URL no Render Static Site antes de conectar ao tempo real.');return io(API_URL,{transports:['websocket','polling'],auth:{token:getToken()}});}
export async function uploadMedia(file:File){const form=new FormData();form.append('file',file);return api('/media/upload',{method:'POST',body:form});}
