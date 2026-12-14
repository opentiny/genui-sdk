<script setup lang="ts">
import { ref, watch } from 'vue'
import { TrSender } from '@opentiny/tiny-robot'

const props = withDefaults(
  defineProps<{
    placeholder?: string
    /** 预填到输入框的默认问题，打开案例即可直接点发送 */
    initialText?: string
    /** 对话进行中：Sender 显示停止按钮 */
    loading?: boolean
    disabled?: boolean
    /** 底部提示文案 */
    tip?: string
  }>(),
  {
    placeholder: '查询明天广州到长沙的高铁票',
    initialText: '',
    loading: false,
    disabled: false,
    tip: '内容由AI生成，仅供参考'
  }
)

const emit = defineEmits<{
  (event: 'submit', text: string): void
  (event: 'cancel'): void
}>()

const text = ref(props.initialText)

// 切换案例时同步预填问题
watch(
  () => props.initialText,
  (value) => {
    text.value = value
  }
)

function handleSubmit(content: string) {
  const value = (content ?? text.value).trim()
  if (!value) return
  emit('submit', value)
  text.value = ''
}
</script>

<template>
  <div class="composer">
    <TrSender
      v-model="text"
      class="composer__sender"
      :placeholder="placeholder"
      :loading="loading"
      :disabled="disabled"
      :clearable="true"
      @submit="handleSubmit"
      @cancel="emit('cancel')"
    />
    <p class="composer__tip">{{ tip }}</p>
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

/* TrSender 主题化：贴合设计稿的圆角输入条 */
.composer__sender {
  width: 100%;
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

.composer__tip {
  font-size: 12px;
  color: #a8a8a8;
}
</style>