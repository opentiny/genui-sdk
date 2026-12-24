/// <reference path="../css-raw.d.ts" />
import type { Injector } from '@angular/core';
import type { IMaterialsRuntimeConfig, IThemeDescriptor, MaterialsRuntimeFactory } from '@opentiny/genui-sdk-core';
// 直接引入官方 prebuilt 主题（?raw 字符串）：ng-packagr 按外部依赖透传，外层 vite 打包时内联，
// 始终与安装的 @angular/material 版本一致，无需拷贝或代码生成。
import azureBlueThemeCss from '@angular/material/prebuilt-themes/azure-blue.css?raw';
import roseRedThemeCss from '@angular/material/prebuilt-themes/rose-red.css?raw';
import cyanOrangeThemeCss from '@angular/material/prebuilt-themes/cyan-orange.css?raw';
import magentaVioletThemeCss from '@angular/material/prebuilt-themes/magenta-violet.css?raw';
import { applyMatThemeStyle, type MatThemeColorScheme } from './theme-styles';
import { applyMatLocale, locales } from './locale';

/** 官方 M3 prebuilt 主题：azure-blue / rose-red 为亮色，cyan-orange / magenta-violet 为暗色。 */
export const MAT_THEME_IDS = ['azure-blue', 'rose-red', 'cyan-orange', 'magenta-violet'] as const;

export type MatThemeId = (typeof MAT_THEME_IDS)[number];

const themes: IThemeDescriptor[] = [
  { id: 'azure-blue', colorScheme: 'light' },
  { id: 'rose-red', colorScheme: 'light' },
  { id: 'cyan-orange', colorScheme: 'dark' },
  { id: 'magenta-violet', colorScheme: 'dark' },
];

const themeCssMap: Record<MatThemeId, string> = {
  'azure-blue': azureBlueThemeCss,
  'rose-red': roseRedThemeCss,
  'cyan-orange': cyanOrangeThemeCss,
  'magenta-violet': magentaVioletThemeCss,
};

// azure-blue 是 CE styles.css 内联的默认主题，无需覆盖
const DEFAULT_THEME_ID: MatThemeId = 'azure-blue';

function resolveTheme(theme: string): IThemeDescriptor {
  return themes.find((item) => item.id === theme) ?? themes[0];
}

/**
 * Angular Material 运行时：按主题 id 注入对应的官方 prebuilt 变量表（2 亮 2 暗）。
 * 仅在显式传入 locale 时更新宿主的 DateAdapter 和 Intl 服务。
 * @experimental 实验特性，API 可能在后续版本中发生变更。
 */
export const runtimeFactory: MaterialsRuntimeFactory = () => {
  return {
    themes,
    locales,
    apply(config: Readonly<IMaterialsRuntimeConfig & { injector?: Injector }>) {
      const themeDescriptor = resolveTheme(config.theme);
      const id = themeDescriptor.id as MatThemeId;
      const colorScheme: MatThemeColorScheme = themeDescriptor.colorScheme === 'dark' ? 'dark' : 'light';
      applyMatThemeStyle(id === DEFAULT_THEME_ID ? null : themeCssMap[id], colorScheme);
      return { theme: themeDescriptor, locale: applyMatLocale(config.locale, config.injector) };
    },
  };
};
