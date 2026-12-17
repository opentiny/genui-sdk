#!/usr/bin/env node
// 常驻 CLI 入口：该文件提交进仓库、始终存在，pnpm install 生成 .bin 垫片时
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const candidates = [
  join(here, '../output/dist/cli.js'), // 仓库内（packages/server）
  join(here, '../dist/cli.js'), // 发布后（包根 = output/，本文件位于 bin/）
];
const target = candidates.find((candidate) => existsSync(candidate));

if (!target) {
  console.error(
    '[genui-sdk-server] 未找到构建产物 dist/cli.js，请先执行：pnpm --filter @opentiny/genui-sdk-server build',
  );
  process.exit(1);
}
console.log('[genui-sdk-server] 正在执行构建产物 dist/cli.js ...');
await import(pathToFileURL(target).href);
