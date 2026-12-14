<script setup lang="ts">
import { ref } from 'vue'
import Icon from '../components/Icon.vue'

withDefaults(defineProps<{ text: string; thinking?: boolean }>(), {
  thinking: false
})

const open = ref(false)
</script>

<template>
  <div class="reasoning" :class="{ 'is-open': open }">
    <button class="reasoning__toggle" type="button" @click="open = !open">
      <Icon name="sparkle" :size="15" />
      <span>{{ thinking ? '正在思考' : '已思考' }}</span>
      <Icon class="reasoning__arrow" name="chevron-right" :size="13" />
    </button>
    <p v-if="open" class="reasoning__text">{{ text }}</p>
  </div>
</template>

<style scoped>
.reasoning {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.reasoning__toggle {
  display: inline-flex;
  gap: 7px;
  align-items: center;
  align-self: flex-start;
  font-size: 13px;
  color: var(--c-text-3);
  transition: color 0.18s ease;
}

.reasoning__toggle:hover {
  color: var(--c-text-2);
}

.reasoning__arrow {
  transition: transform 0.18s ease;
}

.reasoning.is-open .reasoning__arrow {
  transform: rotate(90deg);
}

.reasoning__text {
  padding: 10px 12px;
  font-size: 13px;
  line-height: 22px;
  color: var(--c-text-2);
  background: var(--c-fill);
  border-radius: 8px;
}
</style>
