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
    expect(runtime.themes?.map((item) => item.id)).toEqual(['light', 'purple']);
    expect(runtime.locales?.map((item) => item.id)).toEqual(['zh_CN', 'en_US', 'es_US', 'fr_FR', 'pt_BR']);
  });

  it('apply 解析主题：light 清除覆盖，purple 注入紫色主题变量', () => {
    const runtime = runtimeFactory();

    const purple = runtime.apply({ theme: 'purple' });
    expect(purple.theme).toEqual({ id: 'purple', colorScheme: 'light' });
    const style = getThemeStyle();
    expect(style?.textContent).toContain('--ti-base-color-brand-6: #a97af8');
    expect(style?.textContent).not.toContain(':root');

    const light = runtime.apply({ theme: 'light' });
    expect(light.theme).toEqual({ id: 'light', colorScheme: 'light' });
    expect(getThemeStyle()).toBeNull();
  });

  it('apply 未声明的主题 id 回退 light', () => {
    const runtime = runtimeFactory();
    runtime.apply({ theme: 'purple' });
    expect(getThemeStyle()).toBeTruthy();

    const fallback = runtime.apply({ theme: 'dark' });
    expect(fallback.theme).toEqual({ id: 'light', colorScheme: 'light' });
    expect(getThemeStyle()).toBeNull();
  });

  it('apply 返回稳定的 Angular runtime root，由 factory 闭包 signal 驱动', () => {
    const runtime = runtimeFactory();
    const first = runtime.apply({ theme: 'purple', locale: 'en_US' });
    const second = runtime.apply({ theme: 'light' });

    expect(first.root).toBeTruthy();
    const cmp = (first.root as { ɵcmp?: { selectors?: string[][]; hostBindings?: unknown; ngContentSelectors?: string[] } }).ɵcmp;
    expect(cmp).toBeTruthy();
    expect(cmp?.selectors).toEqual([['genui-runtime-root']]);
    expect(cmp?.hostBindings).toBeTypeOf('function');
    expect(cmp?.inputs).toEqual({});
    expect(cmp?.ngContentSelectors).toEqual(['*']);
    expect(second.root).toBe(first.root);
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
