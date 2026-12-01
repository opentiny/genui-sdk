import type { ReactNode } from 'react';
import { ConfigProvider, theme as antdTheme } from 'antd';
import type { Locale } from 'antd/es/locale';
import zhCNModule from 'antd/locale/zh_CN.js';
import enUSModule from 'antd/locale/en_US.js';
import esESModule from 'antd/locale/es_ES.js';
import frFRModule from 'antd/locale/fr_FR.js';
import ptBRModule from 'antd/locale/pt_BR.js';
import dayjs from 'dayjs';
// 注册 dayjs 语言包：antd 的 ConfigProvider 只覆盖组件文案，DatePicker / Calendar 等
// 日期面板的星期、月份文案读取的是 dayjs 全局 locale，必须一并注册才能跟随切换。
// 'en' 是 dayjs 内置默认语言，无需导入。
import 'dayjs/locale/zh-cn';
import 'dayjs/locale/es';
import 'dayjs/locale/fr';
import 'dayjs/locale/pt-br';
import {
  getSystemColorScheme,
  type ILocaleDescriptor,
  type IThemeDescriptor,
  type MaterialsRuntimeFactory,
  type ThemeColorScheme,
} from '@opentiny/genui-sdk-core';

function resolveLocaleModule(localeModule: Locale | { default: Locale }): Locale {
  return (localeModule as { default?: Locale }).default ?? (localeModule as Locale);
}

const themes: IThemeDescriptor[] = [
  { id: 'light', colorScheme: 'light' },
  { id: 'dark', colorScheme: 'dark' },
];

const locales: Array<ILocaleDescriptor & { pack: Locale }> = [
  { id: 'zh_CN', pack: resolveLocaleModule(zhCNModule) },
  { id: 'en_US', pack: resolveLocaleModule(enUSModule) },
  { id: 'es_ES', pack: resolveLocaleModule(esESModule) },
  { id: 'fr_FR', pack: resolveLocaleModule(frFRModule) },
  { id: 'pt_BR', pack: resolveLocaleModule(ptBRModule) },
];

function resolveThemeDescriptor(theme: string, systemColorScheme: ThemeColorScheme): IThemeDescriptor {
  return (
    themes.find((item) => item.id === theme) ?? {
      id: systemColorScheme,
      colorScheme: systemColorScheme,
    }
  );
}

/**
 * 未显式传入 `locale`（`undefined`）时回退到默认语言包 `zh_CN`。
 * 回退只作用于 root 内的 ConfigProvider 作用域；dayjs 全局语言不受回退影响（见 apply 内说明）。
 */
function resolveLocale(locale: string | undefined): ILocaleDescriptor & { pack: Locale } {
  return locales.find((item) => item.id === locale) ?? locales[0];
}

/**
 * @experimental 实验特性，API 可能在后续版本中发生变更。
 */
export const runtimeFactory: MaterialsRuntimeFactory = () => {
  let colorScheme: ThemeColorScheme = 'light';
  let locale: Locale = locales[0].pack;

  const RuntimeRoot = ({ children }: { children?: ReactNode }) => (
    <ConfigProvider
      theme={{
        algorithm: colorScheme === 'dark' ? antdTheme.darkAlgorithm : antdTheme.defaultAlgorithm,
      }}
      locale={locale}
    >
      {children}
    </ConfigProvider>
  );

  return {
    themes,
    locales,
    apply(config) {
      const themeDescriptor = resolveThemeDescriptor(config.theme, getSystemColorScheme());
      const localeDescriptor = resolveLocale(config.locale);

      colorScheme = themeDescriptor.colorScheme ?? 'light';
      locale = localeDescriptor.pack;
      // 语言包自带的 `locale` 字段就是 dayjs 的语言名（如 zh_CN → 'zh-cn'）。
      if (config.locale !== undefined) {
        dayjs.locale(localeDescriptor.pack.locale);
      }

      return {
        theme: themeDescriptor,
        locale: localeDescriptor,
        root: RuntimeRoot,
      };
    },
  };
};
