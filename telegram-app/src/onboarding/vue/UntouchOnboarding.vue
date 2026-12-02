<script setup lang="ts">
import {watch, nextTick, onBeforeUnmount} from 'vue';
import {showOnboarding} from '../spotlight.js';
import type {OnboardingScenario, OnboardingController, OnboardingClose} from '../spotlight.js';
import '../spotlight.css';

const props = defineProps<{modelValue: boolean; host: HTMLElement | null; scenario: OnboardingScenario}>();
const emit = defineEmits<{
  'update:modelValue': [value: boolean];
  close: [event: OnboardingClose];
  unavailable: [error: Error];
}>();
let controller: OnboardingController | undefined;
let revision = 0;
watch(() => [props.modelValue, props.host, props.scenario] as const, async () => {
  const current = ++revision;
  controller?.destroy();
  controller = undefined;
  if (!props.modelValue || !props.host) return;
  await nextTick();
  if (current !== revision || !props.modelValue || !props.host) return;
  try {
    controller = showOnboarding(props.host, props.scenario, {onClose: event => {
      controller = undefined;
      emit('update:modelValue', false);
      emit('close', event);
    }});
  } catch (error) {
    emit('unavailable', error instanceof Error ? error : new Error(String(error)));
    emit('update:modelValue', false);
  }
}, {immediate: true, flush: 'post'});
onBeforeUnmount(() => {++revision; controller?.destroy();});
</script>
<template><!-- Visual DOM is mounted into the real arena host. --></template>
