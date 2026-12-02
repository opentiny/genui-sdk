<script setup>
import { computed } from 'vue';
import { THEME_PREVIEW_COLOR_PRESETS } from './theme-colors';
import ThemePreviewContent from './ThemePreviewContent.vue';

const props = defineProps({
  theme: {
    type: String,
    default: 'light',
  },
  themeColors: {
    type: Object,
    default: () => ({}),
  },
});

const resolvePreset = (theme) => {
  const presetTheme = theme === 'auto' ? 'light' : theme;
  return THEME_PREVIEW_COLOR_PRESETS[presetTheme] || THEME_PREVIEW_COLOR_PRESETS.light;
};

const toStyleVars = (colors) => ({
  '--preview-border': colors.previewBorder,
  '--preview-bg': colors.previewBg,
  '--topbar-bg': colors.topbarBg,
  '--nav-btn-bg': colors.navBtnBg,
  '--nav-btn-border': colors.navBtnBorder,
  '--primary-color': colors.primaryColor,
  '--sidebar-bg': colors.sidebarBg,
  '--main-bg': colors.mainBg,
  '--skeleton-bg': colors.skeletonBg,
  '--new-task-bg': colors.newTaskBg,
  '--bubble-border': colors.bubbleBorder,
  '--bubble-bg': colors.bubbleBg,
  '--sender-border': colors.senderBorder,
  '--sender-bg': colors.senderBg,
});

const resolveStyleVars = (theme) => {
  const preset = resolvePreset(theme);
  const colors = { ...preset, ...(theme === props.theme ? props.themeColors : {}) };
  return toStyleVars(colors);
};

const themeStyleVars = computed(() => resolveStyleVars(props.theme));
// 跟随系统：同一骨架沿对角线一分为二，浅色在上、深色在下，表达「随系统在明暗之间切换」
const autoLightStyleVars = computed(() => resolveStyleVars('light'));
const autoDarkStyleVars = computed(() => resolveStyleVars('dark'));
const isAutoTheme = computed(() => props.theme === 'auto');
</script>

<template>
  <!-- 跟随系统：两层同布局骨架沿对角线切割，无需图片即可表达 auto 语义 -->
  <div v-if="isAutoTheme" class="theme-card__preview theme-card__preview--auto">
    <div class="theme-card__preview-half theme-card__preview-half--light" :style="autoLightStyleVars">
      <ThemePreviewContent />
    </div>
    <div class="theme-card__preview-half theme-card__preview-half--dark" :style="autoDarkStyleVars">
      <ThemePreviewContent />
    </div>
  </div>
  <div v-else class="theme-card__preview" :style="themeStyleVars">
    <ThemePreviewContent />
  </div>
</template>

<style scoped lang="less">
.theme-card__preview {
  border-radius: 6px;
  overflow: hidden;
  border: 1px solid var(--preview-border);
  height: 96px;
  box-sizing: border-box;
  background: var(--preview-bg);
}

.theme-card__preview--auto {
  position: relative;
}

.theme-card__preview-half {
  position: absolute;
  inset: 0;
  background: var(--preview-bg);
  overflow: hidden;
}

.theme-card__preview-half--light {
  // 左上三角：浅色
  clip-path: polygon(0 0, 100% 0, 0 100%);
}

.theme-card__preview-half--dark {
  // 右下三角：深色
  clip-path: polygon(100% 0, 100% 100%, 0 100%);
}
</style>
