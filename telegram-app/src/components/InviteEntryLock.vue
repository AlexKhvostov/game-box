<script setup lang="ts">
import {state} from '../services/game-store';
</script>
<template>
  <div class="invite-entry-lock" role="status">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="4" y="10" width="16" height="12" rx="3"/><path d="M8 10V6a4 4 0 0 1 8 0v4m-4 5v3"/></svg>
    <p v-if="state.locale==='ru'">Вы уже не новый игрок.<br>Сыграно 100 игр или больше.</p>
    <p v-else>You are no longer a new player.<br>You have completed 100 games or more.</p>
  </div>
</template>
<style scoped>
.invite-entry-lock{display:flex;align-items:flex-start;gap:8px;margin:10px 0;line-height:1.4;font-size:13px}
.invite-entry-lock svg{width:24px;height:24px;flex:none;opacity:.8}
.invite-entry-lock p{margin:0;overflow-wrap:anywhere}
</style>
