// Bundle.json 类型定义

// 基础类型
export interface II18nText {
  zh_CN: string;
  [key: string]: string;
}

export interface ILabel {
  text: II18nText;
}

export interface IDescription {
  zh_CN: string;
  [key: string]: string;
}

// 组件配置相关类型
export interface INpmConfig {
  package: string;
  exportName: string;
  destructuring: boolean;
  /** Angular NgModule 导出名。Vue / React 物料不写。 */
  moduleExportName?: string;
  /** Angular NgModule 是否解构 import。Vue / React 物料不写。 */
  moduleDestructuring?: boolean;
}

export interface INestingRule {
  childWhitelist: string;
  parentWhitelist: string;
  descendantBlacklist: string;
  ancestorWhitelist: string;
}

export interface IShortcuts {
  properties: string[];
}

export interface IContextMenu {
  actions: string[];
  disable: string[];
}

export interface IConfigure {
  loop: boolean;
  condition: boolean;
  styles: boolean;
  isContainer: boolean;
  isModal: boolean;
  isPopper: boolean;
  nestingRule: INestingRule;
  isNullNode: boolean;
  isLayout: boolean;
  rootSelector: string;
  shortcuts: IShortcuts;
  contextMenu: IContextMenu;
  invalidity: string[];
  clickCapture: boolean;
  framework: string;
}

// 属性配置相关类型
export interface IWidgetProps {
  [key: string]: any;
}

export interface IWidget {
  component: string;
  props: IWidgetProps;
}

export interface IPropertyContent {
  property: string;
  label: ILabel;
  description: IDescription;
  required: boolean;
  readOnly: boolean;
  disabled: boolean;
  cols: number;
  labelPosition: string;
  type: string;
  widget: IWidget;
  defaultValue?: any;
  device?: string[];
}

export interface IPropertyGroup {
  name: string;
  label: II18nText;
  content: IPropertyContent[];
  description: II18nText;
}

// 事件相关类型
export interface IFunctionParam {
  name: string;
  type: string;
  defaultValue: string;
  description: II18nText;
}

export interface IFunctionInfo {
  params: IFunctionParam[];
  returns: Record<string, any>;
}

export interface IEventConfig {
  label: II18nText;
  description: II18nText;
  type?: string;
  functionInfo?: IFunctionInfo;
  defaultValue?: string;
}

// 插槽相关类型
export interface ISlotConfig {
  label: II18nText;
  description: II18nText;
}

// Schema 相关类型
export interface IComponentSchema {
  properties?: IPropertyGroup[];
  events?: Record<string, IEventConfig>;
  slots?: Record<string, ISlotConfig>;
}

// 组件定义
export interface IComponent {
  id?: number;
  version?: string;
  name?: II18nText;
  component?: string;
  icon?: string;
  description?: string;
  doc_url?: string;
  screenshot?: string;
  tags?: string;
  keywords?: string;
  dev_mode?: string;
  npm?: INpmConfig;
  group?: string;
  category?: string;
  configure?: IConfigure;
  schema?: IComponentSchema;
}

/** Angular 属性指令挂在宿主元素上；结构指令挂在 NgTemplate / ng-container 上。 */
export type DirectiveKind = 'attribute' | 'structural';

/**
 * Angular 物料的可选扩展。Vue 指令不写这些字段。
 * autoApply 只表示存在同名挂载 pattern，判断逻辑留在渲染器里。
 */
export interface IAngularDirectiveMeta {
  kind?: DirectiveKind;
  /** Angular selector，供人阅读；渲染仍按 directiveName 查找 */
  selector?: string;
  exportAs?: string;
  autoApply?: boolean;
}

/**
 * 指令是挂在宿主组件或元素上的补充能力，不能单独作为 componentName。
 * 节点用 directives[].directiveName 声明要挂的指令，名称与 directive 一致。
 * 绑定落点由各框架渲染器约定；Vue 没有自动挂载。
 */
export interface IDirective {
  id?: number;
  version?: string;
  name?: II18nText;
  directive: string;
  description?: string;
  doc_url?: string;
  screenshot?: string;
  tags?: string;
  keywords?: string;
  npm?: INpmConfig;
  group?: string;
  category?: string;
  /** "*" 或可挂载的 componentName / 原生标签 */
  hosts?: '*' | string[];
  /** 渲染器内置指令，物料包不必提供实现 */
  builtin?: boolean;
  schema?: IComponentSchema;
  angular?: IAngularDirectiveMeta;
}

// 包配置
export interface IPackage {
  name: string;
  package: string;
  version: string;
  destructuring: boolean;
  script: string;
  css: string;
}

// 模板相关类型
export interface ITemplate {
  name: II18nText;
  icon: string;
  screenshot: string;
  snippetName: string;
  schema: {
    props: Record<string, any>;
  };
}

export interface ISnippetGroup {
  group?: string;
  label?: II18nText;
  children?: ISnippet[];
}

export interface ISnippet {
  name?: II18nText;
  icon?: string;
  screenshot?: string;
  snippetName: string;
  schema: IComponentSchema;
}

export type IBlock = any;

export type IMaterialsProtocolFramework = 'Vue' | 'React' | 'Angular' | string;

export interface IMaterialsProtocol {
  data: {
    framework: IMaterialsProtocolFramework;
    materials: {
      components?: IComponent[];
      directives?: IDirective[];
      packages?: IPackage[];
      snippets?: Array<ISnippetGroup | ISnippet>;
      blocks?: IBlock[];
    };
  };
}
