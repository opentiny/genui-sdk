<script setup lang="ts">
import type { Scenario } from '../data/cases'
import { IconAi } from '@opentiny/tiny-robot-svgs'

defineProps<{ cases: Scenario[]; activeId: string }>()

const emit = defineEmits<{ (event: 'select', id: string): void; (event: 'home'): void }>()
</script>

<template>
  <aside class="sidebar">
    <button class="sidebar__brand" type="button" title="回到首页" @click="emit('home')">
      <IconAi style="font-size: 30px" />
      <span class="sidebar__brand-text">GenUI 场景案例</span>
    </button>

    <nav class="sidebar__nav">
      <button
        v-for="item in cases"
        :key="item.id"
        type="button"
        class="nav-item"
        :class="{ 'is-active': item.id === activeId }"
        @click="emit('select', item.id)"
      >
        <span class="nav-item__title">{{ item.title }}</span>
        <span class="nav-item__desc">{{ item.navDesc }}</span>
      </button>
    </nav>
  </aside>
</template>

<style scoped>
.sidebar {
  display: flex;
  flex: 0 0 clamp(272px, 19.8vw, 380px);
  flex-direction: column;
  height: 100%;
  padding: 26px 26px 24px;
  overflow: hidden;
  border-right: 1px solid var(--c-border-light);
  background: #fff;
}

.sidebar__brand {
  display: flex;
  flex: 0 0 auto;
  gap: 10px;
  align-items: center;
  padding: 4px 0;
  border-radius: 10px;
}

.sidebar__brand-text {
  font-size: 19px;
  font-weight: 600;
  letter-spacing: 0.2px;
  color: var(--c-text);
  white-space: nowrap;
}

.sidebar__nav {
  display: flex;
  flex-direction: column;
  margin-top: 26px;
  overflow-y: auto;
}

.nav-item {
  display: flex;
  flex-direction: column;
  gap: 7px;
  padding: 17px 19px;
  text-align: left;
  border: 1px solid transparent;
  border-radius: var(--radius-md);
  transition: background-color 0.18s ease, border-color 0.18s ease;
}

.nav-item:not(.is-active):not(:last-child) {
  border-bottom-color: var(--c-border-light);
  border-bottom-left-radius: 0;
  border-bottom-right-radius: 0;
}

.nav-item:not(.is-active):hover {
  background: var(--c-fill);
}

.nav-item.is-active {
  background: var(--c-fill);
  border-color: #eceef2;
}

.nav-item__title {
  font-size: 15px;
  font-weight: 600;
  line-height: 22px;
  color: var(--c-text);
}

.nav-item__desc {
  display: -webkit-box;
  overflow: hidden;
  font-size: 13px;
  line-height: 21px;
  color: var(--c-text-3);
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}
</style>
