import { afterEach, describe, expect, it } from 'vitest';
import { runtimeFactory } from '../runtime-factory';

const THEME_STYLE_ID = 'genui-mat-theme';

function getThemeStyle(): HTMLStyleElement | null {
  return document.getElementById(THEME_STYLE_ID) as HTMLStyleElement | null;
}

afterEach(() => {
  getThemeStyle()?.remove();
});

describe('angular-angular-material runtimeFactory', () => {
  it('声明四套官方 prebuilt 主题（2 亮 2 暗）', () => {
    const runtime = runtimeFactory();
    expect(runtime.themes).toEqual([
      { id: 'azure-blue', colorScheme: 'light' },
      { id: 'rose-red', colorScheme: 'light' },
      { id: 'cyan-orange', colorScheme: 'dark' },
      { id: 'magenta-violet', colorScheme: 'dark' },
    ]);
  });

  it('apply rose-red 注入亮色变量覆盖，作用域为 CE 宿主与 overlay', () => {
    const runtime = runtimeFactory();

    const result = runtime.apply({ theme: 'rose-red' });
    expect(result.theme).toEqual({ id: 'rose-red', colorScheme: 'light' });

    const style = getThemeStyle();
    expect(style?.textContent).toContain('--mat-sys-primary: #ba005c');
    expect(style?.textContent).toContain('genui-renderer-ng-element{');
    expect(style?.textContent).toContain('.cdk-overlay-container{');
    // html 选择器必须被改写，不能泄漏到宿主页面
    expect(style?.textContent).not.toContain('html{');
    // 亮色保留「画布透明、卡片纯白」约定
    expect(style?.textContent).toContain('--mat-sys-surface: #ffffff');
    expect(style?.textContent).toContain('color-scheme: light');
  });

  it('apply cyan-orange 注入暗色变量并声明 dark colorScheme', () => {
    const runtime = runtimeFactory();

    const result = runtime.apply({ theme: 'cyan-orange' });
    expect(result.theme).toEqual({ id: 'cyan-orange', colorScheme: 'dark' });

    const style = getThemeStyle();
    expect(style?.textContent).toContain('--mat-sys-primary: #00dddd');
    expect(style?.textContent).toContain('color-scheme: dark');
    // 暗色下卡片组件级 token 恢复跟随系统变量，不再硬编码纯白
    expect(style?.textContent).toContain('--mat-card-elevated-container-color: var(--mat-sys-surface-container-low)');
    expect(style?.textContent).not.toContain('--mat-sys-surface: #ffffff');
  });

  it('apply 默认主题 azure-blue 清除覆盖（回到 CE 内联默认主题）', () => {
    const runtime = runtimeFactory();
    runtime.apply({ theme: 'magenta-violet' });
    expect(getThemeStyle()).toBeTruthy();

    const result = runtime.apply({ theme: 'azure-blue' });
    expect(result.theme).toEqual({ id: 'azure-blue', colorScheme: 'light' });
    expect(getThemeStyle()).toBeNull();
  });

  it('apply 未声明的主题 id 回退 azure-blue', () => {
    const runtime = runtimeFactory();
    runtime.apply({ theme: 'rose-red' });
    expect(getThemeStyle()).toBeTruthy();

    const fallback = runtime.apply({ theme: 'neon' });
    expect(fallback.theme).toEqual({ id: 'azure-blue', colorScheme: 'light' });
    expect(getThemeStyle()).toBeNull();
  });

  it('重复 apply 同一主题幂等，只保留一个样式节点', () => {
    const runtime = runtimeFactory();
    runtime.apply({ theme: 'rose-red' });
    const first = getThemeStyle();
    runtime.apply({ theme: 'rose-red' });

    expect(getThemeStyle()).toBe(first);
    expect(document.querySelectorAll(`#${THEME_STYLE_ID}`)).toHaveLength(1);
  });

  it('亮暗主题来回切换只更新同一个样式节点', () => {
    const runtime = runtimeFactory();
    runtime.apply({ theme: 'rose-red' });
    const style = getThemeStyle();
    runtime.apply({ theme: 'magenta-violet' });

    expect(getThemeStyle()).toBe(style);
    expect(style?.textContent).toContain('--mat-sys-primary: #ffabf3');
    expect(style?.textContent).toContain('color-scheme: dark');
    expect(style?.textContent).not.toContain('--mat-sys-primary: #ba005c');
  });
});
