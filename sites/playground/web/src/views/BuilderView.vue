<script setup>
import { defineAsyncComponent } from 'vue';
import PlaygroundViewShell from './PlaygroundViewShell.vue';
import { usePlaygroundViewContext } from './usePlaygroundViewContext';

const GenuiTemplate = defineAsyncComponent(() => import('../components/genui-template/GenuiTemplate.vue'));

const { chatAreaTheme, llmConfig, chatConfig } = usePlaygroundViewContext();
</script>

<template>
  <PlaygroundViewShell>
    <!-- Builder 仅 Vue 栈：用映射到 shell 可识别的主题（chatAreaTheme），避免其他栈主题 id 透传 -->
    <GenuiTemplate :llm-config="llmConfig" :theme="chatAreaTheme" :chat-config="chatConfig" />
  </PlaygroundViewShell>
</template>
