<script setup lang="ts">
import {computed,ref,watch,watchEffect,onBeforeUnmount} from 'vue';
import UntouchOnboarding from '../onboarding/vue/UntouchOnboarding.vue';
import {abilitiesOnboarding} from '../onboarding/scenarios.js';
import type {OnboardingScenario} from '../onboarding/spotlight.js';
import {telegram} from '../platform/telegram';
import {OnboardingProgress} from '../domain/onboarding';
import {DurableStorage} from '../services/storage';
import {state,api,request,world,achievementPanel,impactActive} from '../services/game-store';
import {recordOwnEvent} from '../services/player-events';
import {registerOverlayBack} from '../services/ui-overlays';
const props=defineProps<{host:HTMLElement|null;ready:boolean}>();
const progress=new OnboardingProgress(new DurableStorage(),api.cacheNamespace());
const abilityCount=computed(()=>Number(state.config?.config.game.helmetEnabled!==false)+Number(state.config?.config.game.jumpEnabled!==false));
const scenario=computed(()=>{const value=abilitiesOnboarding(state.locale==='en'?'en':'ru');const items=value.items.filter(item=>item.target==='[data-onb-helmet]'?state.config?.config.game.helmetEnabled!==false:state.config?.config.game.jumpEnabled!==false);
  if(items.length===1){value.items=items as OnboardingScenario['items'];value.instruction=state.locale==='en'?'Enable it with the highlighted button.':'Включите усиление указанной кнопкой.';}return value;});
const visible=ref(false),remoteReady=ref(''),progressRevision=ref(0);
const foreground=ref(!document.hidden&&telegram()?.isActive!==false);
const attempts=computed(()=>achievementPanel.value.totalAttempts);
const threshold=computed(()=>state.platform?.onboarding?.abilityAttempts??5);
watchEffect(()=>{void progressRevision.value;const owner=state.profile?.id;state.onboardingDue=abilityCount.value>0&&!!owner&&remoteReady.value===owner&&state.platform?.onboarding?.enabled!==false&&progress.eligible(owner,attempts.value,threshold.value);});
let disposed=false,syncing='',lastSync='',activeOwner='',removeBack:(()=>void)|undefined;
const allowed=computed(()=>abilityCount.value>0&&foreground.value&&props.ready&&state.initialized&&state.parityContract===1&&!!state.profile&&!state.screen&&!state.windowClosing&&!state.busy&&!state.externalBusy&&!state.inviteNoticeOpen&&!world.value?.playing&&!impactActive.value);
function finish(acknowledged=false){
  if(visible.value)recordOwnEvent(acknowledged?'onboarding_confirmed':'onboarding_closed',{feature:'abilities-v1'});
  if(acknowledged&&activeOwner&&activeOwner===state.profile?.id){progress.complete(activeOwner);progressRevision.value++;void synchronize(activeOwner);}
  visible.value=false;state.externalBusy=false;removeBack?.();removeBack=undefined;activeOwner='';
}
async function synchronize(owner:string){
  if(syncing===owner||document.hidden||telegram()?.isActive===false||world.value?.playing)return;
  if(remoteReady.value===owner&&!progress.read(owner,attempts.value,threshold.value).pending)return;syncing=owner;
  try{if(remoteReady.value!==owner){const response=await request({action:'onboarding_state',expectedOwner:owner,scenarioIds:['abilities-v1']});
    if(disposed||owner!==state.profile?.id||response.owner!==owner||!Array.isArray(response.completed))return;
    if(response.completed.includes('abilities-v1'))progress.acknowledge(owner);
    progressRevision.value++;remoteReady.value=owner;}
    if(!disposed&&!document.hidden&&telegram()?.isActive!==false&&!world.value?.playing&&progress.read(owner,attempts.value,threshold.value).pending){
      const result=await request({action:'onboarding_complete',expectedOwner:owner,scenarioId:'abilities-v1'});
      if(owner===state.profile?.id&&result.owner===owner&&result.completed?.includes('abilities-v1'))progress.acknowledge(owner);
    }
  }catch{/* Retry at the next completed run or explicit request. */}
  finally{if(syncing===owner)syncing='';}
}
watch(()=>[state.profile?.id,attempts.value,state.parityContract,world.value?.playing],()=>{
  const owner=state.profile?.id;if(!owner||state.parityContract!==1||world.value?.playing||document.hidden)return;
  progress.read(owner,attempts.value,threshold.value);
  const key=`${owner}:${attempts.value}`;
  if(key!==lastSync){lastSync=key;void synchronize(owner);}
},{immediate:true});
watch(()=>[allowed.value,remoteReady.value,state.onboardingRequest],()=>{
  const owner=state.profile?.id;if(!owner||!allowed.value||!state.onboardingRequest)return;
  const manual=state.onboardingRequest==='manual';
  if(!manual&&remoteReady.value!==owner)return;
  state.onboardingRequest='';
  if(!manual&&(state.platform?.onboarding?.enabled===false||!progress.eligible(owner,attempts.value,threshold.value)))return;
  activeOwner=owner;state.externalBusy=true;visible.value=true;recordOwnEvent('onboarding_shown',{feature:'abilities-v1'});
  removeBack=registerOverlayBack(()=>finish(false),'onboarding');
});
watch(()=>state.profile?.id,owner=>{if(activeOwner&&owner!==activeOwner)finish();});
const hidden=()=>{foreground.value=!document.hidden&&telegram()?.isActive!==false;if(!foreground.value&&visible.value)finish();else if(foreground.value&&state.profile?.id&&state.parityContract===1)void synchronize(state.profile.id);};
document.addEventListener('visibilitychange',hidden);
telegram()?.onEvent('deactivated',hidden);telegram()?.onEvent('activated',hidden);
onBeforeUnmount(()=>{disposed=true;state.onboardingDue=false;document.removeEventListener('visibilitychange',hidden);telegram()?.offEvent('deactivated',hidden);telegram()?.offEvent('activated',hidden);if(visible.value)finish();});
</script>
<template><UntouchOnboarding :model-value="visible" :host="host" :scenario="scenario" @close="finish($event.reason==='acknowledged')" @unavailable="finish()"/></template>
