<script setup lang="ts">
import { onBeforeUnmount, onMounted } from 'vue'
import Icon from './Icon.vue'

withDefaults(defineProps<{ title: string; width?: string }>(), { width: '664px' })

const emit = defineEmits<{ (event: 'close'): void }>()

function onBackdrop(event: MouseEvent) {
  if (event.target === event.currentTarget) {
    emit('close')
  }
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') {
    emit('close')
  }
}

onMounted(() => window.addEventListener('keydown', onKeydown))
onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown))
</script>

<template>
  <div class="modal" @click="onBackdrop">
    <div class="modal__panel" :style="{ width }" role="dialog" aria-modal="true">
      <header class="modal__head">
        <h3 class="modal__title">{{ title }}</h3>
        <button class="modal__close" type="button" title="关闭" @click="emit('close')">
          <Icon name="close" :size="16" />
        </button>
      </header>
      <div class="modal__body">
        <slot />
      </div>
    </div>
  </div>
</template>

<style scoped>
.modal {
  position: fixed;
  inset: 0;
  z-index: 40;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 32px;
  background: rgba(255, 255, 255, 0.66);
  backdrop-filter: blur(1.5px);
  animation: modal-fade 0.18s ease;
}

.modal__panel {
  max-width: 100%;
  max-height: 100%;
  overflow: auto;
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 12px 48px rgba(23, 44, 86, 0.16);
  animation: modal-pop 0.2s ease;
}

.modal__head {
  display: flex;
  gap: 16px;
  align-items: center;
  justify-content: space-between;
  padding: 24px 28px 0;
}

.modal__title {
  font-size: 17px;
  font-weight: 600;
  color: var(--c-text);
}

.modal__close {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  color: var(--c-text-3);
  border-radius: 6px;
  transition: background-color 0.18s ease, color 0.18s ease;
}

.modal__close:hover {
  color: var(--c-text);
  background: var(--c-fill-2);
}

.modal__body {
  padding: 18px 28px 28px;
}

@keyframes modal-fade {
  from {
    opacity: 0;
  }
}

@keyframes modal-pop {
  from {
    opacity: 0;
    transform: translateY(8px) scale(0.99);
  }
}
</style>
