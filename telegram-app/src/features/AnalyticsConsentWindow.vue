<script setup lang="ts">
import {computed} from 'vue';
import GameWindow from '../components/GameWindow.vue';
import EnergyAmount from '../components/EnergyAmount.vue';
import {state,closeScreen,openScreen,errorText,walletOperation,action} from '../services/game-store';
import {ensureResourceAge,ageBand} from '../platform/audience';
import {setAnalyticsConsent} from '../services/analytics';
const t=(ru:string,en:string)=>state.locale==='ru'?ru:en;
const reward=computed(()=>{const w=state.profile?.wallet,r=w?.energyConfig.analyticsConsentBonus;return state.parityContract===1&&r?.enabled&&!w?.claimed.includes('energy_analytics')&&Number.isSafeInteger(r.energy)&&r.energy>0?r.energy:0;});
function choose(enabled:boolean){const destination=state.parent;void action(async()=>{try{if(enabled){if(!await ensureResourceAge())return;if(ageBand()!=='adult18plus'){closeScreen({immediate:true});if(destination)openScreen(destination);state.notice=t('Аналитика доступна только для игроков18+.','Analytics is available only for players18+.');return;}}const amount=reward.value;setAnalyticsConsent(enabled);if(enabled&&amount>0)await walletOperation('energy_analytics',{consent:true,noticeVersion:1,adult:true,expectedEnergy:amount});closeScreen({immediate:true});if(destination)openScreen(destination);}catch(e){state.error=errorText(e);}});}
</script>
<template><GameWindow :title="t('Поможем игре стать лучше?','Help make the game better?')"><img class="analytics-question-art" src="/assets/branding/ui/hud-player-portrait-v1.png" alt="">
  <p>{{t('Разрешите аналитику, чтобы находить неудобные окна и ошибки и улучшать Untouch.','Allow analytics to help identify confusing screens and errors and improve Untouch.')}}</p>
  <p v-if="reward>0" class="analytics-bonus">{{t('За первое согласие','For your first consent')}} <EnergyAmount :amount="reward" prefix="+"/></p>
  <p class="hint">{{t('Это добровольно. Вы можете продолжать играть без согласия и отозвать его в любой момент. Уже полученная энергия сохраняется.','This is optional. You can keep playing without consent and withdraw it at any time. Energy already received is yours to keep.')}}</p>
  <details><summary>{{t('Какие данные отправляются','What is sent')}}</summary><p>{{t('Яндекс Метрика получает названия окон и нажатий. Собственный журнал Untouch сохраняет события интерфейса и технические ошибки, связанные с игровым профилем, для поддержки и улучшения игры. Тексты сообщений, содержимое полей, коды приглашений и данные входа в эти события не включаются. Запись экрана и карта кликов выключены.','Yandex Metrika receives screen and button names. Untouch stores interface events and technical errors linked to your game profile for support and improvement. Events exclude message text, field contents, invitation codes and sign-in data. Screen recording and click maps are disabled.')}}</p></details>
  <template #footer><button class="primary full" :disabled="state.busy" @click="choose(true)">{{reward>0?t('Разрешить и получить бонус','Allow and collect bonus'):t('Разрешить аналитику','Allow analytics')}}</button><button class="text-button full" :disabled="state.busy" @click="choose(false)">{{t('Нет, спасибо','No, thanks')}}</button></template>
</GameWindow></template>
<style scoped>.analytics-question-art{display:block;width:86px;height:86px;object-fit:contain;margin:4px auto 12px}p{line-height:1.45}details{margin:12px 0}</style>
