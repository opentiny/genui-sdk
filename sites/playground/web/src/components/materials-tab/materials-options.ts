import { THEME_PREVIEW_COLOR_PRESETS } from '../theme-preview';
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
  Angular: ['TinyNg'],
  React: ['Antd'],
};

export const MATERIAL_THEME_OPTIONS = [
  { textKey: 'materials.themeLight', value: 'light' },
  { textKey: 'materials.themeDark', value: 'dark' },
  { textKey: 'materials.themeLite', value: 'lite' },
  { textKey: 'materials.themeAuto', value: 'auto' },
];

export const ELEMENT_PLUS_THEME_OPTIONS = [
  { textKey: 'materials.themeLight', value: 'light' },
  { textKey: 'materials.themeDark', value: 'dark' },
  { textKey: 'materials.themeAuto', value: 'auto' },
];

/** antd 通过 darkAlgorithm 支持暗色；auto 跟随系统深浅色 */
export const ANT_THEME_OPTIONS = [
  { textKey: 'materials.themeLight', value: 'light' },
  { textKey: 'materials.themeDark', value: 'dark' },
  { textKey: 'materials.themeAuto', value: 'auto' },
];

/** TinyNG 仅提供品牌色主题，未提供暗色主题 */
export const NG_THEME_OPTIONS = [
  { textKey: 'materials.themeLight', value: 'light' },
  { textKey: 'materials.themePurple', value: 'purple' },
];

export function getThemeOptions(framework: string, componentLib: string) {
  if (framework === 'Angular' && componentLib === 'TinyNg') {
    return NG_THEME_OPTIONS;
  }
  if (framework === 'React' && componentLib === 'Antd') {
    return ANT_THEME_OPTIONS;
  }
  if (componentLib === 'ElementPlus') {
    return ELEMENT_PLUS_THEME_OPTIONS;
  }
  return MATERIAL_THEME_OPTIONS;
}

/**
 * 主题按框架独立记忆（React 的 dark 不会串到 Angular 卡片上），
 * 但物料运行时对未声明的主题 id 会回退到系统深浅色，因此任何写入状态前
 * 都要先收敛到该技术栈支持的主题集合。
 */
export function resolveSupportedTheme(
  theme: string | undefined,
  framework: string,
  componentLib: string,
): string {
  const options = getThemeOptions(framework, componentLib);
  return options.some((item) => item.value === theme) ? (theme as string) : options[0].value;
}

export const MATERIAL_THEME_COLOR_MAP = {
  light: THEME_PREVIEW_COLOR_PRESETS.light,
  dark: THEME_PREVIEW_COLOR_PRESETS.dark,
  lite: THEME_PREVIEW_COLOR_PRESETS.lite,
};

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
