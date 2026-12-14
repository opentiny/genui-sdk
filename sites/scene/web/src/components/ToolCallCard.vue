<script setup lang="ts">
import { ref } from 'vue'
import Icon from './Icon.vue'

const props = defineProps<{
  tool: { status: string; name: string; suffix: string }
  params: string
  /** 工具完整返回结果（实时对话时展示） */
  result?: string
  /** 工具调用进行中 */
  running?: boolean
}>()

const open = ref(false)
const copied = ref(false)

async function copyParams() {
  try {
    await navigator.clipboard.writeText(props.params)
    copied.value = true
    window.setTimeout(() => (copied.value = false), 1600)
  } catch {
    copied.value = false
  }
}
</script>

<template>
  <div class="tool-card" :class="{ 'is-open': open }">
    <div class="tool-card__row">
      <button class="tool-card__main" type="button" @click="open = !open">
        <Icon name="history" :size="15" class="tool-card__icon" :class="{ 'is-running': running }" />
        <span class="tool-card__status">{{ tool.status }}</span>
        <span class="tool-card__name">{{ tool.name }}</span>
        <span class="tool-card__suffix">{{ tool.suffix }}</span>
      </button>

      <div class="tool-card__actions">
        <button class="icon-btn" type="button" :title="copied ? '已复制' : '复制调用参数'" @click="copyParams">
          <Icon name="copy" :size="15" />
        </button>
        <button
          class="icon-btn tool-card__chevron"
          :class="{ 'is-open': open }"
          type="button"
          :title="open ? '收起调用参数' : '展开调用参数'"
          @click="open = !open"
        >
          <Icon name="chevron-right" :size="15" />
        </button>
      </div>
    </div>

    <div v-if="open" class="tool-card__detail">
      <pre class="tool-card__params">{{ params }}</pre>
      <template v-if="result">
        <div class="tool-card__result-label">返回结果</div>
        <pre class="tool-card__params tool-card__result">{{ result }}</pre>
      </template>
    </div>
  </div>
</template>

<style scoped>
.tool-card {
  border: 1px solid #ededed;
  border-radius: 10px;
  background: #fff;
  box-shadow: 0 1px 2px rgba(23, 44, 86, 0.03);
}

.tool-card__row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  height: 42px;
  padding: 0 12px 0 14px;
}

.tool-card__main {
  display: inline-flex;
  gap: 7px;
  align-items: center;
  min-width: 0;
  font-size: 13.5px;
}

.tool-card__icon {
  color: var(--c-text-3);
}

.tool-card__status,
.tool-card__suffix {
  color: var(--c-text-3);
}

.tool-card__name {
  color: var(--c-text);
}

.tool-card__actions {
  display: flex;
  flex: 0 0 auto;
  gap: 4px;
  align-items: center;
  color: var(--c-text-3);
}

.icon-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  color: inherit;
  border-radius: 6px;
  transition: background-color 0.18s ease, color 0.18s ease;
}

.icon-btn:hover {
  color: var(--c-text);
  background: var(--c-fill-2);
}

.tool-card__chevron {
  transition: transform 0.2s ease, background-color 0.18s ease;
}

.tool-card__chevron.is-open {
  transform: rotate(90deg);
}

.tool-card__params {
  padding: 10px 14px 12px;
  margin: 0;
  font-family: var(--font-mono);
  font-size: 12px;
  line-height: 20px;
  color: var(--c-text-2);
  white-space: pre-wrap;
  word-break: break-word;
  max-height: 300px;
  overflow-y: auto;
}

.tool-card__detail {
  border-top: 1px dashed var(--c-border-light);
}

.tool-card__detail .tool-card__params {
  border-top: 0;
}

.tool-card__result-label {
  padding: 8px 14px 0;
  font-size: 12px;
  color: var(--c-text-3);
  border-top: 1px dashed var(--c-border-light);
}

.tool-card__icon.is-running {
  animation: tool-spin 1.2s linear infinite;
}

@keyframes tool-spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
