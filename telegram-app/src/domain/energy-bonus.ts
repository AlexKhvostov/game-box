/** Presentation only: never grants energy or invents an unavailable schedule. */
export interface BonusPolicy {
  reward?: number; tier2Reward?: number; tier5Reward?: number; periodSec: number;
  levelBonus?: {enabled: boolean; baseReward?: number; currentLevel?: number;
    rewards?: Record<string, number>; additions?: Record<string, number>};
}
export function energyBonusDetails(bonus: {reward: number; tier: number; policy: BonusPolicy}, currentLevel?: number) {
  const amount=(n:unknown,zero=false):n is number=>Number.isSafeInteger(n)&&Number(n)>=(zero?0:1)&&Number(n)<=100000;
  const base=bonus.tier===1?bonus.reward:amount(bonus.policy.reward)?bonus.policy.reward:
    bonus.tier>0&&bonus.reward%bonus.tier===0?bonus.reward/bonus.tier:null;
  const source=bonus.policy.levelBonus;
  const level=source?.currentLevel??currentLevel;
  let levels=source?.enabled===true?Array.from({length:6},(_,i)=>({level:i+1,reward:source.rewards?.[String(i+1)]})):[];
  if(levels.some(p=>!amount(p.reward))||!level||level<1||level>6||levels[level-1]?.reward!==base)levels=[];
  const starting=source&&amount(source.baseReward,true)?source.baseReward:null;
  if(levels.length&&source?.additions&&levels.some(p=>!amount(source.additions?.[String(p.level)],true)||starting===null||starting+source.additions![String(p.level)]! !== p.reward))levels=[];
  if(levels.length&&starting!==null&&levels.some(p=>p.reward!<starting))levels=[];
  return {level:level??null,base,starting:levels.length?starting:null,
    addition:levels.length&&starting!==null&&base!==null?base-starting:null,
    levels:levels.map(p=>({level:p.level,reward:p.reward!,addition:starting===null?null:p.reward!-starting})),
    multipliers:([1,2,5] as const).flatMap(tier=>{const reward=tier===1?base:tier===2?bonus.policy.tier2Reward:bonus.policy.tier5Reward;
      return amount(reward)?[{tier,reward}]:[];})};
}
