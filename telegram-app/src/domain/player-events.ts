export type EventDetails=Record<string,string|number|boolean>;
export interface PlayerEvent {schema:1;event_id:string;kind:string;at:number;session:string;sequence:number;version:string;build:string;details:EventDetails}
const kinds=new Set(['collection_started','app_open','app_foreground','app_background','screen_view','window_opened','window_closed','page_selected','feature_clicked','setting_changed','ability_configured','onboarding_shown','onboarding_confirmed','onboarding_closed','client_error']);
const keys=new Set(['screen','window','source','feature','placement','setting','value','ability','page','result','status','reason','view_id','found','time_ms','category','action']);
export function safeDetails(details:EventDetails):EventDetails|null {
  if(!details||typeof details!=='object'||Array.isArray(details)||Object.keys(details).length>12)return null;
  for(const [key,value] of Object.entries(details))if(!keys.has(key)||!(typeof value==='boolean'||typeof value==='number'&&Number.isFinite(value)&&Math.abs(value)<=1e12||typeof value==='string'&&value.length<=96&&/^[A-Za-z0-9_.:-]*$/.test(value)))return null;
  return {...details};
}
export class PlayerEvents {
  private owner='';private consent=false;private supported=false;private active=true;private playing=false;private epoch=0;private flight=false;
  private queue:PlayerEvent[]=[];private sequence=0;private session='';
  private nextAttempt=0;private failures=0;
  constructor(private options:{now:()=>number;id:()=>string;version:string;build:string;read:(owner:string)=>unknown;write:(owner:string,events:PlayerEvent[])=>void;send:(owner:string,events:PlayerEvent[])=>Promise<{accepted?:string[];rejected?:string[]}>}){}
  configure(owner:string,consent:boolean,supported:boolean,active=true,playing=false){
    const changed=owner!==this.owner,revoked=this.consent&&!consent;
    if(changed||revoked){if(this.owner)this.save([]);this.epoch++;this.queue=[];this.session=this.options.id();this.sequence=0;this.nextAttempt=0;this.failures=0;}
    const starting=!!owner&&consent&&supported&&(changed||!this.consent||!this.supported);
    this.owner=owner;this.consent=consent;this.supported=supported;this.active=active;this.playing=playing;
    if(starting){
      try{const stored=this.options.read(owner);if(Array.isArray(stored))this.queue=stored.filter(e=>e&&e.schema===1&&typeof e.event_id==='string'&&kinds.has(e.kind)&&safeDetails(e.details)&&e.at>=this.options.now()-7*86400000).slice(-128);}catch{}
      this.session||=this.options.id();this.record('collection_started',{source:'consent_or_startup'});this.record('app_open',{});
    }
  }
  private save(value=this.queue){try{if(this.owner)this.options.write(this.owner,value);}catch{}}
  record(kind:string,details:EventDetails){
    const safe=safeDetails(details);if(!this.owner||!this.consent||!this.supported||!kinds.has(kind)||!safe)return;
    this.queue=this.queue.filter(e=>e.at>=this.options.now()-7*86400000).slice(-127);
    this.queue.push({schema:1,event_id:this.options.id(),kind,at:this.options.now(),session:this.session,sequence:++this.sequence,version:this.options.version,build:this.options.build,details:safe});this.save();
  }
  async flush(){
    if(this.flight||!this.owner||!this.consent||!this.supported||!this.active||this.playing||this.options.now()<this.nextAttempt)return;
    this.queue=this.queue.filter(e=>e.at>=this.options.now()-7*86400000);this.save();
    if(!this.queue.length)return;
    const owner=this.owner,epoch=this.epoch,batch=this.queue.slice(0,32);this.flight=true;
    try{const result=await this.options.send(owner,batch);if(epoch!==this.epoch||owner!==this.owner||!this.consent)return;
      const done=new Set([...(result.accepted??[]),...(result.rejected??[])]);
      if(!batch.some(e=>done.has(e.event_id)))throw Error('empty_ack');
      this.queue=this.queue.filter(e=>!done.has(e.event_id));this.save();this.failures=0;this.nextAttempt=this.options.now()+60000;
    }catch{if(epoch===this.epoch){this.nextAttempt=this.options.now()+Math.min(900000,60000*2**Math.min(this.failures++,4));}}
    finally{this.flight=false;}
  }
}
