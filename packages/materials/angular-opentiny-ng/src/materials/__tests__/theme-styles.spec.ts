import { afterEach, describe, expect, it } from 'vitest';
import { applyThemeStyle, scopeThemeCss } from '../theme-styles';

const THEME_STYLE_ID = 'genui-tinyng-theme';

function getThemeStyle(): HTMLStyleElement | null {
  return document.getElementById(THEME_STYLE_ID) as HTMLStyleElement | null;
}

afterEach(() => {
  getThemeStyle()?.remove();
});

describe('scopeThemeCss', () => {
  it('把 :root 选择器改写为主题作用域选择器', () => {
    const css = ':root { --ti-base-color-brand-6: #5E71FF; }';
    expect(scopeThemeCss(css, 'genui-runtime-root, genui-renderer-ng-element, ti-drop')).toBe(
      'genui-runtime-root, genui-renderer-ng-element, ti-drop { --ti-base-color-brand-6: #5E71FF; }',
    );
  });

  it('改写文件中出现的所有 :root 块', () => {
    const css = ':root { --a: 1; }\n/* 注释 */\n:root { --b: 2; }';
    expect(scopeThemeCss(css, 'host-el')).toBe('host-el { --a: 1; }\n/* 注释 */\nhost-el { --b: 2; }');
  });
});

describe('applyThemeStyle', () => {
  it('注入带固定 id 的主题覆盖样式', () => {
    applyThemeStyle(':root { --ti-base-color-brand-6: purple; }');

    const style = getThemeStyle();
    expect(style).toBeTruthy();
    expect(style?.tagName).toBe('STYLE');
    expect(style?.textContent).toBe('genui-runtime-root, genui-renderer-ng-element, ti-drop { --ti-base-color-brand-6: purple; }');
    expect(document.head.contains(style)).toBe(true);
  });

  it('重复应用同一主题不重复注入', () => {
    applyThemeStyle(':root { --a: 1; }');
    applyThemeStyle(':root { --a: 1; }');

    expect(document.querySelectorAll(`#${THEME_STYLE_ID}`).length).toBe(1);
  });

  it('切换主题时更新同一元素的内容', () => {
    applyThemeStyle(':root { --a: 1; }');
    const first = getThemeStyle();
    applyThemeStyle(':root { --a: 2; }');

    const second = getThemeStyle();
    expect(second).toBe(first);
    expect(second?.textContent).toBe('genui-runtime-root, genui-renderer-ng-element, ti-drop { --a: 2; }');
  });

  it('传入空值时移除覆盖样式', () => {
    applyThemeStyle(':root { --a: 1; }');
    expect(getThemeStyle()).toBeTruthy();

    applyThemeStyle(null);
    expect(getThemeStyle()).toBeNull();

    // 没有覆盖样式时再次清除不应报错
    applyThemeStyle(undefined);
    expect(getThemeStyle()).toBeNull();
  });
});
