<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue'
import type { Scenario } from '../data/cases'
import BaseModal from '../components/BaseModal.vue'
import CaseInfoModal from '../components/CaseInfoModal.vue'
import ChatPane from '../components/ChatPane.vue'
import CodePane from '../components/CodePane.vue'
import ComposerBar from '../components/ComposerBar.vue'
import DataCompareModal from '../components/DataCompareModal.vue'
import Icon from '../components/Icon.vue'
import { useGenuiChat } from '../chat/use-genui-chat'
import { loadLlmConfig, saveLlmConfig } from '../chat/playground-config'
import { getModels } from '../api/models'

const props = defineProps<{ scenario: Scenario }>()

type CompareMode = 'chat' | 'code'

const compareMode = ref<CompareMode>('chat')
const introOpen = ref(false)
const statsOpen = ref<boolean[]>([true, true])
const codeOpen = ref<boolean[]>([false, false])
const activeModal = ref<'info' | 'compare' | null>(null)

/** 「复用工具调用结果」案例为真实对话演示，其余案例保持静态展示 */
const isLiveCase = props.scenario.id === 'tool-call-reuse'

const llmConfig = reactive(loadLlmConfig())
const modelOptions = ref<string[]>([])
const modelsError = ref('')
const hint = ref('')

const leftChat = isLiveCase ? useGenuiChat(true, () => llmConfig) : null
const rightChat = isLiveCase ? useGenuiChat(false, () => llmConfig) : null

const processing = computed(() => Boolean(leftChat?.isProcessing.value || rightChat?.isProcessing.value))

watch(
  llmConfig,
  (value) => {
    saveLlmConfig(value)
  },
  { deep: true }
)

function showHint(text: string) {
  hint.value = text
  window.setTimeout(() => (hint.value = ''), 3000)
}

onMounted(async () => {
  if (!isLiveCase) return

  await Promise.all([leftChat?.ensureConversation(), rightChat?.ensureConversation()])

  try {
    const models = await getModels()
    modelOptions.value = models.map((model) => model.name)
    if (!llmConfig.model || !modelOptions.value.includes(llmConfig.model)) {
      llmConfig.model =
        modelOptions.value.find((name) => name.includes('qwen3-coder')) || modelOptions.value[0] || ''
    }
  } catch (error) {
    console.error('[scene] load models failed:', error)
    modelsError.value = '无法连接演练场服务（默认 localhost:3008），请先启动：pnpm --filter genui-sdk-playground-server dev'
  }
})

async function submit(text: string) {
  if (!isLiveCase || !leftChat || !rightChat) {
    showHint('演示页面：该案例对话与数据均为静态示例')
    return
  }
  if (!llmConfig.model) {
    showHint(modelsError.value || '请先选择模型')
    return
  }
  await Promise.all([leftChat.send(text), rightChat.send(text)])
}

function cancel() {
  void leftChat?.abort()
  void rightChat?.abort()
}

async function resetChats() {
  await Promise.all([leftChat?.reset(), rightChat?.reset()])
}

function switchMode(mode: CompareMode) {
  compareMode.value = mode
  if (mode === 'chat') {
    codeOpen.value = [false, false]
  }
}

function closeCode(index: number) {
  codeOpen.value[index] = false
}

/** 实时代码栏：展示本轮生成的 schemaJson；静态案例沿用预置代码 */
function codeLines(index: number): string[] {
  const chat = index === 0 ? leftChat : rightChat
  const schemaJson = chat?.lastSchemaJson.value
  if (!isLiveCase || !schemaJson) {
    if (isLiveCase) {
      return ['// 对话生成后，这里展示本轮的 schemaJson']
    }
    return props.scenario.panes[index].code
  }
  try {
    return JSON.stringify(JSON.parse(schemaJson), null, 2).split('\n')
  } catch {
    return schemaJson.split('\n')
  }
}

const composerTip = computed(() => {
  if (hint.value) return hint.value
  if (modelsError.value) return modelsError.value
  if (isLiveCase) {
    return '真实对话演示 · 工具结果固定 mock · 左栏启用结果复用，右栏不启用'
  }
  return '内容由AI生成，仅供参考'
})
</script>

<template>
  <section class="case">
    <header class="case__head">
      <div class="case__head-text">
        <h1 class="case__title">{{ scenario.title }}</h1>
        <p class="case__intro" :class="{ 'is-open': introOpen }">
          <span class="case__intro-text">
            <span class="case__intro-label">背景介绍：</span>{{ scenario.intro }}
          </span>
          <button class="case__intro-more" type="button" @click="introOpen = !introOpen">
            {{ introOpen ? '收起' : '查看更多' }}
          </button>
        </p>
      </div>

      <div class="case__head-tools">
        <template v-if="isLiveCase">
          <select v-model="llmConfig.model" class="model-select" title="选择模型">
            <option v-if="!modelOptions.length" value="">模型加载中…</option>
            <option v-for="name in modelOptions" :key="name" :value="name">{{ name }}</option>
          </select>
          <button class="tool-btn" type="button" title="清空两栏对话" @click="resetChats">
            <Icon name="close" :size="14" />
            清空对话
          </button>
        </template>

        <button class="tool-btn" type="button" @click="activeModal = 'info'">
          <Icon name="info" :size="14" />
          案例说明
        </button>
        <button class="tool-btn" type="button" @click="activeModal = 'compare'">
          <Icon name="chart" :size="14" />
          数据对比
        </button>

        <div class="segmented">
          <button
            type="button"
            :class="{ 'is-active': compareMode === 'chat' }"
            @click="switchMode('chat')"
          >
            对话对比
          </button>
          <button
            type="button"
            :class="{ 'is-active': compareMode === 'code' }"
            @click="switchMode('code')"
          >
            代码对比
          </button>
        </div>
      </div>
    </header>

    <div class="case__body">
      <div v-if="compareMode === 'code'" class="code-compare">
        <div class="code-compare__head">
          <span v-for="pane in scenario.panes" :key="pane.codeTitle" class="code-compare__title">
            {{ pane.codeTitle }}
          </span>
          <button class="code-compare__close" type="button" title="回到对话对比" @click="switchMode('chat')">
            <Icon name="close" :size="16" />
          </button>
        </div>

        <div class="code-compare__cols">
          <CodePane
            v-for="(pane, index) in scenario.panes"
            :key="pane.codeTitle"
            :lines="codeLines(index)"
            :tone="pane.tone"
            show-bands
          />
        </div>
      </div>

      <div v-else class="panes">
        <div v-for="(pane, index) in scenario.panes" :key="pane.label" class="panes__col">
          <CodePane
            v-if="codeOpen[index]"
            :lines="codeLines(index)"
            title="查看Json"
            :tone="pane.tone"
            closable
            @close="closeCode(index)"
          />
          <ChatPane
            v-else
            :scenario="scenario"
            :pane="pane"
            :stats-open="statsOpen[index]"
            :controller="index === 0 ? leftChat ?? undefined : rightChat ?? undefined"
            @toggle-stats="statsOpen[index] = !statsOpen[index]"
            @view-json="codeOpen[index] = true"
            @compare="activeModal = 'compare'"
          />
        </div>
      </div>
    </div>

    <footer class="case__foot">
      <ComposerBar
        :placeholder="scenario.query"
        :initial-text="isLiveCase ? scenario.query : ''"
        :loading="processing"
        :tip="composerTip"
        @submit="submit"
        @cancel="cancel"
      />
    </footer>

    <BaseModal v-if="activeModal === 'info'" title="案例说明" width="720px" @close="activeModal = null">
      <CaseInfoModal :scenario="scenario" />
    </BaseModal>

    <BaseModal v-if="activeModal === 'compare'" title="数据对比" width="1120px" @close="activeModal = null">
      <DataCompareModal :panes="scenario.panes" @close="activeModal = null" />
    </BaseModal>
  </section>
</template>

<style scoped>
.case {
  display: flex;
  flex-direction: column;
  height: 100%;
  background: var(--c-bg);
}

.case__head {
  display: flex;
  flex: 0 0 auto;
  gap: 24px;
  align-items: flex-start;
  justify-content: space-between;
  padding: 20px 24px 14px;
}

.case__head-text {
  min-width: 0;
}

.case__title {
  font-size: 21px;
  font-weight: 700;
  line-height: 30px;
  color: var(--c-text);
}

.case__intro {
  display: flex;
  gap: 6px;
  align-items: baseline;
  margin-top: 6px;
  font-size: 13px;
  line-height: 22px;
  color: var(--c-text-2);
}

.case__intro-text {
  overflow: hidden;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 1;
}

.case__intro.is-open .case__intro-text {
  -webkit-line-clamp: unset;
}

.case__intro-label {
  color: var(--c-text);
}

.case__intro-more {
  flex: 0 0 auto;
  font-size: 13px;
  color: var(--c-brand);
  white-space: nowrap;
}

.case__head-tools {
  display: flex;
  flex: 0 0 auto;
  gap: 10px;
  align-items: center;
  padding-top: 4px;
}

.model-select {
  max-width: 220px;
  height: 32px;
  padding: 0 8px;
  font-size: 12.5px;
  color: var(--c-text-2);
  background: #fff;
  border: 1px solid var(--c-border);
  border-radius: 8px;
  outline: none;
}

.tool-btn {
  display: inline-flex;
  gap: 6px;
  align-items: center;
  height: 32px;
  padding: 0 12px;
  font-size: 13px;
  color: var(--c-text-2);
  background: #fff;
  border: 1px solid var(--c-border);
  border-radius: 8px;
  transition: color 0.18s ease, border-color 0.18s ease;
}

.tool-btn:hover {
  color: var(--c-brand);
  border-color: #b9d2ff;
}

.segmented {
  display: inline-flex;
  padding: 3px;
  background: var(--c-fill-2);
  border-radius: 9px;
}

.segmented > button {
  height: 28px;
  padding: 0 14px;
  font-size: 13px;
  color: var(--c-text-2);
  border-radius: 7px;
  transition: background-color 0.18s ease, color 0.18s ease;
}

.segmented > button.is-active {
  color: var(--c-text);
  background: #fff;
  box-shadow: 0 1px 4px rgba(23, 44, 86, 0.1);
}

.case__body {
  flex: 1 1 auto;
  min-height: 0;
  padding: 0 24px;
}

.panes {
  display: flex;
  height: 100%;
  min-height: 0;
  background: #fff;
  border: 1px solid var(--c-border-light);
  border-radius: 14px;
  box-shadow: 0 4px 20px rgba(23, 44, 86, 0.04);
  overflow: hidden;
}

.panes__col {
  display: flex;
  flex: 1 1 0;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
}

.panes__col + .panes__col {
  border-left: 1px solid var(--c-border-light);
}

.code-compare {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
  background: #fff;
  border: 1px solid var(--c-border-light);
  border-radius: 14px;
  box-shadow: 0 4px 20px rgba(23, 44, 86, 0.04);
  overflow: hidden;
}

.code-compare__head {
  display: flex;
  flex: 0 0 auto;
  align-items: center;
  height: 46px;
  padding: 0 12px 0 0;
  border-bottom: 1px solid var(--c-border-light);
}

.code-compare__title {
  flex: 1 1 0;
  padding-left: 16px;
  font-size: 13.5px;
  font-weight: 600;
  color: var(--c-text);
}

.code-compare__title + .code-compare__title {
  border-left: 1px solid var(--c-border-light);
}

.code-compare__close {
  display: inline-flex;
  flex: 0 0 auto;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  color: var(--c-text-3);
  border-radius: 6px;
  transition: background-color 0.18s ease, color 0.18s ease;
}

.code-compare__close:hover {
  color: var(--c-text);
  background: var(--c-fill-2);
}

.code-compare__cols {
  display: flex;
  flex: 1 1 auto;
  min-width: 0;
  min-height: 0;
}

.code-compare__cols > * {
  flex: 1 1 0;
  min-width: 0;
}

.code-compare__cols > * + * {
  border-left: 1px solid var(--c-border-light);
}

.case__foot {
  flex: 0 0 auto;
  padding: 8px 24px 14px;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0) 0%, #fff 34%);
}

@media (max-width: 1200px) {
  .case__head {
    flex-direction: column;
    gap: 12px;
  }
}
</style>