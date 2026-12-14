<script setup lang="ts">
import { computed } from 'vue'
import type { GenuiStatsItem } from '../types'

const props = defineProps<{
  message: { content?: unknown }
  contentIndex: number
}>()

const item = computed<GenuiStatsItem | undefined>(() => {
  const content = props.message.content
  return Array.isArray(content) ? (content[props.contentIndex] as GenuiStatsItem) : undefined
})
</script>

<template>
  <div v-if="item" class="turn-stats" :class="`is-${item.accent}`">
    <span class="turn-stats__label">本轮调用</span>
    <span class="turn-stats__cell">输入 <b>{{ item.input }}</b> tokens</span>
    <span class="turn-stats__cell">输出 <b>{{ item.output }}</b> tokens</span>
    <span class="turn-stats__cell">耗时 <b>{{ item.duration }}</b> s</span>
  </div>
</template>

<style scoped>
.turn-stats {
  display: flex;
  flex-wrap: wrap;
  gap: 6px 18px;
  align-items: center;
  padding: 8px 14px;
  font-size: 12.5px;
  color: var(--c-text-3);
  background: var(--c-fill-2);
  border: 1px solid var(--c-border-light);
  border-radius: 10px;
}

.turn-stats__label {
  font-weight: 600;
  color: var(--c-text-2);
}

.turn-stats__cell b {
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}

.turn-stats.is-green .turn-stats__cell b {
  color: var(--c-green-data);
}

.turn-stats.is-dark .turn-stats__cell b {
  color: var(--c-text);
}
</style>