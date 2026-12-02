<script setup lang="ts">
import {ref,computed} from 'vue';
import GameWindow from '../components/GameWindow.vue';
import {state,action,walletOperation} from '../services/game-store';
const text=ref(''),sent=ref(false),length=computed(()=>[...text.value.trim()].length);
const t=(ru:string,en:string)=>state.locale==='ru'?ru:en;
function submit(){void action(async()=>{await walletOperation('developer_feedback',{comment:text.value.trim()});sent.value=true;text.value='';});}
</script>
<template><GameWindow :title="t('Написать разработчику','Contact the developer')"><template #back>‹</template>
  <p v-if="sent" role="status">{{t('Спасибо! Сообщение принято.','Thank you! Your message was received.')}}</p>
  <template v-else><p>{{t('Расскажите о проблеме или предложите улучшение.','Report a problem or suggest an improvement.')}}</p>
    <label class="field-label">{{t('Сообщение','Message')}}<textarea v-model="text" rows="5" maxlength="1000" :disabled="state.busy"/></label>
    <small>{{length}} / 1000 · {{t('не менее 10 символов','at least 10 characters')}}</small>
    <button class="primary full" :disabled="state.busy||length<10||length>1000" @click="submit">{{t('Отправить','Send')}}</button>
  </template>
</GameWindow></template>
