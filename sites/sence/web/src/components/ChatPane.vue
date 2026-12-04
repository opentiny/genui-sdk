<script setup lang="ts">
import { nextTick, onMounted, ref } from 'vue'
import { IconArrowDown } from '@opentiny/tiny-robot-svgs'
import type { Scenario, ScenarioPane } from '../data/cases'
import ChatThread from '../chat/ChatThread.vue'

defineProps<{ scenario: Scenario; pane: ScenarioPane; statsOpen: boolean }>()

const emit = defineEmits<{
  (event: 'toggle-stats'): void
  (event: 'view-json'): void
  (event: 'compare'): void
}>()

const scrollEl = ref<HTMLElement | null>(null)
const atBottom = ref(true)

function updateAtBottom() {
  const el = scrollEl.value
  if (!el) return
  atBottom.value = el.scrollHeight - el.scrollTop - el.clientHeight < 24
}

function scrollToBottom() {
  const el = scrollEl.value
  if (!el) return
  el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' })
}

onMounted(async () => {
  await nextTick()
  const el = scrollEl.value
  if (el) el.scrollTop = el.scrollHeight
  updateAtBottom()
})
</script>

<template>
  <div class="chat-pane">
    <div ref="scrollEl" class="chat-pane__scroll" @scroll="updateAtBottom">
      <div class="pane-divider">
        <span class="pane-divider__line"></span>
        <span class="pane-divider__label">{{ pane.label }}</span>
        <span class="pane-divider__line"></span>
      </div>

      <ChatThread
        :scenario="scenario"
        :pane="pane"
        :stats-open="statsOpen"
        @toggle-stats="emit('toggle-stats')"
        @view-json="emit('view-json')"
        @compare="emit('compare')"
      />
    </div>

    <!-- 沿用 GenuiChat 的「回到最新」按钮，仅在向上滚动时出现 -->
    <button
      v-show="!atBottom"
      type="button"
      class="chat-pane__to-bottom"
      aria-label="回到最新"
      @click="scrollToBottom"
    >
      <IconArrowDown />
    </button>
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

.chat-pane__scroll {
  flex: 1 1 auto;
  min-height: 0;
  padding: 18px 24px 28px;
  overflow-y: auto;
}

.pane-divider {
  display: flex;
  gap: 12px;
  align-items: center;
  margin-bottom: 20px;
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

.chat-pane__to-bottom {
  position: absolute;
  left: 50%;
  bottom: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  color: var(--c-text-2);
  cursor: pointer;
  background: #fff;
  border: 1px solid var(--c-border);
  border-radius: 50%;
  box-shadow: 0 6px 16px rgb(20 40 80 / 10%);
  transform: translateX(-50%);
}

.chat-pane__to-bottom > svg {
  width: 18px;
  height: 18px;
}

.chat-pane__to-bottom:hover {
  color: var(--c-text);
}

/* 窄屏时压缩两侧留白，让双栏对比不至于裁掉卡片右边缘 */
@media (max-width: 1400px) {
  .chat-pane__scroll {
    padding-right: 12px;
    padding-left: 12px;
  }
}
</style>