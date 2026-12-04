<script setup lang="ts">
import type { ScenarioPane } from '../data/cases'
import Icon from './Icon.vue'

defineProps<{ panes: [ScenarioPane, ScenarioPane] }>()
</script>

<template>
  <div class="compare">
    <section v-for="pane in panes" :key="pane.label" class="compare__col">
      <header class="compare__head">
        <Icon name="sparkle" :size="15" />
        <span>{{ pane.label }}</span>
      </header>

      <dl class="compare__rows">
        <div class="compare__row">
          <dt>输入Token</dt>
          <dd>{{ pane.stats.input }}</dd>
        </div>
        <div class="compare__row">
          <dt>输出Token</dt>
          <dd>{{ pane.stats.output }}</dd>
        </div>
        <div class="compare__row">
          <dt>总消耗时长（S）</dt>
          <dd>{{ pane.stats.duration }}</dd>
        </div>
      </dl>
    </section>
  </div>
</template>

<style scoped>
.compare {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  overflow: hidden;
  border: 1px solid var(--c-border-light);
  border-radius: 8px;
}

.compare__col {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.compare__col + .compare__col {
  border-left: 1px solid var(--c-border-light);
}

.compare__head {
  display: flex;
  gap: 8px;
  align-items: center;
  height: 48px;
  padding: 0 22px;
  font-size: 15px;
  font-weight: 600;
  color: var(--c-text);
  border-bottom: 1px solid var(--c-border-light);
}

.compare__head .icon {
  color: var(--c-text-2);
}

.compare__rows {
  margin: 0;
  padding: 6px 22px 8px;
}

.compare__row {
  display: flex;
  gap: 12px;
  align-items: baseline;
  justify-content: space-between;
  padding: 11px 0;
}

.compare__row dt {
  font-size: 13px;
  color: var(--c-text-2);
}

.compare__row dd {
  margin: 0;
  font-size: 14.5px;
  font-weight: 600;
  color: var(--c-text);
}
</style>
