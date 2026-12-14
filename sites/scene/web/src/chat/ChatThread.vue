<script setup lang="ts">
import { computed, defineComponent, h } from 'vue'
import { TrBubbleList, TrBubbleProvider, type BubbleContentRendererMatch, type BubbleMessage } from '@opentiny/tiny-robot'
import { IconAi, IconUser } from '@opentiny/tiny-robot-svgs'
import type { Scenario, ScenarioPane } from '../data/cases'
import ResultCard from '../components/ResultCard.vue'
import StatsCard from '../components/StatsCard.vue'
import ToolCallCard from '../components/ToolCallCard.vue'
import MessageReasoning from './MessageReasoning.vue'

const props = defineProps<{ scenario: Scenario; pane: ScenarioPane; statsOpen: boolean }>()

const emit = defineEmits<{
  (event: 'toggle-stats'): void
  (event: 'view-json'): void
  (event: 'compare'): void
}>()

/** 静态案例内容项 */
interface StaticContentItem {
  type: string
  [key: string]: unknown
}

const itemOf = (message: BubbleMessage, contentIndex: number): StaticContentItem =>
  (Array.isArray(message.content) ? message.content[contentIndex] : {}) as StaticContentItem

/** 1.0.1 的渲染器为组件（props: message + contentIndex），用 defineComponent 包一层 */
const ToolContent = defineComponent({
  props: { message: { type: Object, required: true }, contentIndex: { type: Number, required: true } },
  setup(renderProps) {
    return () => {
      const item = itemOf(renderProps.message as BubbleMessage, renderProps.contentIndex)
      return h(ToolCallCard, { tool: item.tool as Scenario['tool'], params: item.params as string })
    }
  }
})

const ReasoningContent = defineComponent({
  props: { message: { type: Object, required: true }, contentIndex: { type: Number, required: true } },
  setup(renderProps) {
    return () => {
      const item = itemOf(renderProps.message as BubbleMessage, renderProps.contentIndex)
      return h(MessageReasoning, { text: item.text as string })
    }
  }
})

const ResultContent = defineComponent({
  props: { message: { type: Object, required: true }, contentIndex: { type: Number, required: true } },
  setup(renderProps) {
    return () => {
      const item = itemOf(renderProps.message as BubbleMessage, renderProps.contentIndex)
      return h(ResultCard, {
        result: item.result as Scenario['result'],
        onViewJson: () => emit('view-json'),
        onCompare: () => emit('compare')
      })
    }
  }
})

const StatsContent = defineComponent({
  props: { message: { type: Object, required: true }, contentIndex: { type: Number, required: true } },
  setup(renderProps) {
    return () => {
      const item = itemOf(renderProps.message as BubbleMessage, renderProps.contentIndex)
      return h(StatsCard, { pane: item.pane as ScenarioPane, open: item.open as boolean, onToggle: () => emit('toggle-stats') })
    }
  }
})

const contentRendererMatches: BubbleContentRendererMatch[] = [
  { find: (_message, content) => content.type === 'scene-tool', renderer: ToolContent },
  { find: (_message, content) => content.type === 'scene-reasoning', renderer: ReasoningContent },
  { find: (_message, content) => content.type === 'scene-result', renderer: ResultContent },
  { find: (_message, content) => content.type === 'scene-stats', renderer: StatsContent },
  { find: (_message, content) => content.type === 'text', renderer: defineComponent({
    props: { message: { type: Object, required: true }, contentIndex: { type: Number, required: true } },
    setup(renderProps) {
      return () => {
        const item = itemOf(renderProps.message as BubbleMessage, renderProps.contentIndex)
        return h('p', { class: 'static-text' }, String(item.text ?? ''))
      }
    }
  }) }
]

const roleConfigs = {
  user: { placement: 'end' as const, avatar: h(IconUser, { style: { fontSize: '32px' } }) },
  assistant: { placement: 'start' as const, avatar: h(IconAi, { style: { fontSize: '32px' } }) }
}

const items = computed<BubbleMessage[]>(() => [
  { id: 'query', role: 'user', content: props.scenario.query },
  {
    id: 'answer',
    role: 'assistant',
    content: [
      { type: 'scene-tool', id: 'tool', tool: props.scenario.tool, params: props.scenario.toolParams },
      { type: 'scene-reasoning', id: 'reasoning', text: props.scenario.thinking },
      { type: 'scene-result', id: 'result', result: props.scenario.result },
      { type: 'scene-stats', id: 'stats', pane: props.pane, open: props.statsOpen }
    ]
  }
])
</script>

<template>
  <div class="thread">
    <tr-bubble-provider :content-renderer-matches="contentRendererMatches">
      <tr-bubble-list :messages="items" :role-configs="roleConfigs" content-render-mode="split" />
    </tr-bubble-provider>
  </div>
</template>

<style scoped>
.thread {
  --tr-text-primary: var(--c-text);

  padding-bottom: 4px;
}

.thread :deep(.tr-bubble-list) {
  gap: 18px;
}

.thread :deep(.tr-bubble__content-items) {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.thread :deep(.static-text) {
  margin: 0;
  font-size: 14px;
  line-height: 24px;
  color: var(--c-text);
}
</style>