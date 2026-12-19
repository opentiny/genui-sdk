// CE 的默认主题（azure-blue）内联在 renderer-element 的 styles.css 里，变量声明在
// genui-renderer-ng-element 宿主选择器上；切换其他官方 prebuilt 主题时，需把主题文件的
// html 选择器改写为 CE 宿主 + overlay 两个作用域后注入覆盖；移除样式即恢复默认主题。
// 与 angular-opentiny-ng 的 theme-styles 同一套模式，样式 id 相互独立。
const THEME_STYLE_ID = 'genui-mat-theme';

const CE_HOST_SELECTOR = 'genui-renderer-ng-element';
// MatSelect / menu / datepicker 等面板挂在 document.body 的 overlay 容器里，位于 CE 子树之外
const OVERLAY_SELECTOR = '.cdk-overlay-container';

export type MatThemeColorScheme = 'light' | 'dark';

// 亮色画布覆盖需与 renderer-element/src/styles.less 的同名覆盖保持一致：
// 注入的主题变量表会整体覆盖系统变量（含 surface/background），这里在其后重新声明
// 「CE 画布透明、卡片纯白」的演练场视觉约定，避免主题切换破坏卡片底色。
const LIGHT_HOST_CANVAS_OVERRIDES =
  '--mat-sys-background: transparent;' +
  '--mat-sys-surface: #ffffff;' +
  '--mat-sys-surface-dim: #ffffff;' +
  '--mat-sys-surface-bright: #ffffff;' +
  '--mat-sys-surface-container: #ffffff;' +
  '--mat-sys-surface-container-low: #ffffff;' +
  '--mat-sys-surface-container-lowest: #ffffff;' +
  '--mat-sys-surface-container-high: #ffffff;' +
  '--mat-sys-surface-container-highest: #ffffff;' +
  '--mat-sys-surface-variant: #ffffff;' +
  'color-scheme: light;' +
  'background-color: transparent;' +
  'display: block;';

const LIGHT_OVERLAY_CANVAS_OVERRIDES =
  '--mat-sys-background: #ffffff;' +
  '--mat-sys-surface: #ffffff;' +
  '--mat-sys-surface-container: #ffffff;' +
  '--mat-sys-surface-container-low: #ffffff;' +
  '--mat-sys-surface-container-high: #ffffff;' +
  '--mat-sys-surface-container-highest: #ffffff;' +
  'color-scheme: light;';

// 暗色主题（cyan-orange / magenta-violet）：画布保持透明让演练场深色聊天区透出，
// surface 直接用主题自带的暗色值（注入变量表在 styles.css 之后，同优先级后者生效）。
const DARK_HOST_CANVAS_OVERRIDES =
  '--mat-sys-background: transparent;' +
  'color-scheme: dark;' +
  'background-color: transparent;' +
  'display: block;';

const DARK_OVERLAY_CANVAS_OVERRIDES = 'color-scheme: dark;';

// styles.less 把卡片组件级 token 硬编码为纯白（优先级高于宿主上的系统变量），
// 暗色下需按 M3 默认取值（card/_m3-card.scss）恢复为跟随系统变量，否则暗色卡片依旧白底。
const DARK_CARD_TOKEN_OVERRIDES =
  `${CE_HOST_SELECTOR} .mat-mdc-card{` +
  '--mat-card-elevated-container-color: var(--mat-sys-surface-container-low);' +
  '--mat-card-outlined-container-color: var(--mat-sys-surface);' +
  '--mat-card-filled-container-color: var(--mat-sys-surface-container-highest);' +
  '}';

/** prebuilt 主题是单个 `html{...}` 变量块，取出其中的声明内容。 */
function extractThemeDeclarations(css: string): string {
  const match = css.trim().match(/^html\s*\{([\s\S]*)\}$/);
  if (!match) {
    throw new Error('[genui-mat-theme] unexpected prebuilt theme format: expected a single html{} block');
  }
  return match[1];
}

/** 注入（非空）/ 移除（空）主题变量覆盖，同 id 幂等。 */
export function applyMatThemeStyle(css: string | null | undefined, colorScheme: MatThemeColorScheme = 'light'): void {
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

  const declarations = extractThemeDeclarations(css);
  const hostOverrides = colorScheme === 'dark' ? DARK_HOST_CANVAS_OVERRIDES : LIGHT_HOST_CANVAS_OVERRIDES;
  const overlayOverrides = colorScheme === 'dark' ? DARK_OVERLAY_CANVAS_OVERRIDES : LIGHT_OVERLAY_CANVAS_OVERRIDES;
  const scopedCss =
    `${CE_HOST_SELECTOR}{${declarations}${hostOverrides}}` +
    `${OVERLAY_SELECTOR}{${declarations}${overlayOverrides}}` +
    (colorScheme === 'dark' ? DARK_CARD_TOKEN_OVERRIDES : '');
  if (style.textContent !== scopedCss) {
    style.textContent = scopedCss;
  }
}
