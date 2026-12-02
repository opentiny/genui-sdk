import path from 'path';
import { defineConfig } from 'vite';
import dts from 'vite-plugin-dts';
import escapeStringRegexp from 'escape-string-regexp';
import packageJson from './package.json';

// 依赖包保持 external；`?raw` 导入（主题 CSS 文本）在构建期内联为字符串
const dependencyExternals = Object.keys(packageJson.dependencies || {}).map(
  (name) => new RegExp(`^${escapeStringRegexp(name)}(/|$)`),
);

export default defineConfig({
  plugins: [
    dts({
      rollupTypes: true,
    }),
  ],
  build: {
    lib: {
      entry: {
        index: path.resolve(__dirname, './src/index.ts'),
        meta: path.resolve(__dirname, './src/meta/index.ts'),
        materials: path.resolve(__dirname, './src/materials/index.ts'),
      },
      formats: ['es'],
      fileName: (format, entryName) => `${entryName}.js`,
    },
    sourcemap: true,
    rollupOptions: {
      external: (id: string) => !id.includes('?raw') && dependencyExternals.some((pattern) => pattern.test(id)),
    },
  },
});
