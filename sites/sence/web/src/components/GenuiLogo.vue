<script setup lang="ts">
withDefaults(defineProps<{ size?: number }>(), { size: 32 })
</script>

<template>
  <svg
    class="genui-mark"
    :width="size"
    :height="size"
    viewBox="0 0 32 32"
    fill="none"
    aria-hidden="true"
    focusable="false"
  >
    <defs>
      <linearGradient id="genui-mark-grad" x1="0.1" y1="0" x2="0.9" y2="1">
        <stop offset="0" stop-color="#4A50FF" />
        <stop offset="0.5" stop-color="#5B6CFF" />
        <stop offset="1" stop-color="#8ADEFF" />
      </linearGradient>
    </defs>
    <path
      d="M16 2.4C8.5 2.4 2.4 7.3 2.4 13.4c0 3.5 1.9 6.5 4.9 8.5v5c0 .7.8 1 1.3.6l4.3-3.3c1 .2 2 .3 3.1.3 7.5 0 13.6-4.9 13.6-11.1S23.5 2.4 16 2.4Z"
      fill="url(#genui-mark-grad)"
    />
    <path
      d="M9.4 11.1h4.7c1.2 0 2.1.9 2.1 2.1v3.2c0 1.2-.9 2.1-2.1 2.1H9.4c-1.2 0-2.1-.9-2.1-2.1v-3.2c0-1.2.9-2.1 2.1-2.1Z"
      fill="#fff"
    />
    <path d="M19.3 11.6h2.4v6.9h-2.4z" fill="#fff" />
    <circle cx="22.3" cy="10.4" r="1.3" fill="#fff" opacity="0.85" />
  </svg>
</template>
