const light = {
  previewBorder: '#e6e6e6',
  previewBg: '#ffffff',
  topbarBg: '#f5f5f5',
  navBtnBg: '#ffffff',
  navBtnBorder: '#d9d9d9',
  primaryColor: '#1476ff',
  sidebarBg: '#fafafa',
  mainBg: '#f5f5f5',
  skeletonBg: '#e6e6e6',
  newTaskBg: '#e6e6e6',
  bubbleBorder: '#e6e6e6',
  bubbleBg: 'transparent',
  senderBorder: '#d9d9d9',
  senderBg: '#ffffff',
};

const lite = {
  previewBorder: '#d9e7f6',
  previewBg: '#ffffff',
  topbarBg: '#f0f0f0',
  navBtnBg: '#ffffff',
  navBtnBorder: '#e5e5e5',
  primaryColor: '#1476ff',
  sidebarBg: '#ffffff',
  mainBg: '#f0f0f0',
  skeletonBg: '#d6e8ff',
  newTaskBg: '#e6e6e6',
  bubbleBorder: '#d6e8ff',
  bubbleBg: 'transparent',
  senderBorder: '#e5e5e5',
  senderBg: '#ffffff',
};

const dark = {
  previewBorder: '#303030',
  previewBg: '#191919',
  topbarBg: '#232323',
  navBtnBg: '#191919',
  navBtnBorder: '#3a3a3a',
  primaryColor: '#3c7dff',
  sidebarBg: '#232323',
  mainBg: '#191919',
  skeletonBg: '#3a3a3a',
  newTaskBg: '#3a3a3a',
  bubbleBorder: '#3a3a3a',
  bubbleBg: 'transparent',
  senderBorder: '#333333',
  senderBg: '#191919',
};

// Angular Material 官方 prebuilt 主题：primary / container 取自 @angular/material@20.2.14 变量表
export const THEME_PREVIEW_COLOR_PRESETS = {
  light,
  lite,
  dark,
  'azure-blue': { ...light, primaryColor: '#005cbb', skeletonBg: '#d7e3ff', bubbleBorder: '#d7e3ff' },
  'rose-red': { ...light, primaryColor: '#ba005c', skeletonBg: '#ffd9e1', bubbleBorder: '#ffd9e1' },
  'cyan-orange': { ...dark, primaryColor: '#00dddd', skeletonBg: '#004f4f', bubbleBorder: '#004f4f' },
  'magenta-violet': { ...dark, primaryColor: '#ffabf3', skeletonBg: '#810081', bubbleBorder: '#810081' },
};
