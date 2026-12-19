import type { ILocaleDescriptor, IThemeDescriptor, MaterialsRuntimeFactory } from '@opentiny/genui-sdk-core';
import { TiLocale } from '@opentiny/ng';
import themeDarkCss from './theme-dark.css?raw';
import { installTinyNgLiveLocale } from './locale-live';
import { applyThemeStyle } from './theme-styles';

// 在任何 ti-* 实例创建前挂上语言补丁。测试里 @opentiny/ng 被 mock 时安装会直接跳过。
installTinyNgLiveLocale();

const themes: IThemeDescriptor[] = [
  { id: 'light', colorScheme: 'light' },
  { id: 'dark', colorScheme: 'dark' },
];

// light 是 CE styles.css 内联的默认主题，无需覆盖；dark 为物料包自维护的变量覆盖包（TinyNG 官方未提供暗色）
const themeCssMap: Record<string, string> = {
  dark: themeDarkCss,
};

function resolveTheme(theme: string): IThemeDescriptor {
  return themes.find((item) => item.id === theme) ?? themes[0];
}

const locales: Array<ILocaleDescriptor & { pack: string }> = [
  { id: 'zh_CN', pack: 'zh-CN' },
  { id: 'en_US', pack: 'en-US' },
  { id: 'es_US', pack: 'es-US' },
  { id: 'fr_FR', pack: 'fr-FR' },
  { id: 'pt_BR', pack: 'pt-BR' },
];

function resolveLocale(locale: string) {
  return locales.find((item) => item.id === locale) ?? locales[0];
}

// TiLocale 是全局状态：未显式传入 locale 时不切全局语言
function setLocale(locale: string | undefined): ILocaleDescriptor | undefined {
  if (locale === undefined) {
    return undefined;
  }
  const current = resolveLocale(locale);
  TiLocale.setLocale(current.pack);
  return current;
}

/**
 * @experimental 实验特性，API 可能在后续版本中发生变更。
 */
export const runtimeFactory: MaterialsRuntimeFactory = () => {
  return {
    themes,
    locales,
    apply(config) {
      const themeDescriptor = resolveTheme(config.theme);
      // 未声明的主题 id 回退 light（清除覆盖）
      applyThemeStyle(themeCssMap[themeDescriptor.id] ?? null);
      return { theme: themeDescriptor, locale: setLocale(config.locale) };
    },
  };
};
