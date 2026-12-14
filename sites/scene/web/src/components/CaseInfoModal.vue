<script setup lang="ts">
import type { Scenario } from '../data/cases'

defineProps<{ scenario: Scenario }>()
</script>

<template>
  <div class="info">
    <p class="info__text"><span class="info__label">背景介绍：</span>{{ scenario.intro }}</p>
    <p class="info__text"><span class="info__label">技术实现：</span>{{ scenario.tech }}</p>
    <p class="info__text"><span class="info__label">对比点：</span>{{ scenario.comparePoint }}</p>

    <table class="info__table">
      <thead>
        <tr>
          <th>对比项</th>
          <th>输入Token</th>
          <th>输出Token</th>
          <th>总消耗时长（S）</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="(pane, index) in scenario.panes" :key="pane.label">
          <td>{{ pane.label }}</td>
          <td :class="{ 'is-accent': pane.statsAccent === 'green' }">{{ pane.stats.input }}</td>
          <td :class="{ 'is-accent': pane.statsAccent === 'green' }">{{ pane.stats.output }}</td>
          <td>{{ pane.stats.duration }}</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<style scoped>
.info__text {
  font-size: 13px;
  line-height: 22px;
  color: var(--c-text-3);
}

.info__label {
  font-weight: 400;
  color: var(--c-text-3);
}

.info__text + .info__text {
  margin-top: 20px;
}

.info__table {
  margin-top: 24px;
  font-size: 13px;
}

.info__table th {
  position: relative;
  padding: 9px 16px;
  font-weight: 400;
  color: var(--c-text-3);
  text-align: left;
  white-space: nowrap;
  background: var(--c-fill-2);
}

.info__table th + th::before {
  position: absolute;
  top: 50%;
  left: 0;
  width: 1px;
  height: 16px;
  content: '';
  background: var(--c-border);
  transform: translateY(-50%);
}

.info__table th:first-child {
  border-top-left-radius: 4px;
  border-bottom-left-radius: 4px;
}

.info__table th:last-child {
  border-top-right-radius: 4px;
  border-bottom-right-radius: 4px;
}

.info__table td {
  padding: 12px 16px;
  color: var(--c-text);
  white-space: nowrap;
  border-bottom: 1px solid var(--c-border-light);
}

.info__table tbody tr:last-child td {
  border-bottom: 0;
}

.info__table td.is-accent {
  color: var(--c-green-lite);
}
</style>
