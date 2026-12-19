import path from 'path';
import { defineConfig } from 'vite';
import dts from 'vite-plugin-dts';
import packageJson from '../package.json';

export default defineConfig({
  root: path.resolve(__dirname, './'),
  // @angular/material 的 prebuilt CSS 在 exports 里只声明了 "style" 条件
  resolve: {
    conditions: ['style'],
  },
  plugins: [
    dts({
      rollupTypes: true,
      entryRoot: path.resolve(__dirname, './'),
      tsconfigPath: path.resolve(__dirname, './tsconfig.json'),
      // meta 的实现在 entryRoot 外面。dts 不会把这些声明算进输出，
      // rollup 会跟着源码 .ts 走，API Extractor 会把 baseWhiteList 这类初值留在 ambient 声明里。
      // 这里只编译三个入口；meta 的类型在写出前改指 ng-packagr 的 dist-ng/*.d.ts，再 rollup。
      include: ['./index.ts', './materials.ts', './meta.ts'],
      compilerOptions: {
        paths: {
          '../dist-ng': ['../dist-ng/index.d.ts'],
        },
      },
      beforeWriteFile(filePath, content) {
        if (path.basename(filePath) !== 'meta.d.ts') return;
        if (!content.includes('projects/mat-materials/src/meta')) return;
        return {
          content: content.replace(
            /from\s+['"][^'"]*projects\/mat-materials\/src\/meta[^'"]*['"]/g,
            "from '../dist-ng'",
          ),
        };
      },
    }),
  ],
  build: {
    lib: {
      entry: {
        index: path.resolve(__dirname, './index.ts'),
        // meta 是纯数据（bundle.json + examples），不经过 ng-packagr，
        // 由外层 vite 直接从源码打包
        meta: path.resolve(__dirname, './meta.ts'),
        materials: path.resolve(__dirname, './materials.ts'),
      },
      formats: ['es'],
      fileName: (_format, entryName) => `${entryName}.js`,
    },
    outDir: path.resolve(__dirname, '../dist'),
    emptyOutDir: true,
    sourcemap: true,
    rollupOptions: {
      // 依赖外部化；但 ?raw 导入（官方 prebuilt 主题 CSS 字符串）必须内联进最终产物，
      // 否则下游 ng build 等不认识 ?raw 的构建器无法解析
      external: (id) => {
        if (id.endsWith('?raw')) {
          return false;
        }
        return Object.keys(packageJson.dependencies || {}).some(
          (name) => id === name || id.startsWith(`${name}/`),
        );
      },
    },
  },
});
