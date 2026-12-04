<script setup lang="ts">
import '@opentiny/tiny-robot/dist/style.css'
import { computed, h } from 'vue'
import { TrBubbleList, TrBubbleProvider } from '@opentiny/tiny-robot'
import type { BubbleProps, BubbleRoleConfig } from '@opentiny/tiny-robot'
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

/** 气泡内容项：沿用 tiny-robot 的 messages 多段渲染能力 */
interface ContentItem {
  type: string
  id: string
  [key: string]: unknown
}

type ThreadBubble = BubbleProps & { messages?: ContentItem[] }

const roles: Record<string, BubbleRoleConfig> = {
  user: {
    placement: 'end',
    maxWidth: '78%',
    avatar: h(IconUser, { style: { fontSize: '32px' } })
  },
  assistant: {
    placement: 'start',
    maxWidth: '100%',
    customContentField: 'messages',
    avatar: h(IconAi, { style: { fontSize: '32px' } })
  }
}

const contentRenderers = {
  'sence-tool': (item: Record<string, any>) =>
    h(ToolCallCard, { tool: item.tool, params: item.params }),
  'sence-reasoning': (item: Record<string, any>) => h(MessageReasoning, { text: item.text }),
  'sence-result': (item: Record<string, any>) =>
    h(ResultCard, {
      result: item.result,
      onViewJson: () => emit('view-json'),
      onCompare: () => emit('compare')
    }),
  'sence-stats': (item: Record<string, any>) =>
    h(StatsCard, { pane: item.pane, open: item.open, onToggle: () => emit('toggle-stats') })
}

const items = computed<ThreadBubble[]>(() => [
  { id: 'query', role: 'user', content: props.scenario.query },
  {
    id: 'answer',
    role: 'assistant',
    messages: [
      { type: 'sence-tool', id: 'tool', tool: props.scenario.tool, params: props.scenario.toolParams },
      { type: 'sence-reasoning', id: 'reasoning', text: props.scenario.thinking },
      { type: 'sence-result', id: 'result', result: props.scenario.result },
      { type: 'sence-stats', id: 'stats', pane: props.pane, open: props.statsOpen }
    ]
  }
])
</script>

<template>
  <div class="thread">
    <tr-bubble-provider :content-renderers="contentRenderers">
      <tr-bubble-list :items="items" :roles="roles" />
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

/* 助手消息：内容直接铺开，不要气泡底色，贴合设计稿的卡片式回答 */
.thread :deep(.tr-bubble.placement-start) .tr-bubble__content {
  padding: 0;
  background: transparent;
  border-radius: 0;
  box-shadow: none;
}

.thread :deep(.tr-bubble.placement-start) .tr-bubble__content-items {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.thread :deep(.tr-bubble__avatar) {
  display: flex;
  flex: 0 0 auto;
  align-items: center;
}

.thread :deep(.tr-bubble__avatar > svg) {
  display: block;
}

/* 用户消息：浅蓝气泡 */
.thread :deep(.tr-bubble.placement-end) .tr-bubble__content {
  padding: 10px 18px;
  font-size: 14.5px;
  line-height: 24px;
  color: var(--c-text);
  background: var(--c-bubble-user);
  border-radius: 20px;
}

.thread :deep(.tr-bubble__content-wrapper) {
  max-width: 100%;
}
</style>
