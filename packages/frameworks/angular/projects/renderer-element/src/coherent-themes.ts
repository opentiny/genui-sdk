import {
  getSystemColorScheme,
  type IMaterials,
  type IMaterialsRuntime,
  type IMaterialsRuntimeConfig,
  type IThemeDescriptor,
  type MergedMaterials,
  type ThemeColorScheme,
} from '@opentiny/genui-sdk-core';

/**
 * 共存物料的主题 id 各不相同（TinyNG 用 light/dark，Angular Material 用 azure-blue/…）。
 * 在合并结果上包一层 apply：传入 id 不属于本包时，用所有包的联合主题表反查其深浅色，
 * 再落到本包第一个同深浅色的主题，让共存物料跟随同一个主题一起切换（双向都成立）。
 * 框架 ConfigProvider 仍纯透传，这层反查策略只存在于 CE 的产品组合里。
 * 注：与演练场 web / React 适配器里的同名实现保持一致（各组合层本地持有）。
 */
export function withCoherentThemes(materials: IMaterials): MergedMaterials {
  const merged = materials as MergedMaterials;
  const runtimeFactory = merged.runtimeFactory;
  if (!runtimeFactory) {
    return materials;
  }
  const factories = [...new Set(Array.isArray(runtimeFactory) ? runtimeFactory : [runtimeFactory])];
  // 联合主题表：跨包反查外来 id 的深浅色
  const catalog: IThemeDescriptor[] = factories.flatMap((factory) => factory().themes ?? []);

  const wrapped = factories.map((factory) => () => {
    const runtime = factory();
    const baseApply = runtime.apply.bind(runtime);
    return {
      ...runtime,
      apply(config: IMaterialsRuntimeConfig) {
        return baseApply({ ...config, theme: mapThemeId(runtime, catalog, config.theme) });
      },
    };
  });

  return { ...merged, runtimeFactory: wrapped };
}

/** 本包认识该 id 就原样用；否则按联合表反查深浅色，落到本包第一个同色主题 */
function mapThemeId(runtime: IMaterialsRuntime, catalog: readonly IThemeDescriptor[], theme: string): string {
  const own = runtime.themes ?? [];
  if (own.some((item) => item.id === theme)) {
    return theme;
  }
  const colorScheme: ThemeColorScheme | undefined =
    theme === 'auto' ? getSystemColorScheme() : catalog.find((item) => item.id === theme)?.colorScheme;
  if (!colorScheme) {
    return theme; // 联合表里也没有，交给本包自行回退
  }
  return own.find((item) => (item.colorScheme ?? 'light') === colorScheme)?.id ?? theme;
}
