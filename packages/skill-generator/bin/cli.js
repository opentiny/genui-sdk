#!/usr/bin/env node
// 常驻 CLI 入口：该文件提交进仓库、始终存在，pnpm install 生成 .bin 垫片时
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const target = join(dirname(fileURLToPath(import.meta.url)), '../dist/cli.js');

if (!existsSync(target)) {
  console.error(
    '[genui-skill-generate] 未找到构建产物 dist/cli.js，请先执行：pnpm --filter @opentiny/genui-sdk-skill-generator build',
  );
  process.exit(1);
}
await import(pathToFileURL(target).href);
