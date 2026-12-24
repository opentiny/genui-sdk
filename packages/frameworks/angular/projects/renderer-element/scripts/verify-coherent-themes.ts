import assert from 'node:assert';
import { mergeMaterials, type IMaterials, type IThemeDescriptor } from '@opentiny/genui-sdk-core';
import { withCoherentThemes } from '../src/coherent-themes';

const log: string[] = [];

function makePack(themes: IThemeDescriptor[], label: string) {
  return {
    runtimeFactory: () => ({
      themes,
      apply(config: { theme: string }) {
        log.push(`${label}:${config.theme}`);
        return { theme: themes.find((t) => t.id === config.theme) ?? themes[0] };
      },
    }),
  };
}

const tiny = makePack(
  [
    { id: 'light', colorScheme: 'light' },
    { id: 'dark', colorScheme: 'dark' },
  ],
  'tiny',
);
const mat = makePack(
  [
    { id: 'azure-blue', colorScheme: 'light' },
    { id: 'rose-red', colorScheme: 'light' },
    { id: 'cyan-orange', colorScheme: 'dark' },
    { id: 'magenta-violet', colorScheme: 'dark' },
  ],
  'mat',
);

const merged = withCoherentThemes(mergeMaterials(tiny as IMaterials, mat as IMaterials) as IMaterials);
const factories = (merged as { runtimeFactory: Array<() => { apply: (c: { theme: string }) => unknown }> }).runtimeFactory;

function applyAll(theme: string): string[] {
  log.length = 0;
  for (const factory of factories) {
    factory().apply({ theme });
  }
  return [...log];
}

// 通用 id：两包一起切（mat 反查 dark → cyan-orange）
assert.deepEqual(applyAll('dark'), ['tiny:dark', 'mat:cyan-orange']);
assert.deepEqual(applyAll('light'), ['tiny:light', 'mat:azure-blue']);
// mat 专属 id：TinyNG 反查深浅色一起切（修复混合 schema 边缘情况）
assert.deepEqual(applyAll('cyan-orange'), ['tiny:dark', 'mat:cyan-orange']);
assert.deepEqual(applyAll('magenta-violet'), ['tiny:dark', 'mat:magenta-violet']);
assert.deepEqual(applyAll('azure-blue'), ['tiny:light', 'mat:azure-blue']);
assert.deepEqual(applyAll('rose-red'), ['tiny:light', 'mat:rose-red']);
// 联合表也没有的 id：原样透传，交给各包自行回退
assert.deepEqual(applyAll('neon'), ['tiny:neon', 'mat:neon']);
// auto：node 无 window，getSystemColorScheme 回退 light
assert.deepEqual(applyAll('auto'), ['tiny:light', 'mat:azure-blue']);

console.log('coherent-themes verification passed ✓');
