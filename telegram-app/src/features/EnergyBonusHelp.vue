<script setup lang="ts">
import {computed,ref,onBeforeUnmount} from 'vue';
import {state,now,achievementPanel} from '../services/game-store';
import {energyBonusDetails} from '../domain/energy-bonus';
import GameWindow from '../components/GameWindow.vue';
import EnergyAmount from '../components/EnergyAmount.vue';
import LevelBadge from '../components/LevelBadge.vue';
const t=(ru:string,en:string)=>state.locale==='ru'?ru:en;
const bonus=computed(()=>state.profile!.wallet.simpleBonus);
const info=computed(()=>energyBonusDetails(bonus.value,achievementPanel.value.level));
const clock=ref(now()),tick=setInterval(()=>clock.value=now(),1000);
onBeforeUnmount(()=>clearInterval(tick));
const timer=computed(()=>{const s=Math.max(0,Math.ceil((bonus.value.nextAt-clock.value)/1000));return s===0?t('Готов к получению','Ready to collect'):[Math.floor(s/3600),Math.floor(s/60)%60,s%60].map(n=>String(n).padStart(2,'0')).join(':');});
</script>
<template>
  <GameWindow :title="t('Как работает бонус','How the bonus works')" tall class="bonus-help"><template #back>‹</template>
    <p>{{t(`Бонус каждые ${bonus.policy.periodSec/3600} часов`,`Bonus every ${bonus.policy.periodSec/3600} hours`)}}</p>
    <div class="bonus-help-current"><strong>{{timer}}</strong><EnergyAmount :amount="bonus.reward"/></div>
    <template v-if="info.levels.length">
      <div v-if="info.starting!==null&&info.starting>0" class="bonus-help-line"><span>{{t('Начальный бонус','Starting bonus')}}</span><EnergyAmount :amount="info.starting"/></div>
      <h2>{{t('Прибавка за уровень','Level bonus')}}</h2>
      <div class="bonus-levels"><div v-for="point in info.levels" :key="point.level" :class="{current:point.level===info.level}"><LevelBadge :level="point.level"/><EnergyAmount :amount="point.addition??point.reward" :prefix="point.addition===null?'':'+'"/></div></div>
      <p class="hint">{{t('Получайте медали, повышайте уровень — регулярный бонус растёт.','Earn medals and level up to increase your regular bonus.')}}</p>
    </template>
    <h2>{{t('Бонус с подпиской','Bonus with a subscription')}}</h2>
    <div class="bonus-multipliers"><div v-for="point in info.multipliers" :key="point.tier"><b>×{{point.tier}}</b><EnergyAmount :amount="point.reward"/></div></div>
    <p class="hint">{{t('Подписка умножает весь бонус. После получения начинается новый отсчёт.','The subscription multiplies the whole bonus. Collecting it starts a new countdown.')}}</p>
  </GameWindow>
</template>
<style scoped>
.bonus-help p{line-height:1.4}.bonus-help-current,.bonus-help-line{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px;border-radius:14px;background:#10374a;margin:10px 0}.bonus-help h2{font-size:17px;margin:18px 0 10px}.bonus-levels{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:3px}.bonus-levels>div{display:grid;justify-items:center;gap:8px;padding:8px 0;border:1px solid transparent;border-radius:12px}.bonus-levels .current{border-color:#75efd6;background:#134653}.bonus-levels :deep(.energy-amount){font-size:13px}.bonus-levels :deep(img){max-width:40px}.bonus-multipliers{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}.bonus-multipliers>div{display:grid;justify-items:center;gap:8px;padding:12px;background:#10374a;border-radius:12px}.bonus-multipliers b{color:#96f8dc}
</style>
