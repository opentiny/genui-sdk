<script setup lang="ts">
import type { ScenarioPane } from '../data/cases'
import Icon from './Icon.vue'

defineProps<{ pane: ScenarioPane; open: boolean }>()
const emit = defineEmits<{ (event: 'toggle'): void }>()
</script>

<template>
  <div class="stats">
    <button v-if="!open" class="stats__pill" type="button" @click="emit('toggle')">
      查看调用数据
      <Icon name="chevron-up" :size="13" />
    </button>

    <div v-else class="stats__card">
      <div class="stats__head">
        <span class="stats__label">调用数据</span>
        <span class="stats__chip">{{ pane.label }}</span>
        <button class="stats__toggle" type="button" title="收起调用数据" @click="emit('toggle')">
          <Icon name="chevron-down" :size="14" />
        </button>
      </div>

      <div class="stats__grid">
        <div class="stat">
          <span class="stat__label">输入token</span>
          <span class="stat__value" :class="`is-${pane.statsAccent}`">
            <b>{{ pane.stats.input }}</b>
            <i>tokens</i>
          </span>
        </div>
        <div class="stat">
          <span class="stat__label">输出token</span>
          <span class="stat__value" :class="`is-${pane.statsAccent}`">
            <b>{{ pane.stats.output }}</b>
            <i>tokens</i>
          </span>
        </div>
        <div class="stat">
          <span class="stat__label">总消耗时长</span>
          <span class="stat__value" :class="`is-${pane.statsAccent}`">
            <b>{{ pane.stats.duration }}</b>
            <i>s</i>
          </span>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.stats {
  display: flex;
  justify-content: center;
  margin-top: 14px;
}

.stats__pill {
  display: inline-flex;
  gap: 4px;
  align-items: center;
  padding: 9px 15px;
  font-size: 13px;
  color: var(--c-text-2);
  background: #fff;
  border: 1px solid var(--c-border-light);
  border-radius: 10px;
  box-shadow: 0 2px 8px rgba(23, 44, 86, 0.05);
  transition: color 0.18s ease, border-color 0.18s ease;
}

.stats__pill:hover {
  color: var(--c-text);
  border-color: var(--c-border);
}

.stats__card {
  width: 100%;
  padding: 14px 16px 16px;
  background: #fff;
  border: 1px solid var(--c-border-light);
  border-radius: 12px;
}

.stats__head {
  display: flex;
  gap: 8px;
  align-items: center;
}

.stats__label {
  font-size: 13.5px;
  color: var(--c-text);
}

.stats__chip {
  padding: 1px 7px;
  font-size: 11.5px;
  color: var(--c-text-2);
  background: var(--c-fill-2);
  border-radius: 4px;
}

.stats__toggle {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 22px;
  margin-left: auto;
  color: var(--c-text-3);
  border-radius: 6px;
  transition: background-color 0.18s ease, color 0.18s ease;
}

.stats__toggle:hover {
  color: var(--c-text);
  background: var(--c-fill-2);
}

.stats__grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
  margin-top: 14px;
}

.stat {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}

.stat__label {
  font-size: 12.5px;
  color: var(--c-text-3);
}

.stat__value {
  display: inline-flex;
  gap: 5px;
  align-items: baseline;
  font-size: 19px;
  font-weight: 700;
  line-height: 26px;
  letter-spacing: 0.2px;
}

.stat__value.is-green {
  color: var(--c-green-data);
}

.stat__value.is-dark {
  color: var(--c-text);
}

.stat__value i {
  font-size: 11.5px;
  font-style: normal;
  font-weight: 400;
  color: var(--c-text-3);
}
</style>
