import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

// 运行时工厂依赖 @opentiny/ng 的全局 TiLocale；mock 掉以避免拉起整个 Angular 组件库
vi.mock('@opentiny/ng', () => ({
  TiLocale: { setLocale: vi.fn() },
}));

import { TiLocale } from '@opentiny/ng';
import { runtimeFactory } from '../runtime-factory';

const THEME_STYLE_ID = 'genui-tinyng-theme';

function getThemeStyle(): HTMLStyleElement | null {
  return document.getElementById(THEME_STYLE_ID) as HTMLStyleElement | null;
}

beforeEach(() => {
  vi.mocked(TiLocale.setLocale).mockClear();
});

afterEach(() => {
  getThemeStyle()?.remove();
});

describe('angular-opentiny-ng runtimeFactory', () => {
  it('声明支持的主题与语言', () => {
    const runtime = runtimeFactory();
    expect(runtime.themes?.map((item) => item.id)).toEqual(['light', 'dark']);
    expect(runtime.locales?.map((item) => item.id)).toEqual(['zh_CN', 'en_US', 'es_US', 'fr_FR', 'pt_BR']);
  });

  it('apply dark 注入暗色变量覆盖包并声明 dark colorScheme', () => {
    const runtime = runtimeFactory();

    const dark = runtime.apply({ theme: 'dark' });
    expect(dark.theme).toEqual({ id: 'dark', colorScheme: 'dark' });
    const style = getThemeStyle();
    expect(style?.textContent).toContain('--ti-common-color-bg-white-normal: #262626');
    expect(style?.textContent).toContain('--ti-base-color-common-7: #E6E6E6');
    expect(style?.textContent).not.toContain(':root');

    // 暗色切回 light 清除覆盖
    runtime.apply({ theme: 'light' });
    expect(getThemeStyle()).toBeNull();
  });

  it('apply 未声明的主题 id 回退 light', () => {
    const runtime = runtimeFactory();
    runtime.apply({ theme: 'dark' });
    expect(getThemeStyle()).toBeTruthy();

    const fallback = runtime.apply({ theme: 'neon' });
    expect(fallback.theme).toEqual({ id: 'light', colorScheme: 'light' });
    expect(getThemeStyle()).toBeNull();
  });

  it('显式传入 locale 时切换 TinyNG 全局语言', () => {
    const runtime = runtimeFactory();
    const result = runtime.apply({ theme: 'light', locale: 'en_US' });

    expect(TiLocale.setLocale).toHaveBeenCalledWith('en-US');
    expect(result.locale).toMatchObject({ id: 'en_US' });
  });

  it('未显式传入 locale 时不改动宿主语言', () => {
    const runtime = runtimeFactory();
    const result = runtime.apply({ theme: 'light' });

    expect(TiLocale.setLocale).not.toHaveBeenCalled();
    expect(result.locale).toBeUndefined();
  });

  it('未声明的 locale id 回退列表第一项', () => {
    const runtime = runtimeFactory();
    const result = runtime.apply({ theme: 'light', locale: 'ja_JP' });

    expect(TiLocale.setLocale).toHaveBeenCalledWith('zh-CN');
    expect(result.locale).toMatchObject({ id: 'zh_CN' });
  });
});
