// Independent lanes: a failed optional read cannot block a durable result.
export class RequestBudget {
  private until=0;private failures=0;
  constructor(private base=5000,private cap=120000,private clock=Date.now){}
  ready(){return this.clock()>=this.until;}
  get failureCount(){return this.failures;}
  wait(){return Math.max(0,this.until-this.clock());}
  failed(serverDelay=0){const delay=Math.max(serverDelay,Math.min(this.cap,this.base*2**Math.min(this.failures++,16)));this.until=this.clock()+delay;return delay;}
  succeeded(cooldown=0){this.failures=0;this.until=this.clock()+cooldown;}
}
