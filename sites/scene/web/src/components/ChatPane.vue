<script setup lang="ts">
import { computed, h, provide } from 'vue'
import { TrChatUI } from '@opentiny/tiny-robot-chat'
import { IconAi, IconUser } from '@opentiny/tiny-robot-svgs'
import type { Scenario, ScenarioPane } from '../data/cases'
import type { GenuiChatController } from '../chat/use-genui-chat'
import { GENUI_PANE_ACTIONS, GENUI_PANE_LABEL } from '../chat/renderers/context'
import { genuiContentRendererMatches } from '../chat/renderers'
import GenuiProvider from '../chat/GenuiProvider.vue'
import ChatThread from '../chat/ChatThread.vue'

const props = defineProps<{
  scenario: Scenario
  pane: ScenarioPane
  statsOpen: boolean
  /** 传入 controller 时为实时对话面板（TrChatUI），否则静态案例展示 */
  controller?: GenuiChatController
}>()

const emit = defineEmits<{
  (event: 'toggle-stats'): void
  (event: 'view-json'): void
  (event: 'compare'): void
}>()

const isLive = computed(() => Boolean(props.controller))

// 每个面板独立的 action 集合：复用面板提供 getToolResult，对照面板不提供
provide(
  GENUI_PANE_ACTIONS,
  props.controller?.reuse ? { getToolResult: props.controller.getToolResultAction } : {}
)
provide(GENUI_PANE_LABEL, props.pane.label)

const chatUi = computed(() => ({
  header: false as const,
  history: false as const,
  welcome: false as const,
  prompts: false as const,
  model: false as const,
  mcp: false as const,
  extensions: false as const,
  anchor: false as const,
  sender: false as const,
  layout: {
    showScrollToBottom: true,
    leftAside: false as const,
    rightAside: false as const,
    panelPadding: 0,
    contentMaxWidth: '100%'
  },
  bubble: {
    autoScroll: true,
    bubbleProvider: {
      contentRendererMatches: genuiContentRendererMatches
    },
    bubbleList: {
      contentRenderMode: 'split' as const,
      roleConfigs: {
        user: { placement: 'end' as const, avatar: h(IconUser, { style: { fontSize: '32px' } }) },
        assistant: { placement: 'start' as const, avatar: h(IconAi, { style: { fontSize: '32px' } }) }
      }
    }
  }
}))

const isEmpty = computed(() => isLive.value && (props.controller?.messages.value.length ?? 0) === 0)
</script>

<template>
  <div class="chat-pane">
    <div class="pane-divider">
      <span class="pane-divider__line"></span>
      <span class="pane-divider__label">{{ pane.label }}</span>
      <span class="pane-divider__line"></span>
    </div>

    <!-- 实时对话：TrChatUI（tiny-robot-chat 1.0.1） -->
    <template v-if="isLive && controller">
      <div class="chat-pane__live">
        <GenuiProvider>
          <TrChatUI :data="controller.data.value" :ui="chatUi" class="chat-pane__tr" />
        </GenuiProvider>
        <div v-if="isEmpty" class="chat-pane__empty">
          在下方输入问题开始真实对话，工具调用结果将固定返回 mock 数据
        </div>
      </div>
    </template>

    <!-- 静态案例：沿用原有展示 -->
    <div v-else class="chat-pane__scroll">
      <ChatThread
        :scenario="scenario"
        :pane="pane"
        :stats-open="statsOpen"
        @toggle-stats="emit('toggle-stats')"
        @view-json="emit('view-json')"
        @compare="emit('compare')"
      />
    </div>
  </div>
</template>

<style scoped>
.chat-pane {
  position: relative;
  display: flex;
  flex-direction: column;
  min-height: 0;
  height: 100%;
}

.pane-divider {
  display: flex;
  gap: 12px;
  align-items: center;
  flex: 0 0 auto;
  padding: 18px 24px 0;
  margin-bottom: 12px;
}

.pane-divider__line {
  flex: 1 1 auto;
  height: 1px;
  background-image: linear-gradient(to right, #dcdfe6 0, #dcdfe6 4px, transparent 4px, transparent 8px);
  background-size: 8px 1px;
  background-repeat: repeat-x;
}

.pane-divider__label {
  flex: 0 0 auto;
  font-size: 12.5px;
  color: var(--c-text-3);
}

.chat-pane__live {
  position: relative;
  flex: 1 1 auto;
  min-height: 0;
}

/* 主题包裹层（TinyConfigProvider 等）不传递 flex 高度，
   用绝对定位给 TrChatUI 一个确定尺寸的盒子，避免内容盖住下方统计卡片。
   TrChatUI 根节点不带父组件 scope id，需用 :deep 穿透。 */
.chat-pane__live :deep(.chat-pane__tr) {
  position: absolute;
  inset: 0;
  /* TrChatUI 根节点自带 height:100vh，会撑破面板；交还给 inset 控制 */
  height: auto;
  min-height: 0;
}

.chat-pane__empty {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 32px;
  font-size: 13px;
  color: var(--c-text-3);
  text-align: center;
  pointer-events: none;
}

.chat-pane__scroll {
  flex: 1 1 auto;
  min-height: 0;
  padding: 0 24px 28px;
  overflow-y: auto;
}

/* 助手消息：内容直接铺开，不要气泡底色，贴合设计稿的卡片式回答 */
.chat-pane :deep(.tr-bubble.placement-start) .tr-bubble__content {
  padding: 0;
  background: transparent;
  border-radius: 0;
  box-shadow: none;
}

/* 用户消息：浅蓝气泡 */
.chat-pane :deep(.tr-bubble.placement-end) .tr-bubble__content {
  padding: 10px 18px;
  font-size: 14.5px;
  line-height: 24px;
  color: var(--c-text);
  background: var(--c-bubble-user);
  border-radius: 20px;
}

.chat-pane :deep(.tr-bubble__avatar) {
  display: flex;
  flex: 0 0 auto;
  align-items: center;
}

.chat-pane :deep(.tr-bubble__avatar > svg) {
  display: block;
}

/* 窄屏时压缩两侧留白，让双栏对比不至于裁掉卡片右边缘 */
@media (max-width: 1400px) {
  .pane-divider {
    padding-right: 12px;
    padding-left: 12px;
  }

  .chat-pane__scroll {
    padding-right: 12px;
    padding-left: 12px;
  }
}
</style>