<template>
  <genui-renderer-ng-element v-if="mounted" v-bind="props"></genui-renderer-ng-element>
</template>

<script setup lang="ts">
import { nextTick, onActivated, onDeactivated, ref, watch } from 'vue';
import '@opentiny/genui-sdk-angular/dist/renderer-element/browser/polyfills.js';
import '@opentiny/genui-sdk-angular/dist/renderer-element/browser/main.js';
import '@opentiny/genui-sdk-angular/dist/renderer-element/browser/styles.css';

const props = defineProps<{
  id?: string;
  state?: Record<string, any>;
  generating: boolean;
  content: string | object;
  customDirectives?: Record<string, any>;
  customComponents?: Record<string, any>;
  customComponentsModule?: Record<string, any>;
  customActions?: Record<string, any>;
  requiredCompleteFieldSelectors?: string[];
  /** Playground / GenUI locale (zh_CN / en_US); remount CE when it changes */
  locale?: string;
  /** Playground / GenUI theme; TinyNG materials runtime applies it by injecting scoped theme CSS */
  theme?: string;
}>();

/**
 * Vue keep-alive detaches the tree → CE disconnectedCallback → Angular Elements
 * destroy() removes the host node from its Vue parent (nativeRemoveNode on the
 * component host). After that `genui-renderer-ng-element` is gone from the DOM,
 * while Vue still holds the orphaned vnode and will not recreate it on activate.
 *
 * Unmount on deactivate / remount on activate so Vue creates a fresh CE and
 * re-binds props.
 *
 * Also remount when locale changes so TinyNG re-reads window.tiLocale.
 */
const mounted = ref(true);

async function remount() {
  mounted.value = false;
  await nextTick();
  mounted.value = true;
}

onDeactivated(() => {
  mounted.value = false;
});

onActivated(() => {
  mounted.value = true;
});

watch(
  () => props.locale,
  (locale, previous) => {
    if (locale === previous) {
      return;
    }
    remount();
  },
);
</script>
