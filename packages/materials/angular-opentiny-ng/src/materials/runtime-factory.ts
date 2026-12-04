import { signal } from '@angular/core';
import type { ILocaleDescriptor, IThemeDescriptor, MaterialsRuntimeFactory } from '@opentiny/genui-sdk-core';
import { TiLocale } from '@opentiny/ng';
import themePurpleCss from '@opentiny/ng-themes/theme-purple.css?raw';
import { createGenuiRuntimeRoot } from './runtime-root';
import { applyThemeStyle } from './theme-styles';

const themes: IThemeDescriptor[] = [
  { id: 'light', colorScheme: 'light' },
  { id: 'purple', colorScheme: 'light' },
];

// light 是 CE styles.css 内联的默认主题，无需覆盖
const themeCssMap: Record<string, string> = {
  purple: themePurpleCss,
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
  // root 只创建一次，theme / locale 变化只写 signal
  const theme = signal<string | undefined>(undefined);
  const locale = signal<string | undefined>(undefined);
  const root = createGenuiRuntimeRoot(theme, locale);

  return {
    themes,
    locales,
    apply(config) {
      const themeDescriptor = resolveTheme(config.theme);
      // 未声明的主题 id 回退 light（清除覆盖）
      applyThemeStyle(themeCssMap[themeDescriptor.id] ?? null);
      theme.set(themeDescriptor.id);
      locale.set(config.locale);
      return { theme: themeDescriptor, locale: setLocale(config.locale), root };
    },
  };
};
