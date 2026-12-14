<script setup lang="ts">
import { computed, inject, ref } from 'vue'
import type { ScenarioPane } from '../../data/cases'
import type { GenuiStatsItem } from '../types'
import { GENUI_PANE_LABEL } from './context'
import StatsCard from '../../components/StatsCard.vue'

const props = defineProps<{
  message: { content?: unknown }
  contentIndex: number
}>()

const item = computed<GenuiStatsItem | undefined>(() => {
  const content = props.message.content
  return Array.isArray(content) ? (content[props.contentIndex] as GenuiStatsItem) : undefined
})

const label = inject(GENUI_PANE_LABEL, '')
// 每轮独立展开 / 收起，默认展开
const open = ref(true)

const pane = computed<ScenarioPane>(() => ({
  label,
  codeTitle: '',
  tone: 'green',
  statsAccent: item.value?.accent ?? 'dark',
  stats: {
    input: item.value?.input ?? '—',
    output: item.value?.output ?? '—',
    duration: item.value?.duration ?? '—'
  },
  code: []
}))
</script>

<template>
  <StatsCard v-if="item" :pane="pane" :open="open" @toggle="open = !open" />
</template>