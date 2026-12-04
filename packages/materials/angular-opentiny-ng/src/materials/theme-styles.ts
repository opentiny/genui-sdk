// CE 的主题变量声明在 genui-renderer-ng-element 选择器上，全局加载的 :root 主题影响不到 CE 子树，
// 需把主题文件的 :root 改写为 CE 宿主选择器后注入覆盖；移除样式即恢复默认主题
const THEME_STYLE_ID = 'genui-tinyng-theme';

// 主题变量作用域：runtime root 宿主（GenuiRuntimeRoot 渲染后的包裹层）、CE 宿主兜底，
// 以及 ti-drop 覆盖可能挂载到两者之外的 TinyNG 弹层
const CE_HOST_SELECTOR = 'genui-runtime-root, genui-renderer-ng-element, ti-drop';

/** 把主题文件里的 `:root` 选择器改写为指定元素选择器。 */
export function scopeThemeCss(css: string, selector: string): string {
  return css.replaceAll(':root', selector);
}

/** 注入（非空）/ 移除（空）主题变量覆盖，同 id 幂等。 */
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
