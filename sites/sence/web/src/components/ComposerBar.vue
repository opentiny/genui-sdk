<script setup lang="ts">
import { ref } from 'vue'
import { TrSender } from '@opentiny/tiny-robot'
import Icon from './Icon.vue'

withDefaults(defineProps<{ placeholder?: string }>(), {
  placeholder: '查询明天广州到长沙的高铁票'
})

const text = ref('')
const hint = ref('')

function submit() {
  if (!text.value.trim()) {
    hint.value = '请输入内容后再发送'
  } else {
    hint.value = '演示页面：案例对话与数据均为静态示例'
    text.value = ''
  }
  window.setTimeout(() => (hint.value = ''), 2400)
}
</script>

<template>
  <div class="composer">
    <div class="composer__box">
      <TrSender
        v-model="text"
        class="composer__sender"
        :placeholder="placeholder"
        :allow-files="true"
        :allow-speech="true"
        :clearable="true"
        @submit="submit"
      />

      <button class="composer__send" type="button" title="发送" @click="submit">
        <Icon name="send" :size="15" />
      </button>
    </div>

    <p class="composer__tip">{{ hint || '内容由AI生成，仅供参考' }}</p>
  </div>
</template>

<style scoped>
.composer {
  display: flex;
  flex-direction: column;
  gap: 6px;
  align-items: center;
  width: 100%;
  max-width: 1080px;
  margin: 0 auto;
}

.composer__box {
  display: flex;
  gap: 8px;
  align-items: center;
  width: 100%;
}

/* TrSender 主题化：贴合设计稿的圆角输入条 */
.composer__sender {
  flex: 1 1 auto;
  min-width: 0;
  --tr-sender-border-radius: 999px;
  --tr-sender-background-color: #fff;
  --tr-sender-border-color: var(--c-border);
  --tr-sender-box-shadow: 0 4px 18px rgba(23, 44, 86, 0.06);
  --tr-sender-min-height: 50px;
}

.composer__sender:focus-within {
  --tr-sender-border-color: #b9d2ff;
  --tr-sender-box-shadow: 0 4px 20px rgba(20, 118, 255, 0.12);
}

.composer__send {
  display: inline-flex;
  flex: 0 0 auto;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  color: #fff;
  background: var(--c-brand);
  border-radius: 50%;
  transition: background-color 0.18s ease;
}

.composer__send:hover {
  background: #0b63dd;
}

.composer__tip {
  font-size: 12px;
  color: #a8a8a8;
}
</style>
