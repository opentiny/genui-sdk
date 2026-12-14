<script setup lang="ts">
import { computed } from 'vue'
import MessageReasoning from '../MessageReasoning.vue'
import type { GenuiReasoningItem } from '../types'

const props = defineProps<{
  message: { content?: unknown }
  contentIndex: number
}>()

const item = computed<GenuiReasoningItem | undefined>(() => {
  const content = props.message.content
  return Array.isArray(content) ? (content[props.contentIndex] as GenuiReasoningItem) : undefined
})
</script>

<template>
  <MessageReasoning v-if="item" :text="item.text" :thinking="item.thinking" />
</template>