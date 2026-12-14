<script setup lang="ts">
import { ref } from 'vue'
import type { Scenario } from '../data/cases'
import Icon from './Icon.vue'

const props = defineProps<{ result: Scenario['result'] }>()
const emit = defineEmits<{ (event: 'view-json'): void; (event: 'compare'): void }>()

const open = ref(false)
</script>

<template>
  <article class="result-card">
    <header class="result-card__head">
      <h3 class="result-card__title">{{ result.title }}</h3>
      <button class="pill-btn" type="button" @click="emit('view-json')">查看Json</button>
    </header>

    <p class="result-card__desc">{{ result.paragraph }}</p>

    <div class="result-card__table">
      <table>
        <thead>
          <tr>
            <th v-for="(column, index) in result.table.columns" :key="column" :class="{ 'is-last': index === result.table.columns.length - 1 }">
              {{ column }}
            </th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(row, rowIndex) in result.table.rows" :key="rowIndex">
            <td v-for="(cell, cellIndex) in row" :key="cellIndex">{{ cell }}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="result-card__actions">
      <button class="icon-btn" type="button" title="重新生成">
        <Icon name="refresh" :size="16" />
      </button>
      <button class="icon-btn" type="button" title="复制回答">
        <Icon name="copy" :size="16" />
      </button>
      <button class="icon-btn" type="button" title="有帮助">
        <Icon name="thumb-up" :size="16" />
      </button>
      <button class="icon-btn" type="button" title="没帮助" @click="open = !open">
        <Icon name="thumb-down" :size="16" />
      </button>
      <button class="icon-btn" type="button" title="数据对比" @click="emit('compare')">
        <Icon name="chart" :size="16" />
      </button>
    </div>
  </article>
</template>

<style scoped>
.result-card {
  padding: 20px 20px 6px;
  background: #fff;
  border: 1px solid #f0f1f3;
  border-radius: 12px;
  box-shadow: 0 2px 10px rgba(23, 44, 86, 0.04);
}

.result-card__head {
  display: flex;
  gap: 12px;
  align-items: flex-start;
  justify-content: space-between;
}

.result-card__title {
  font-size: 18px;
  font-weight: 700;
  line-height: 26px;
  color: var(--c-text);
}

.pill-btn {
  flex: 0 0 auto;
  padding: 6px 14px;
  font-size: 12.5px;
  color: var(--c-text-2);
  border: 1px solid var(--c-border);
  border-radius: 999px;
  transition: background-color 0.18s ease, color 0.18s ease;
}

.pill-btn:hover {
  color: var(--c-text);
  background: var(--c-fill-2);
}

.result-card__desc {
  margin-top: 12px;
  font-size: 13.5px;
  line-height: 24px;
  color: var(--c-text-2);
}

.result-card__table {
  margin-top: 16px;
  overflow-x: auto;
}

.result-card__table table {
  min-width: 100%;
}

.result-card__table th {
  padding: 9px 12px;
  font-size: 13px;
  font-weight: 500;
  color: var(--c-text);
  text-align: left;
  white-space: nowrap;
  background: #f5f6f8;
  border-right: 1px solid #ebedf0;
}

.result-card__table th:first-child {
  border-top-left-radius: 6px;
  border-bottom-left-radius: 6px;
}

.result-card__table th.is-last {
  border-right: 0;
  border-top-right-radius: 6px;
  border-bottom-right-radius: 6px;
}

.result-card__table td {
  padding: 10px 12px;
  font-size: 13px;
  color: var(--c-text);
  white-space: nowrap;
  border-bottom: 1px solid var(--c-border-light);
}

.result-card__table tbody tr:last-child td {
  border-bottom: 0;
}

.result-card__actions {
  display: flex;
  gap: 2px;
  align-items: center;
  margin: 6px 0 8px -6px;
  color: var(--c-text-3);
}

.icon-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 26px;
  height: 26px;
  color: inherit;
  border-radius: 6px;
  transition: background-color 0.18s ease, color 0.18s ease;
}

.icon-btn:hover {
  color: var(--c-text);
  background: var(--c-fill-2);
}
</style>
