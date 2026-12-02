// Android447: lib/ui/energy_reward_flight.dart. Presentation only, never changes a grant.
export const clamp = (n: number) => Math.max(0,Math.min(1,n));
export const ease = (n: number) => 1-(1-n)**3;
// Current shared Android/Telegram integer counter; frozen kernel geometry stays compatible.
export const rewardDuration=(reduced=false,bonus=false)=>reduced?180:bonus?1380:1020;
export const energyRoll=(progress:number,reduced=false,bonus=false)=>rewardFrame(progress,reduced,bonus).roll;
export function rewardFrame(progress: number, reduced = false,bonus=false) {
  const p=clamp(progress),rewardMs=p*(bonus?1380:1020)-(bonus?360:0);
  const flight=reduced?0:clamp((rewardMs-230)/530),arrival=reduced?0:clamp((rewardMs-760)/260),appearance=clamp((rewardMs-15)/92);
  const fly=flight*flight*(3-2*flight),opacity=reduced?0:appearance*(1-clamp((flight-.89)/.11));
  return {p,appearance,flight,fly,scale:reduced?1:(.63+.60*ease(appearance)+.18*Math.sin(Math.PI*appearance))*(1-.75*flight),opacity,labelOpacity:opacity,roll:reduced?p:1-(1-arrival)**2,hit:Math.sin(Math.PI*arrival)};
}
