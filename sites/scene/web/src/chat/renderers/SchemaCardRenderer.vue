<script setup lang="ts">
import { computed, inject } from 'vue'
import { GenuiRenderer } from '@opentiny/genui-sdk-vue/renderer'
import type { GenuiSchemaCardItem } from '../types'
import { GENUI_PANE_ACTIONS } from './context'

const props = defineProps<{
  message: { content?: unknown }
  contentIndex: number
}>()

const item = computed<GenuiSchemaCardItem | undefined>(() => {
  const content = props.message.content
  return Array.isArray(content) ? (content[props.contentIndex] as GenuiSchemaCardItem) : undefined
})

const actions = inject(GENUI_PANE_ACTIONS, {})
</script>

<template>
  <div v-if="item" class="schema-card-wrap">
    <GenuiRenderer :id="item.id" :content="item.content" :custom-actions="actions" />
  </div>
</template>

<style scoped>
.schema-card-wrap {
  width: 100%;
  min-width: 0;
}
</style>