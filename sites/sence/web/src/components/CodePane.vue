<script setup lang="ts">
import { tokenize } from '../utils/highlight'
import Icon from './Icon.vue'

withDefaults(
  defineProps<{
    lines: string[]
    title?: string
    tone?: 'green' | 'red'
    showBands?: boolean
    closable?: boolean
  }>(),
  { title: '', tone: 'green', showBands: false, closable: false }
)

const emit = defineEmits<{ (event: 'close'): void }>()
</script>

<template>
  <section class="code-pane" :class="`is-${tone}`">
    <header v-if="title || closable" class="code-pane__head">
      <span class="code-pane__title">{{ title }}</span>
      <button v-if="closable" class="code-pane__close" type="button" title="收起代码" @click="emit('close')">
        <Icon name="close" :size="16" />
      </button>
    </header>

    <div class="code-pane__body">
      <div v-for="(line, index) in lines" :key="index" class="code-row">
        <span class="code-row__no">{{ index + 1 }}</span>
        <span class="code-row__text" :class="{ 'is-band': showBands }"><template v-for="(token, i) in tokenize(line)" :key="i"><span :class="`tk-${token.type}`">{{ token.text }}</span></template></span>
      </div>
    </div>
  </section>
</template>

<style scoped>
.code-pane {
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
  height: 100%;
  background: var(--c-fill-3);
}

.code-pane__head {
  display: flex;
  flex: 0 0 auto;
  align-items: center;
  justify-content: space-between;
  height: 48px;
  padding: 0 16px 0 24px;
  border-bottom: 1px solid var(--c-border-light);
  background: #fff;
}

.code-pane__title {
  font-size: 15px;
  font-weight: 600;
  color: var(--c-text);
}

.code-pane__close {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  color: var(--c-text-3);
  border-radius: 6px;
  transition: background-color 0.18s ease, color 0.18s ease;
}

.code-pane__close:hover {
  color: var(--c-text);
  background: var(--c-fill-2);
}

.code-pane__body {
  flex: 1 1 auto;
  min-height: 0;
  padding: 16px 0 24px;
  overflow: auto;
}

.code-row {
  display: flex;
  align-items: flex-start;
  padding-right: 18px;
  margin-bottom: 6px;
}

.code-row__no {
  flex: 0 0 auto;
  width: 46px;
  padding-right: 16px;
  font-family: var(--font-mono);
  font-size: 12.5px;
  line-height: 22px;
  color: #b8bcc4;
  text-align: right;
  user-select: none;
}

.code-row__text {
  flex: 1 1 auto;
  min-width: 0;
  padding: 3px 10px;
  overflow: hidden;
  font-family: var(--font-mono);
  font-size: 12.5px;
  line-height: 22px;
  white-space: pre;
  border-radius: 3px;
}

.code-pane.is-green .code-row__text.is-band {
  background: rgba(2, 153, 49, 0.14);
}

.code-pane.is-red .code-row__text.is-band {
  background: rgba(242, 48, 48, 0.12);
}

.tk-kw {
  color: #841e8d;
}

.tk-fn {
  color: #0f5ed4;
}

.tk-str {
  color: #01802b;
}

.tk-num {
  color: #a64d00;
}

.tk-plain {
  color: var(--c-text);
}
</style>
