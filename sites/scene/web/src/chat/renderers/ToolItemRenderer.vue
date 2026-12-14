<script setup lang="ts">
import { computed } from 'vue'
import ToolCallCard from '../../components/ToolCallCard.vue'
import type { GenuiToolItem } from '../types'

const props = defineProps<{
  message: { content?: unknown }
  contentIndex: number
}>()

const item = computed<GenuiToolItem | undefined>(() => {
  const content = props.message.content
  return Array.isArray(content) ? (content[props.contentIndex] as GenuiToolItem) : undefined
})

const STATUS_TEXT: Record<string, string> = {
  running: '调用中',
  success: '已调用',
  error: '调用失败'
}

const tool = computed(() => ({
  status: STATUS_TEXT[item.value?.status ?? 'running'] ?? '已调用',
  name: item.value?.name ?? '',
  suffix: '工具'
}))

const resultText = computed(() => {
  const result = item.value?.result
  if (result === undefined) return ''
  return typeof result === 'string' ? result : JSON.stringify(result, null, 2)
})
</script>

<template>
  <ToolCallCard
    v-if="item"
    :tool="tool"
    :params="item.arguments || '{}'"
    :result="resultText"
    :running="item.status === 'running'"
  />
</template>