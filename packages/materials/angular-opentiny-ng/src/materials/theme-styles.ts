/**
 * TinyNG 主题 CSS 变量注入。
 *
 * CE 的 styles.css 已将默认主题（theme-default.css）的 CSS 变量内联在
 * `genui-renderer-ng-element` 元素选择器上，因此按官方方式全局加载
 * theme-*.css（`:root` 选择器）无法影响 CE 子树——`:root` 只匹配 html 元素，
 * CE 宿主自身的变量声明优先于从 html 继承的值。
 *
 * 这里把主题文件中的 `:root` 改写为 CE 宿主选择器后注入 `<style>`，
 * 相同特异性下靠文档顺序（后注入者胜）覆盖默认主题变量；
 * 移除 `<style>` 即恢复 styles.css 中的默认主题。
 */
const THEME_STYLE_ID = 'genui-tinyng-theme';

/**
 * 覆盖样式的目标选择器，与 CE styles.less 的作用域保持一致：
 * - `genui-renderer-ng-element`：CE 宿主，变量随继承作用于整个 CE 子树；
 * - `ti-drop`：TinyNG 弹层宿主。弹层通常在 CE 子树内（继承即可生效），
 *   万一被挂载到 CE 之外也能拿到主题变量。
 */
const CE_HOST_SELECTOR = 'genui-renderer-ng-element, ti-drop';

/** 把主题文件里的 `:root` 选择器改写为指定元素选择器。 */
export function scopeThemeCss(css: string, selector: string): string {
  return css.replaceAll(':root', selector);
}

/**
 * 应用 / 清除主题变量覆盖。
 * - `css` 为空：移除覆盖样式，恢复 CE styles.css 的默认主题。
 * - `css` 非空：注入（或更新）覆盖样式，同 id 幂等。
 */
export function applyThemeStyle(css: string | null | undefined): void {
  if (typeof document === 'undefined') {
    return;
  }

  let style = document.getElementById(THEME_STYLE_ID);

  if (!css) {
    style?.remove();
    return;
  }

  if (!style) {
    style = document.createElement('style');
    style.id = THEME_STYLE_ID;
    document.head.appendChild(style);
  }

  const scopedCss = scopeThemeCss(css, CE_HOST_SELECTOR);
  if (style.textContent !== scopedCss) {
    style.textContent = scopedCss;
  }
}
