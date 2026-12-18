import { ref, readonly, type Ref } from 'vue';
import { PlaygroundMode } from '../../constants';

export const FRAMEWORK_OPTIONS = [
  { name: 'Vue', textKey: 'materials.frameworkVue' },
  { name: 'Angular', textKey: 'materials.frameworkAngular' },
  { name: 'React', textKey: 'materials.frameworkReact' },
];

export function getFrameworkOptions(mode: PlaygroundMode) {
  if (mode === PlaygroundMode.Builder) {
    return FRAMEWORK_OPTIONS.filter((item) => item.name === 'Vue');
  }
  return [...FRAMEWORK_OPTIONS];
}

export const componentLibOptionsByFramework = {
  Vue: ['TinyVue', 'ElementPlus'],
  Angular: ['TinyNg', 'AngularMaterial'],
  React: ['Antd'],
};

/** 主题选项的 colorScheme 元信息：'system' 表示跟随系统深浅色（auto） */
export type ThemeOptionColorScheme = 'light' | 'dark' | 'system';

export interface ThemeOption {
  textKey: string;
  value: string;
  colorScheme: ThemeOptionColorScheme;
}

export const MATERIAL_THEME_OPTIONS: ThemeOption[] = [
  { textKey: 'materials.themeLight', value: 'light', colorScheme: 'light' },
  { textKey: 'materials.themeDark', value: 'dark', colorScheme: 'dark' },
  { textKey: 'materials.themeLite', value: 'lite', colorScheme: 'light' },
  { textKey: 'materials.themeAuto', value: 'auto', colorScheme: 'system' },
];

export const ELEMENT_PLUS_THEME_OPTIONS: ThemeOption[] = [
  { textKey: 'materials.themeLight', value: 'light', colorScheme: 'light' },
  { textKey: 'materials.themeDark', value: 'dark', colorScheme: 'dark' },
  { textKey: 'materials.themeAuto', value: 'auto', colorScheme: 'system' },
];

/** antd 通过 darkAlgorithm 支持暗色；auto 跟随系统深浅色 */
export const ANT_THEME_OPTIONS: ThemeOption[] = [
  { textKey: 'materials.themeLight', value: 'light', colorScheme: 'light' },
  { textKey: 'materials.themeDark', value: 'dark', colorScheme: 'dark' },
  { textKey: 'materials.themeAuto', value: 'auto', colorScheme: 'system' },
];

/** TinyNG 官方仅提供默认亮色主题；暗色由物料包自维护的变量覆盖包提供 */
export const NG_THEME_OPTIONS: ThemeOption[] = [
  { textKey: 'materials.themeLight', value: 'light', colorScheme: 'light' },
  { textKey: 'materials.themeDark', value: 'dark', colorScheme: 'dark' },
];

/** Angular Material 官方 M3 prebuilt 主题：azure-blue / rose-red 亮色，cyan-orange / magenta-violet 暗色 */
export const MAT_THEME_OPTIONS: ThemeOption[] = [
  { textKey: 'materials.themeAzureBlue', value: 'azure-blue', colorScheme: 'light' },
  { textKey: 'materials.themeRoseRed', value: 'rose-red', colorScheme: 'light' },
  { textKey: 'materials.themeCyanOrange', value: 'cyan-orange', colorScheme: 'dark' },
  { textKey: 'materials.themeMagentaViolet', value: 'magenta-violet', colorScheme: 'dark' },
];

export function getThemeOptions(framework: string, componentLib: string) {
  if (framework === 'Angular' && componentLib === 'TinyNg') {
    return NG_THEME_OPTIONS;
  }
  if (framework === 'Angular' && componentLib === 'AngularMaterial') {
    return MAT_THEME_OPTIONS;
  }
  if (framework === 'React' && componentLib === 'Antd') {
    return ANT_THEME_OPTIONS;
  }
  if (componentLib === 'ElementPlus') {
    return ELEMENT_PLUS_THEME_OPTIONS;
  }
  return MATERIAL_THEME_OPTIONS;
}

/** 未声明的主题 id 会被运行时回退到系统深浅色，写入状态前先收敛到该技术栈支持的主题集合 */
export function resolveSupportedTheme(
  theme: string | undefined,
  framework: string,
  componentLib: string,
): string {
  const options = getThemeOptions(framework, componentLib);
  return options.some((item) => item.value === theme) ? (theme as string) : options[0].value;
}

function readSystemColorScheme(): 'light' | 'dark' {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return 'light';
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

/** 系统深浅色偏好（响应式）：auto 主题解析与跨技术栈 colorScheme 匹配都依赖它 */
const systemColorScheme = ref<'light' | 'dark'>(readSystemColorScheme());
if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (event) => {
    systemColorScheme.value = event.matches ? 'dark' : 'light';
  });
}

/** 解析某技术栈下主题 id 的实际深浅色；auto 跟随系统偏好 */
export function getThemeColorScheme(
  theme: string,
  framework: string,
  componentLib: string,
): 'light' | 'dark' {
  const option = getThemeOptions(framework, componentLib).find((item) => item.value === theme);
  const colorScheme = option?.colorScheme ?? 'light';
  return colorScheme === 'system' ? systemColorScheme.value : colorScheme;
}

/**
 * 按深浅色反向匹配目标技术栈的第一个主题 id。
 * 演练场物料共存时，非激活技术栈的卡片跟随激活主题的深浅色，避免明暗混杂；
 * 目标技术栈没有同深浅色主题时（如 TinyNG 无暗色）回退其第一个主题。
 */
export function matchThemeByColorScheme(
  framework: string,
  componentLib: string,
  colorScheme: 'light' | 'dark',
): string {
  const options = getThemeOptions(framework, componentLib);
  return options.find((item) => item.colorScheme === colorScheme)?.value ?? options[0].value;
}

export const defaultComponentLib = {
  Vue: 'TinyVue',
  Angular: 'TinyNg',
  React: 'Antd',
};

export interface MaterialsCache {
  framework?: unknown;
  componentLib?: unknown;
}

const VALID_FRAMEWORKS = ['Vue', 'Angular', 'React'];

function validateMaterialsCache(cache: MaterialsCache): { framework: string; componentLib: string } {
  const framework =
    typeof cache.framework === 'string' && VALID_FRAMEWORKS.includes(cache.framework)
      ? cache.framework
      : 'Vue';

  const allowedLibs = componentLibOptionsByFramework[framework] ?? [];
  const componentLib =
    typeof cache.componentLib === 'string' && allowedLibs.includes(cache.componentLib)
      ? cache.componentLib
      : defaultComponentLib[framework];

  return { framework, componentLib };
}

export function useMaterialsConfig(initialCache: MaterialsCache = {}) {
  const validated = validateMaterialsCache(initialCache);

  const _framework = ref<string>(validated.framework);
  const _componentLib = ref<string>(validated.componentLib);

  function setFramework(name: string): void {
    if (!VALID_FRAMEWORKS.includes(name)) {
      return;
    }
    _framework.value = name;
    _componentLib.value = defaultComponentLib[name];
  }

  function setComponentLib(name: string): void {
    const allowed = componentLibOptionsByFramework[_framework.value] ?? [];
    if (allowed.includes(name)) {
      _componentLib.value = name;
    }
  }

  return {
    framework: readonly(_framework) as Readonly<Ref<string>>,
    componentLib: readonly(_componentLib) as Readonly<Ref<string>>,
    setFramework,
    setComponentLib,
  };
}
