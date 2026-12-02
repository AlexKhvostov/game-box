export interface OnboardingStorage {get<T>(key:string,fallback:T):T;set(key:string,value:unknown):void}
type Progress={enrolled:boolean;completed:boolean;pending:boolean};
export class OnboardingProgress {
  private memory=new Map<string,Progress>();
  constructor(private storage:OnboardingStorage,private namespace:string){}
  private key(owner:string){return `onboarding:v1:${this.namespace}:${owner}:abilities-v1`;}
  read(owner:string,attempts:number,threshold:number){
    const key=this.key(owner);let value=this.memory.get(key);
    if(!value){try{value=this.storage.get<Progress|null>(key,null)??undefined;}catch{}
      if(!value||typeof value.enrolled!=='boolean'||typeof value.completed!=='boolean'||typeof value.pending!=='boolean')value={enrolled:attempts<=threshold,completed:false,pending:false};
      this.memory.set(key,value);this.save(owner,value);}
    return value;
  }
  private save(owner:string,value:{enrolled:boolean;completed:boolean;pending:boolean}){this.memory.set(this.key(owner),value);try{this.storage.set(this.key(owner),value);}catch{/* Never block a run on optional progress storage. */}}
  complete(owner:string){const value=this.read(owner,0,5);this.save(owner,{...value,completed:true,pending:true});}
  acknowledge(owner:string){const value=this.read(owner,0,5);this.save(owner,{...value,completed:true,pending:false});}
  eligible(owner:string,attempts:number,threshold:number){const p=this.read(owner,attempts,threshold);return p.enrolled&&!p.completed&&!p.pending&&attempts>=threshold;}
}
