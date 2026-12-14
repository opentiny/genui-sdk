<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{ name: string; size?: number | string }>()

/** 全部图标使用 24×24 描边路径，颜色跟随 currentColor */
const ICONS: Record<string, string[]> = {
  copy: [
    'M10 10.5h8.5A1.5 1.5 0 0 1 20 12v7.5a1.5 1.5 0 0 1-1.5 1.5H10a1.5 1.5 0 0 1-1.5-1.5V12a1.5 1.5 0 0 1 1.5-1.5Z',
    'M15 7.2V5.6A1.6 1.6 0 0 0 13.4 4H5.6A1.6 1.6 0 0 0 4 5.6v7.8a1.6 1.6 0 0 0 1.6 1.6h1.4'
  ],
  'chevron-right': ['M9.5 6.5 15.5 12l-6 5.5'],
  'chevron-down': ['M6.5 9.75 12 15l5.5-5.25'],
  'chevron-up': ['M6.5 14.25 12 9l5.5 5.25'],
  close: ['M6.4 6.4 17.6 17.6', 'M17.6 6.4 6.4 17.6'],
  refresh: ['M4.6 12a7.4 7.4 0 1 1 2.3 5.4', 'M4.3 8.4v4.2h4.2'],
  feedback: ['M12 4.2a7.8 7.8 0 1 1 0 15.6 7.8 7.8 0 0 1 0-15.6Z', 'M8.6 12h6.8'],
  image: [
    'M5.4 4.8h13.2a1.4 1.4 0 0 1 1.4 1.4v11.6a1.4 1.4 0 0 1-1.4 1.4H5.4A1.4 1.4 0 0 1 4 17.8V6.2a1.4 1.4 0 0 1 1.4-1.4Z',
    'M4.4 16.6 9 12l4 4 3-2.8 3.6 3.4',
    'M9.4 8.1a1.15 1.15 0 1 1 0 2.3 1.15 1.15 0 0 1 0-2.3Z'
  ],
  mic: [
    'M12 4.4a2.5 2.5 0 0 1 2.5 2.5v4.3a2.5 2.5 0 0 1-5 0V6.9A2.5 2.5 0 0 1 12 4.4Z',
    'M6.9 11.2a5.1 5.1 0 0 0 10.2 0',
    'M12 16.4V19.6'
  ],
  send: ['M7.6 16.4 16.4 7.6', 'M9.4 7.6h7v7'],
  sparkle: ['M12 3.8 13.6 9 18.8 10.6 13.6 12.2 12 17.4 10.4 12.2 5.2 10.6 10.4 9Z', 'M17.8 16.2 18.6 18.4 20.8 19.2 18.6 20 17.8 22.2 17 20 14.8 19.2 17 18.4Z'],
  history: ['M12 3.8a8.2 8.2 0 1 1-5.8 2.4', 'M3.6 4.6v4.6h4.6', 'M12 8.2V12l2.8 1.7'],
  'arrow-right': ['M4 12h15', 'M13.2 6.2 19 12l-5.8 5.8'],
  info: ['M12 3.6a8.4 8.4 0 1 0 0 16.8 8.4 8.4 0 0 0 0-16.8Z', 'M12 11v5.4', 'M12 7.9v.3'],
  chart: ['M4 19.6h16', 'M7.4 19.6v-5.2', 'M12 19.6V8.2', 'M16.6 19.6v-8.4'],
  'thumb-up': [
    'M7.8 10.4h1.9l2-5.4a1.5 1.5 0 0 1 2.9.9l-.8 3.9h3.7a1.5 1.5 0 0 1 1.5 1.8l-1 5.4a1.5 1.5 0 0 1-1.5 1.2H7.8',
    'M4.6 10.4h3.2v8.6H4.6z'
  ],
  'thumb-down': [
    'M7.8 13.6h1.9l2 5.4a1.5 1.5 0 0 0 2.9-.9l-.8-3.9h3.7a1.5 1.5 0 0 0 1.5-1.8l-1-5.4a1.5 1.5 0 0 0-1.5-1.2H7.8',
    'M4.6 13.6h3.2V5H4.6z'
  ],
  check: ['M5.4 12.6 9.8 17 18.6 7.6']
}

const paths = computed(() => ICONS[props.name] || [])
const pixels = computed(() => `${props.size ?? 16}px`)
</script>

<template>
  <svg
    class="icon"
    :width="pixels"
    :height="pixels"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.6"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
    focusable="false"
  >
    <path v-for="(d, index) in paths" :key="index" :d="d" />
  </svg>
</template>
