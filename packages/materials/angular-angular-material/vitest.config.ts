import { defineConfig } from 'vitest/config';

export default defineConfig({
  // 与构建一致：prebuilt CSS 的 exports 只有 "style" 条件
  resolve: {
    conditions: ['style'],
  },
  test: {
    environment: 'jsdom',
    css: true,
  },
});
