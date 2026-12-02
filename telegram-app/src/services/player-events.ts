import {PlayerEvents,type EventDetails,type PlayerEvent} from '../domain/player-events';
import {version} from '../../package.json';
const id=()=>[...crypto.getRandomValues(new Uint8Array(16))].map(b=>b.toString(16).padStart(2,'0')).join('');
let context={owner:'',consent:false,supported:false,active:true,playing:false};
let sender:((owner:string,events:PlayerEvent[])=>Promise<{accepted?:string[];rejected?:string[]}>)|undefined;
export const ownEvents=new PlayerEvents({now:Date.now,id,version,build:'telegram',
  read:owner=>JSON.parse(localStorage.getItem(`untouch:events:v1:${location.origin}:${owner}`)??'[]'),
  write:(owner,events)=>localStorage.setItem(`untouch:events:v1:${location.origin}:${owner}`,JSON.stringify(events)),
  send:(owner,events)=>sender?sender(owner,events):Promise.reject(Error('not_ready'))});
export function configureEvents(next:Partial<typeof context>,send?:typeof sender){if(next.owner!==undefined&&next.owner!==context.owner||next.consent===false)errors.clear();context={...context,...next};if(send)sender=send;ownEvents.configure(context.owner,context.consent,context.supported,context.active,context.playing);}
export const eventDeliveryAllowed=()=>context.active&&!context.playing;
export function recordOwnEvent(kind:string,details:EventDetails={}){ownEvents.record(kind,details);}
const errors=new Map<string,{id:string;start:number;count:number;last:number;code:string}>();
const codes=new Set(['service_unavailable','store_unavailable','ranking_unavailable','profile_invalid','profile_unavailable','unauthorized','request_timeout','rate_limited','network_unavailable','timeout','invalid_response','verification_pending','purchase_failed']);
const actions=new Set(['profile','guest','wallet_operation','achievements_state','invites_state','invites_bind','invites_list','daily_records_commit','round_start','round_finish','attempts_history','stars_invoice','stars_cancel']);
export function recordRequestResult(action:unknown,period:unknown,screen:string,error?:unknown){
  if(!context.consent||!context.supported){errors.clear();return;}
  const source=action==='scores'||action==='level_rankings'?'ranking':action==='stars_invoice'||action==='stars_cancel'?'store':'network';
  const name=source==='ranking'?'rank_'+(action==='level_rankings'?'levels':['all','day','week','month','year'].includes(String(period))?period:'all'):actions.has(String(action))?String(action):null;
  if(!name)return;const key=context.owner+':'+source+':'+name,stamp=Date.now(),prior=errors.get(key);
  if(!error&&!prior)return;
  let code=error instanceof Error?error.message:'';
  if(code==='offline')code='network_unavailable';
  if(error&&!codes.has(code)&&!['stars_unavailable','invoice_invalid','ranking_refresh_pending'].includes(code))return;
  if(code==='stars_unavailable')code='store_unavailable';if(code==='invoice_invalid')code='invalid_response';if(code==='ranking_refresh_pending')code='ranking_unavailable';
  const next=prior??{id:id(),start:stamp,count:0,last:0,code};
  next.count++;if(error&&prior&&stamp-next.last<30000)return;next.last=stamp;if(error)next.code=code;
  ownEvents.record('client_error',{source,action:name,reason:error?code:next.code,status:error?prior?'repeated':'error':'recovered',view_id:next.id,found:next.count,time_ms:Math.min(604800000,Math.max(0,stamp-next.start)),category:import.meta.env.VITE_QA_MODE==='true'||import.meta.env.DEV?'telegram_qa':'telegram_main',feature:'untouch_telegram',screen:['home','playing','result','profile','ranking','energy','settings','loading'].includes(screen)?screen:'other'});
  if(error)errors.set(key,next);else errors.delete(key);
}
