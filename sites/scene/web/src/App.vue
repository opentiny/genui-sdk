<script setup lang="ts">
import { computed } from 'vue'
import { TrThemeProvider } from '@opentiny/tiny-robot'
import { navigate, useRoute } from './router'
import { cases, findCase } from './data/cases'
import AppSidebar from './components/AppSidebar.vue'
import LandingView from './views/LandingView.vue'
import CaseView from './views/CaseView.vue'

const route = useRoute()

const activeCase = computed(() => (route.value.name === 'case' ? findCase(route.value.id) : null))

function openCase(id: string) {
  navigate(`/case/${id}`)
}

function goHome() {
  navigate('/')
}
</script>

<template>
  <TrThemeProvider color-mode="light">
    <LandingView v-if="!activeCase" @open-case="openCase" @home="goHome" />
    <div v-else class="shell">
      <AppSidebar :cases="cases" :active-id="activeCase.id" @select="openCase" @home="goHome" />
      <main class="shell__main">
        <CaseView :key="activeCase.id" :scenario="activeCase" />
      </main>
    </div>
  </TrThemeProvider>
</template>

<style scoped>
.shell {
  display: flex;
  height: 100vh;
  overflow: hidden;
}

.shell__main {
  position: relative;
  flex: 1 1 auto;
  min-width: 0;
  height: 100%;
}
</style>
