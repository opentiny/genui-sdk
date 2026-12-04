<script setup lang="ts">
import { ref } from 'vue'
import type { Scenario } from '../data/cases'
import BaseModal from '../components/BaseModal.vue'
import CaseInfoModal from '../components/CaseInfoModal.vue'
import ChatPane from '../components/ChatPane.vue'
import CodePane from '../components/CodePane.vue'
import ComposerBar from '../components/ComposerBar.vue'
import DataCompareModal from '../components/DataCompareModal.vue'
import Icon from '../components/Icon.vue'

const props = defineProps<{ scenario: Scenario }>()

type CompareMode = 'chat' | 'code'

const compareMode = ref<CompareMode>('chat')
const introOpen = ref(false)
const statsOpen = ref<boolean[]>([true, true])
const codeOpen = ref<boolean[]>([false, false])
const activeModal = ref<'info' | 'compare' | null>(null)

function switchMode(mode: CompareMode) {
  compareMode.value = mode
  if (mode === 'chat') {
    codeOpen.value = [false, false]
  }
}

function closeCode(index: number) {
  codeOpen.value[index] = false
}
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
            v-for="pane in scenario.panes"
            :key="pane.codeTitle"
            :lines="pane.code"
            :tone="pane.tone"
            show-bands
          />
        </div>
      </div>

      <div v-else class="panes">
        <div v-for="(pane, index) in scenario.panes" :key="pane.label" class="panes__col">
          <CodePane
            v-if="codeOpen[index]"
            :lines="pane.code"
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
            @toggle-stats="statsOpen[index] = !statsOpen[index]"
            @view-json="codeOpen[index] = true"
            @compare="activeModal = 'compare'"
          />
        </div>
      </div>
    </div>

    <footer v-if="compareMode === 'chat'" class="case__foot">
      <ComposerBar :placeholder="scenario.query" />
    </footer>

    <BaseModal
      v-if="activeModal === 'info'"
      :title="props.scenario.title"
      @close="activeModal = null"
    >
      <CaseInfoModal :scenario="scenario" />
    </BaseModal>

    <BaseModal
      v-if="activeModal === 'compare'"
      title="数据对比"
      width="608px"
      @close="activeModal = null"
    >
      <DataCompareModal :panes="scenario.panes" />
    </BaseModal>
  </section>
</template>

<style scoped>
.case {
  display: flex;
  flex-direction: column;
  height: 100%;
  overflow: hidden;
}

.case__head {
  display: flex;
  flex: 0 0 auto;
  gap: 32px;
  align-items: flex-start;
  justify-content: space-between;
  padding: 22px 28px 15px;
  border-bottom: 1px solid var(--c-border-light);
}

.case__head-text {
  min-width: 0;
}

.case__title {
  font-size: 18px;
  font-weight: 600;
  line-height: 26px;
  color: var(--c-text);
}

.case__intro {
  display: flex;
  gap: 8px;
  align-items: baseline;
  margin-top: 6px;
  font-size: 13px;
  line-height: 20px;
  color: var(--c-text-3);
}

.case__intro-text {
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.case__intro.is-open .case__intro-text {
  white-space: normal;
}

.case__intro-label {
  color: var(--c-text-3);
}

.case__intro-more {
  flex: 0 0 auto;
  font-size: 13px;
  color: var(--c-brand);
}

.case__intro-more:hover {
  text-decoration: underline;
}

.case__head-tools {
  display: flex;
  flex: 0 0 auto;
  gap: 6px;
  align-items: center;
}

.tool-btn {
  display: inline-flex;
  gap: 5px;
  align-items: center;
  padding: 6px 10px;
  font-size: 12.5px;
  color: var(--c-text-2);
  border-radius: 8px;
  transition: background-color 0.18s ease, color 0.18s ease;
}

.tool-btn:hover {
  color: var(--c-text);
  background: var(--c-fill-2);
}

.segmented {
  display: inline-flex;
  gap: 2px;
  padding: 2px;
  margin-left: 4px;
  background: var(--c-fill-2);
  border-radius: 8px;
}

.segmented button {
  padding: 5px 12px;
  font-size: 12.5px;
  color: var(--c-text-2);
  border-radius: 6px;
  transition: background-color 0.18s ease, color 0.18s ease, box-shadow 0.18s ease;
}

.segmented button.is-active {
  color: var(--c-text);
  background: #fff;
  box-shadow: 0 1px 3px rgba(23, 44, 86, 0.12);
}

.case__body {
  display: flex;
  flex: 1 1 auto;
  min-height: 0;
}

.panes {
  display: flex;
  flex: 1 1 auto;
  min-width: 0;
  min-height: 0;
}

.panes__col {
  flex: 1 1 0;
  min-width: 0;
  height: 100%;
  overflow: hidden;
}

.panes__col + .panes__col {
  border-left: 1px solid var(--c-border-light);
}

.code-compare {
  display: flex;
  flex: 1 1 0;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
}

.code-compare__head {
  display: flex;
  flex: 0 0 auto;
  gap: 8px;
  align-items: center;
  padding: 0 16px 0 28px;
  border-bottom: 1px solid var(--c-border-light);
}

.code-compare__title {
  flex: 1 1 0;
  padding: 18px 0;
  font-size: 15px;
  font-weight: 600;
  color: var(--c-text);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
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
