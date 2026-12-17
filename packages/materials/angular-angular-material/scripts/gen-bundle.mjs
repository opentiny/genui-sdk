// 一次性脚本：生成 Angular Material 物料包的 bundle.json 协议描述
// 用法：node scripts/gen-bundle.mjs
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const VERSION = '20.2.14';

let seq = 0;

const toOptions = (list) => list.map((v) => ({ label: v, value: v }));

const strProp = (property, labelZh, descZh, extra = {}) => ({
  property,
  label: { text: { zh_CN: labelZh } },
  description: { zh_CN: descZh },
  required: extra.required ?? false,
  readOnly: false,
  disabled: false,
  cols: 12,
  labelPosition: 'left',
  type: extra.type ?? 'string',
  widget: { component: extra.widget ?? 'InputConfigurator', props: extra.widgetProps ?? {} },
  ...(extra.defaultValue !== undefined ? { defaultValue: extra.defaultValue } : {}),
});

const boolProp = (property, labelZh, descZh, extra = {}) => ({
  property,
  label: { text: { zh_CN: labelZh } },
  description: { zh_CN: descZh },
  required: false,
  readOnly: false,
  disabled: false,
  cols: 12,
  labelPosition: 'left',
  type: 'boolean',
  widget: { component: 'CheckBoxConfigurator', props: {} },
  ...(extra.defaultValue !== undefined ? { defaultValue: extra.defaultValue } : {}),
});

const numProp = (property, labelZh, descZh, extra = {}) => ({
  property,
  label: { text: { zh_CN: labelZh } },
  description: { zh_CN: descZh },
  required: false,
  readOnly: false,
  disabled: false,
  cols: 12,
  labelPosition: 'left',
  type: 'number',
  widget: { component: 'NumberConfigurator', props: {} },
  ...(extra.defaultValue !== undefined ? { defaultValue: extra.defaultValue } : {}),
});

const selectProp = (property, labelZh, descZh, options, extra = {}) =>
  strProp(property, labelZh, descZh, {
    ...extra,
    widget: 'SelectConfigurator',
    widgetProps: { options: toOptions(options) },
  });

const arrayProp = (property, labelZh, descZh, extra = {}) => ({
  property,
  label: { text: { zh_CN: labelZh } },
  description: { zh_CN: descZh },
  required: false,
  readOnly: false,
  disabled: false,
  cols: 12,
  labelPosition: 'left',
  type: 'array',
  widget: { component: 'ArrayConfigurator', props: {} },
  ...(extra.defaultValue !== undefined ? { defaultValue: extra.defaultValue } : {}),
});

const event = (labelZh, descZh, params = []) => ({
  label: { zh_CN: labelZh },
  description: { zh_CN: descZh },
  type: 'event',
  functionInfo: { params, returns: {} },
});

/** Schema / LLM 协议与 OpenTiny 物料一致：事件名是 onXxx（click → onClick）。 */
const toOnEventName = (name) =>
  /^on[A-Z]/.test(name) ? name : `on${name.charAt(0).toUpperCase()}${name.slice(1)}`;

const withOnEvents = (events = {}) =>
  Object.fromEntries(Object.entries(events).map(([name, cfg]) => [toOnEventName(name), cfg]));

const param = (name, type, descZh) => ({
  name,
  type,
  defaultValue: '',
  description: { zh_CN: descZh },
});

const ngModelEvent = () =>
  event('值改变事件', '值改变时触发（双向绑定 ngModel 自动生成 onNgModelChange）', [
    param('value', 'any', '当前的值'),
  ]);

const group = (content) => ({
  name: '0',
  label: { zh_CN: '基础属性' },
  content,
  description: { zh_CN: '' },
});

const colorOptions = ['primary', 'accent', 'warn'];

const componentEntry = ({
  component,
  nameZh,
  icon,
  description,
  docUrl,
  groupName,
  keywords,
  tags,
  isContainer = false,
  isModal = false,
  isLayout = false,
  properties = [],
  events = {},
  slots = {},
  exportName,
}) => ({
  id: ++seq,
  version: VERSION,
  name: { zh_CN: nameZh },
  component,
  icon,
  description,
  doc_url: docUrl,
  screenshot: '',
  tags,
  keywords,
  dev_mode: 'proCode',
  npm: { package: '@angular/material', exportName: exportName ?? component, destructuring: false },
  group: groupName,
  category: 'angular-material',
  configure: {
    loop: true,
    condition: true,
    styles: true,
    isContainer,
    isModal,
    isPopper: false,
    nestingRule: {
      childWhitelist: '',
      parentWhitelist: '',
      descendantBlacklist: '',
      ancestorWhitelist: '',
    },
    isNullNode: false,
    isLayout,
    rootSelector: '',
    shortcuts: { properties: [] },
    contextMenu: {
      actions: ['copy', 'remove', 'insert', 'updateAttr', 'bindEvent', 'createBlock'],
      disable: [],
    },
    invalidity: [],
    clickCapture: true,
    framework: 'Angular',
  },
  schema: {
    properties: properties.length ? [group(properties)] : [],
    events: withOnEvents(events),
    slots,
  },
});

const defaultSlot = (labelZh, descZh) => ({
  default: { label: { zh_CN: labelZh }, description: { zh_CN: descZh } },
});

const components = [
  // ============ 基础组件 ============
  componentEntry({
    component: 'MatButton',
    nameZh: '按钮',
    icon: 'button',
    description: 'Material Design 按钮组件，支持多种外观样式和主题色',
    docUrl: 'https://material.angular.dev/components/button/overview',
    groupName: '基础组件',
    keywords: 'button,按钮,点击',
    tags: 'button,按钮,基础组件',
    properties: [
      selectProp('matButton', '外观', '按钮外观：text、filled、elevated、outlined、tonal', ['text', 'filled', 'elevated', 'outlined', 'tonal'], { defaultValue: 'filled' }),
      selectProp('color', '颜色', '主题色：primary、accent、warn', colorOptions, { defaultValue: 'primary' }),
      boolProp('disabled', '禁用', '是否禁用按钮', { defaultValue: false }),
      boolProp('disableRipple', '禁用涟漪', '是否禁用点击涟漪效果'),
      boolProp('disabledInteractive', '禁用可交互', '禁用状态下仍可交互（接收点击与焦点）'),
    ],
    events: {
      click: event('点击事件', '按钮点击时触发', [param('event', 'Event', '原生点击事件对象')]),
    },
    isContainer: true,
    slots: defaultSlot('按钮内容', '按钮文案或图标'),
  }),
  componentEntry({
    component: 'MatIconButton',
    nameZh: '图标按钮',
    icon: 'button',
    description: 'Material Design 图标按钮，对应 button[matIconButton]，用于工具栏等只显示图标的操作',
    docUrl: 'https://material.angular.dev/components/button/overview',
    groupName: '基础组件',
    keywords: 'icon button,图标按钮',
    tags: 'button,图标按钮,基础组件',
    properties: [
      selectProp('color', '颜色', '主题色：primary、accent、warn', colorOptions),
      boolProp('disabled', '禁用', '是否禁用按钮', { defaultValue: false }),
      boolProp('disableRipple', '禁用涟漪', '是否禁用点击涟漪效果'),
      boolProp('disabledInteractive', '禁用可交互', '禁用状态下仍可交互（接收点击与焦点）'),
    ],
    events: {
      click: event('点击事件', '按钮点击时触发', [param('event', 'Event', '原生点击事件对象')]),
    },
    isContainer: true,
    slots: defaultSlot('按钮内容', '通常放置 MatIcon'),
  }),
  componentEntry({
    component: 'MatFabButton',
    nameZh: '悬浮按钮',
    icon: 'fab',
    description: 'Material Design FAB 悬浮操作按钮（button[mat-fab]）',
    docUrl: 'https://material.angular.dev/components/button/overview',
    groupName: '基础组件',
    keywords: 'fab,悬浮按钮',
    tags: 'fab,按钮,基础组件',
    properties: [
      boolProp('extended', '扩展', '是否显示扩展标签（extended FAB）'),
      selectProp('color', '颜色', '主题色：primary、accent、warn', colorOptions),
      boolProp('disabled', '禁用', '是否禁用按钮', { defaultValue: false }),
      boolProp('disableRipple', '禁用涟漪', '是否禁用点击涟漪效果'),
    ],
    events: {
      click: event('点击事件', '按钮点击时触发', [param('event', 'Event', '原生点击事件对象')]),
    },
    slots: defaultSlot('按钮内容', '通常放置 MatIcon，扩展模式可加文案'),
  }),
  componentEntry({
    component: 'MatMiniFabButton',
    nameZh: '迷你悬浮按钮',
    icon: 'fab',
    description: '小型 FAB（button[mat-mini-fab]）',
    docUrl: 'https://material.angular.dev/components/button/overview',
    groupName: '基础组件',
    keywords: 'mini fab,迷你悬浮按钮',
    tags: 'fab,按钮,基础组件',
    properties: [
      selectProp('color', '颜色', '主题色：primary、accent、warn', colorOptions),
      boolProp('disabled', '禁用', '是否禁用按钮', { defaultValue: false }),
      boolProp('disableRipple', '禁用涟漪', '是否禁用点击涟漪效果'),
    ],
    events: {
      click: event('点击事件', '按钮点击时触发', [param('event', 'Event', '原生点击事件对象')]),
    },
    slots: defaultSlot('按钮内容', '通常放置 MatIcon'),
  }),
  componentEntry({
    component: 'MatIcon',
    nameZh: '图标',
    icon: 'icon',
    description: 'Material Design 图标组件，展示矢量图标',
    docUrl: 'https://material.angular.dev/components/icon/overview',
    groupName: '基础组件',
    keywords: 'icon,图标',
    tags: 'icon,图标,基础组件',
    properties: [
      strProp('fontIcon', '图标名称', 'Material Icons 字体图标名称，如 home、favorite、settings'),
      selectProp('color', '颜色', '主题色：primary、accent、warn', colorOptions),
      boolProp('inline', '行内模式', '是否以行内方式展示图标'),
    ],
  }),
  componentEntry({
    component: 'MatDivider',
    nameZh: '分割线',
    icon: 'divider',
    description: '用于分隔内容的分割线',
    docUrl: 'https://material.angular.dev/components/divider/overview',
    groupName: '基础组件',
    keywords: 'divider,分割线,分隔',
    tags: 'divider,分割线,基础组件',
    properties: [
      boolProp('vertical', '垂直', '是否为垂直方向的分割线'),
      boolProp('inset', '内缩', '是否内缩分割线'),
    ],
  }),

  // ============ 表单组件 ============
  componentEntry({
    component: 'MatFormField',
    nameZh: '表单容器',
    icon: 'form-field',
    description: '表单控件容器，为输入类控件提供 Material 风格的标签、提示与校验样式',
    docUrl: 'https://material.angular.dev/components/form-field/overview',
    groupName: '表单组件',
    keywords: 'form-field,表单,输入容器',
    tags: 'form-field,表单,容器',
    isContainer: true,
    properties: [
      selectProp('appearance', '外观', '表单外观：fill、outline', ['fill', 'outline'], { defaultValue: 'outline' }),
      selectProp('floatLabel', '标签浮动', '标签浮动方式：auto、always', ['auto', 'always'], { defaultValue: 'auto' }),
      selectProp('color', '颜色', '主题色：primary、accent、warn', colorOptions, { defaultValue: 'primary' }),
      boolProp('hideRequiredMarker', '隐藏必填标记', '是否隐藏必填星号标记'),
      strProp('hintLabel', '提示文本', '表单字段的提示文本'),
    ],
    slots: defaultSlot('控件内容', '表单控件内容，通常放置 input(matInput) 输入框或 MatSelect 等控件'),
  }),
  componentEntry({
    component: 'MatLabel',
    nameZh: '表单标签',
    icon: 'label',
    description: '表单字段的浮动标签文本，用于 MatFormField 内部',
    docUrl: 'https://material.angular.dev/components/form-field/overview',
    groupName: '表单组件',
    keywords: 'label,标签',
    tags: 'label,标签,表单',
    properties: [],
    slots: defaultSlot('标签内容', '标签文本内容'),
  }),
  componentEntry({
    component: 'MatHint',
    nameZh: '表单提示',
    icon: 'hint',
    description: 'MatFormField 下方提示文案（mat-hint）',
    docUrl: 'https://material.angular.dev/components/form-field/overview',
    groupName: '表单组件',
    keywords: 'hint,提示',
    tags: 'hint,表单',
    properties: [
      selectProp('align', '对齐', '提示对齐：start、end', ['start', 'end']),
    ],
    slots: defaultSlot('提示内容', '提示文本'),
  }),
  componentEntry({
    component: 'MatError',
    nameZh: '表单错误',
    icon: 'error',
    description: 'MatFormField 校验错误文案（mat-error）',
    docUrl: 'https://material.angular.dev/components/form-field/overview',
    groupName: '表单组件',
    keywords: 'error,错误',
    tags: 'error,表单',
    properties: [],
    slots: defaultSlot('错误内容', '错误文本'),
  }),
  componentEntry({
    component: 'MatCheckbox',
    nameZh: '复选框',
    icon: 'checkbox',
    description: 'Material Design 复选框，支持双向绑定',
    docUrl: 'https://material.angular.dev/components/checkbox/overview',
    groupName: '表单组件',
    keywords: 'checkbox,复选框',
    tags: 'checkbox,复选框,表单',
    properties: [
      boolProp('ngModel', '选中状态', '是否选中（双向绑定）', { defaultValue: false }),
      selectProp('color', '颜色', '主题色：primary、accent、warn', colorOptions, { defaultValue: 'primary' }),
      selectProp('labelPosition', '标签位置', '标签位置：after、before', ['after', 'before'], { defaultValue: 'after' }),
      boolProp('disabled', '禁用', '是否禁用'),
      boolProp('indeterminate', '不确定状态', '是否显示为不确定状态'),
    ],
    events: { ngModelChange: ngModelEvent() },
    slots: defaultSlot('标签内容', '复选框的标签文本'),
  }),
  componentEntry({
    component: 'MatSlideToggle',
    nameZh: '开关',
    icon: 'switch',
    description: 'Material Design 滑动开关，支持双向绑定',
    docUrl: 'https://material.angular.dev/components/slide-toggle/overview',
    groupName: '表单组件',
    keywords: 'slide-toggle,开关',
    tags: 'slide-toggle,开关,表单',
    properties: [
      boolProp('ngModel', '开关状态', '是否打开（双向绑定）', { defaultValue: false }),
      selectProp('color', '颜色', '主题色：primary、accent、warn', colorOptions, { defaultValue: 'primary' }),
      selectProp('labelPosition', '标签位置', '标签位置：after、before', ['after', 'before'], { defaultValue: 'after' }),
      boolProp('disabled', '禁用', '是否禁用'),
    ],
    events: { ngModelChange: ngModelEvent() },
    slots: defaultSlot('标签内容', '开关的标签文本'),
  }),
  componentEntry({
    component: 'MatSlider',
    nameZh: '滑块',
    icon: 'slider',
    description: 'Material Design 滑块，通过拖动选择数值，支持双向绑定',
    docUrl: 'https://material.angular.dev/components/slider/overview',
    groupName: '表单组件',
    keywords: 'slider,滑块',
    tags: 'slider,滑块,表单',
    isContainer: true,
    properties: [
      numProp('min', '最小值', '滑块最小值', { defaultValue: 0 }),
      numProp('max', '最大值', '滑块最大值', { defaultValue: 100 }),
      numProp('step', '步长', '滑块步长', { defaultValue: 1 }),
      boolProp('discrete', '离散显示', '拖动时是否显示离散数值标签'),
      boolProp('showTickMarks', '刻度线', '是否显示刻度线'),
      boolProp('disabled', '禁用', '是否禁用'),
    ],
    slots: defaultSlot('滑块拇指', '必须放置 input，并声明 matSliderThumb: true；ngModel 写在该 input 上'),
  }),
  componentEntry({
    component: 'MatSelect',
    nameZh: '选择器',
    icon: 'select',
    description: 'Material Design 下拉选择器，支持单选、多选与双向绑定',
    docUrl: 'https://material.angular.dev/components/select/overview',
    groupName: '表单组件',
    keywords: 'select,选择器,下拉',
    tags: 'select,选择器,表单',
    isContainer: true,
    properties: [
      strProp('ngModel', '选中值', '当前选中的值（双向绑定）', { widget: 'ObjectConfigurator' }),
      strProp('placeholder', '占位文本', '未选中时的占位提示'),
      boolProp('multiple', '多选', '是否支持多选'),
      boolProp('required', '必填', '是否必填'),
      boolProp('disabled', '禁用', '是否禁用'),
    ],
    events: {
      ngModelChange: ngModelEvent(),
      selectionChange: event('选择变化事件', '选中项变化时触发', [param('event', 'MatSelectChange', '选择变化事件对象')]),
    },
    slots: defaultSlot('选项内容', '通常放置多个 MatOption 选项组件'),
  }),
  componentEntry({
    component: 'MatOption',
    nameZh: '选项',
    icon: 'option',
    description: 'MatSelect 的下拉选项',
    docUrl: 'https://material.angular.dev/components/select/overview',
    groupName: '表单组件',
    keywords: 'option,选项',
    tags: 'option,选项,表单',
    properties: [
      strProp('value', '选项值', '选项的值'),
      boolProp('disabled', '禁用', '是否禁用该选项'),
    ],
    slots: defaultSlot('选项文本', '选项显示的文本'),
  }),
  componentEntry({
    component: 'MatRadioGroup',
    nameZh: '单选框组',
    icon: 'radio-group',
    description: '单选框分组容器，管理一组 MatRadioButton，支持双向绑定',
    docUrl: 'https://material.angular.dev/components/radio/overview',
    groupName: '表单组件',
    keywords: 'radio,单选框',
    tags: 'radio-group,单选框,表单',
    isContainer: true,
    properties: [
      strProp('ngModel', '选中值', '当前选中的值（双向绑定）', { widget: 'ObjectConfigurator' }),
      strProp('name', '名称', '单选框组名称（同一组保持一致）'),
      selectProp('color', '颜色', '主题色：primary、accent、warn', colorOptions, { defaultValue: 'primary' }),
      selectProp('labelPosition', '标签位置', '标签位置：after、before', ['after', 'before'], { defaultValue: 'after' }),
      boolProp('disabled', '禁用', '是否禁用整组'),
    ],
    events: { ngModelChange: ngModelEvent() },
    slots: defaultSlot('单选项内容', '放置多个 MatRadioButton 单选项'),
  }),
  componentEntry({
    component: 'MatRadioButton',
    nameZh: '单选项',
    icon: 'radio',
    description: '单选项，需放置在 MatRadioGroup 内',
    docUrl: 'https://material.angular.dev/components/radio/overview',
    groupName: '表单组件',
    keywords: 'radio,单选项',
    tags: 'radio,单选框,表单',
    properties: [
      strProp('value', '选项值', '该单选项的值'),
      selectProp('color', '颜色', '主题色：primary、accent、warn', colorOptions, { defaultValue: 'primary' }),
      boolProp('disabled', '禁用', '是否禁用该选项'),
    ],
    slots: defaultSlot('选项文本', '单选项的标签文本'),
  }),
  componentEntry({
    component: 'MatButtonToggleGroup',
    nameZh: '按钮开关组',
    icon: 'button-toggle-group',
    description: '按钮开关组，可单选或多选，支持双向绑定',
    docUrl: 'https://material.angular.dev/components/button-toggle/overview',
    groupName: '表单组件',
    keywords: 'button-toggle,按钮开关',
    tags: 'button-toggle,按钮开关,表单',
    isContainer: true,
    properties: [
      strProp('ngModel', '选中值', '当前选中的值（双向绑定）', { widget: 'ObjectConfigurator' }),
      selectProp('appearance', '外观', '按钮开关组外观：standard、legacy', ['standard', 'legacy'], { defaultValue: 'standard' }),
      boolProp('multiple', '多选', '是否允许多选'),
      boolProp('disabled', '禁用', '是否禁用'),
    ],
    events: {
      ngModelChange: ngModelEvent(),
      change: event('切换事件', '选中项变化时触发', [param('event', 'MatButtonToggleChange', '切换事件对象')]),
    },
    slots: defaultSlot('按钮开关内容', '放置多个 MatButtonToggle'),
  }),
  componentEntry({
    component: 'MatButtonToggle',
    nameZh: '按钮开关',
    icon: 'button-toggle',
    description: '单个按钮开关，需放置在 MatButtonToggleGroup 内',
    docUrl: 'https://material.angular.dev/components/button-toggle/overview',
    groupName: '表单组件',
    keywords: 'button-toggle,按钮开关',
    tags: 'button-toggle,按钮开关,表单',
    properties: [
      strProp('value', '选项值', '该按钮开关的值'),
      boolProp('checked', '选中', '是否默认选中'),
      boolProp('disabled', '禁用', '是否禁用'),
    ],
    slots: defaultSlot('按钮文本', '按钮开关显示的文本'),
  }),

  // ============ 布局组件 ============
  componentEntry({
    component: 'MatCard',
    nameZh: '卡片',
    icon: 'card',
    description: 'Material Design 卡片容器，用于聚合展示信息',
    docUrl: 'https://material.angular.dev/components/card/overview',
    groupName: '布局组件',
    keywords: 'card,卡片,容器',
    tags: 'card,卡片,布局',
    isContainer: true,
    isLayout: true,
    properties: [
      selectProp('appearance', '外观', '卡片外观：outlined、raised', ['outlined', 'raised'], { defaultValue: 'outlined' }),
    ],
    slots: {
      default: { label: { zh_CN: '卡片内容' }, description: { zh_CN: '卡片主体内容' } },
      header: { label: { zh_CN: '卡片头部' }, description: { zh_CN: '放置 MatCardHeader 卡片头部' } },
    },
  }),
  componentEntry({
    component: 'MatCardHeader',
    nameZh: '卡片头部',
    icon: 'card-header',
    description: '卡片头部容器，通常包含标题与副标题',
    docUrl: 'https://material.angular.dev/components/card/overview',
    groupName: '布局组件',
    keywords: 'card-header,卡片头部',
    tags: 'card-header,卡片,布局',
    isContainer: true,
    properties: [],
    slots: defaultSlot('头部内容', '通常放置 MatCardTitle 与 MatCardSubtitle'),
  }),
  componentEntry({
    component: 'MatCardTitle',
    nameZh: '卡片标题',
    icon: 'card-title',
    description: '卡片标题文本',
    docUrl: 'https://material.angular.dev/components/card/overview',
    groupName: '布局组件',
    keywords: 'card-title,卡片标题',
    tags: 'card-title,卡片,布局',
    isContainer: true,
    properties: [],
    slots: defaultSlot('标题内容', '标题文本内容'),
  }),
  componentEntry({
    component: 'MatCardSubtitle',
    nameZh: '卡片副标题',
    icon: 'card-subtitle',
    description: '卡片副标题文本',
    docUrl: 'https://material.angular.dev/components/card/overview',
    groupName: '布局组件',
    keywords: 'card-subtitle,卡片副标题',
    tags: 'card-subtitle,卡片,布局',
    isContainer: true,
    properties: [],
    slots: defaultSlot('副标题内容', '副标题文本内容'),
  }),
  componentEntry({
    component: 'MatCardContent',
    nameZh: '卡片内容',
    icon: 'card-content',
    description: '卡片主体内容容器',
    docUrl: 'https://material.angular.dev/components/card/overview',
    groupName: '布局组件',
    keywords: 'card-content,卡片内容',
    tags: 'card-content,卡片,布局',
    isContainer: true,
    properties: [],
    slots: defaultSlot('内容', '卡片主体内容'),
  }),
  componentEntry({
    component: 'MatCardActions',
    nameZh: '卡片操作区',
    icon: 'card-actions',
    description: '卡片底部操作按钮容器',
    docUrl: 'https://material.angular.dev/components/card/overview',
    groupName: '布局组件',
    keywords: 'card-actions,卡片操作',
    tags: 'card-actions,卡片,布局',
    isContainer: true,
    properties: [],
    slots: defaultSlot('操作区', '通常放置 MatButton 操作按钮'),
  }),
  componentEntry({
    component: 'MatCardFooter',
    nameZh: '卡片页脚',
    icon: 'card-footer',
    description: '卡片底部页脚区域',
    docUrl: 'https://material.angular.dev/components/card/overview',
    groupName: '布局组件',
    keywords: 'card-footer,卡片页脚',
    tags: 'card-footer,卡片,布局',
    isContainer: true,
    properties: [],
    slots: defaultSlot('页脚内容', '页脚文本或操作'),
  }),
  componentEntry({
    component: 'MatCardTitleGroup',
    nameZh: '卡片标题组',
    icon: 'card-title-group',
    description: '卡片标题与图片并排组合容器',
    docUrl: 'https://material.angular.dev/components/card/overview',
    groupName: '布局组件',
    keywords: 'card-title-group,标题组',
    tags: 'card-title-group,卡片,布局',
    isContainer: true,
    properties: [],
    slots: defaultSlot('标题组内容', '标题、副标题与图片'),
  }),
  componentEntry({
    component: 'MatToolbar',
    nameZh: '工具栏',
    icon: 'toolbar',
    description: '页面顶部工具栏容器，常用于标题栏',
    docUrl: 'https://material.angular.dev/components/toolbar/overview',
    groupName: '布局组件',
    keywords: 'toolbar,工具栏',
    tags: 'toolbar,工具栏,布局',
    isContainer: true,
    isLayout: true,
    properties: [
      selectProp('color', '颜色', '主题色：primary、accent、warn', colorOptions, { defaultValue: 'primary' }),
    ],
    slots: defaultSlot('工具栏内容', '工具栏内容，如标题文本或按钮'),
  }),
  componentEntry({
    component: 'MatSidenavContainer',
    nameZh: '侧边栏容器',
    icon: 'sidenav',
    description: '侧边导航布局容器，内含 MatSidenav 与 MatSidenavContent',
    docUrl: 'https://material.angular.dev/components/sidenav/overview',
    groupName: '布局组件',
    keywords: 'sidenav,侧边栏,抽屉',
    tags: 'sidenav,布局',
    isContainer: true,
    isLayout: true,
    properties: [
      boolProp('autosize', '自动尺寸', '内容变化时是否自动重新计算尺寸'),
      boolProp('hasBackdrop', '遮罩', '是否显示遮罩（over/push 模式）'),
    ],
    slots: defaultSlot('侧边栏布局', '放置 MatSidenav 与 MatSidenavContent'),
  }),
  componentEntry({
    component: 'MatSidenav',
    nameZh: '侧边栏',
    icon: 'sidenav',
    description: '侧边导航面板',
    docUrl: 'https://material.angular.dev/components/sidenav/overview',
    groupName: '布局组件',
    keywords: 'sidenav,侧边栏',
    tags: 'sidenav,布局',
    isContainer: true,
    properties: [
      selectProp('mode', '模式', '显示模式：over、push、side', ['over', 'push', 'side'], { defaultValue: 'over' }),
      selectProp('position', '位置', '位置：start、end', ['start', 'end'], { defaultValue: 'start' }),
      boolProp('opened', '打开', '是否打开', { defaultValue: false }),
      boolProp('fixedInViewport', '固定视口', '是否固定在视口'),
    ],
    events: {
      openedChange: event('开关变化', '打开状态变化时触发', [param('opened', 'boolean', '是否打开')]),
    },
    slots: defaultSlot('侧边栏内容', '导航列表等'),
  }),
  componentEntry({
    component: 'MatSidenavContent',
    nameZh: '侧边栏主内容',
    icon: 'sidenav-content',
    description: '侧边栏布局的主内容区',
    docUrl: 'https://material.angular.dev/components/sidenav/overview',
    groupName: '布局组件',
    keywords: 'sidenav-content,主内容',
    tags: 'sidenav,布局',
    isContainer: true,
    properties: [],
    slots: defaultSlot('主内容', '页面主体'),
  }),
  componentEntry({
    component: 'MatGridList',
    nameZh: '网格列表',
    icon: 'grid',
    description: '按列数划分的网格布局容器',
    docUrl: 'https://material.angular.dev/components/grid-list/overview',
    groupName: '布局组件',
    keywords: 'grid-list,网格',
    tags: 'grid,布局',
    isContainer: true,
    isLayout: true,
    properties: [
      numProp('cols', '列数', '网格列数', { defaultValue: 2 }),
      {
        ...strProp('rowHeight', '行高', '数字表示像素（如 100），比例用字符串（如 1:1），也可用 fit', {
          defaultValue: 100,
        }),
        type: 'number | string',
      },
      numProp('gutterSize', '间距', '格子间距（px）'),
    ],
    slots: defaultSlot('网格内容', '放置多个 MatGridTile'),
  }),
  componentEntry({
    component: 'MatGridTile',
    nameZh: '网格块',
    icon: 'grid-tile',
    description: '网格列表中的单个格子',
    docUrl: 'https://material.angular.dev/components/grid-list/overview',
    groupName: '布局组件',
    keywords: 'grid-tile,网格块',
    tags: 'grid,布局',
    isContainer: true,
    properties: [
      numProp('colspan', '跨列', '占据列数', { defaultValue: 1 }),
      numProp('rowspan', '跨行', '占据行数', { defaultValue: 1 }),
    ],
    slots: defaultSlot('格子内容', '格子内展示内容'),
  }),
  componentEntry({
    component: 'MatList',
    nameZh: '列表',
    icon: 'list',
    description: 'Material Design 列表容器',
    docUrl: 'https://material.angular.dev/components/list/overview',
    groupName: '布局组件',
    keywords: 'list,列表',
    tags: 'list,列表,布局',
    isContainer: true,
    properties: [],
    slots: defaultSlot('列表内容', '放置多个 MatListItem 列表项'),
  }),
  componentEntry({
    component: 'MatListItem',
    nameZh: '列表项',
    icon: 'list-item',
    description: '列表项，需放置在 MatList 内',
    docUrl: 'https://material.angular.dev/components/list/overview',
    groupName: '布局组件',
    keywords: 'list-item,列表项',
    tags: 'list-item,列表,布局',
    isContainer: true,
    properties: [],
    slots: defaultSlot('列表项内容', '列表项文本或内容'),
  }),
  componentEntry({
    component: 'MatNavList',
    nameZh: '导航列表',
    icon: 'nav-list',
    description: '用于导航链接的列表容器',
    docUrl: 'https://material.angular.dev/components/list/overview',
    groupName: '布局组件',
    keywords: 'nav-list,导航列表',
    tags: 'list,导航,布局',
    isContainer: true,
    properties: [],
    slots: defaultSlot('导航项', '放置带链接的 MatListItem'),
  }),
  componentEntry({
    component: 'MatActionList',
    nameZh: '操作列表',
    icon: 'action-list',
    description: '用于操作按钮的列表容器',
    docUrl: 'https://material.angular.dev/components/list/overview',
    groupName: '布局组件',
    keywords: 'action-list,操作列表',
    tags: 'list,布局',
    isContainer: true,
    properties: [],
    slots: defaultSlot('操作项', '放置可点击的 MatListItem'),
  }),
  componentEntry({
    component: 'MatSelectionList',
    nameZh: '选择列表',
    icon: 'selection-list',
    description: '可多选/单选的列表，子节点为 MatListOption',
    docUrl: 'https://material.angular.dev/components/list/overview',
    groupName: '布局组件',
    keywords: 'selection-list,选择列表',
    tags: 'list,选择,布局',
    isContainer: true,
    properties: [
      boolProp('multiple', '多选', '是否允许多选', { defaultValue: true }),
      boolProp('disabled', '禁用', '是否禁用'),
    ],
    events: {
      selectionChange: event('选择变化', '选中项变化时触发', [param('event', 'MatSelectionListChange', '选择事件')]),
    },
    slots: defaultSlot('选项', '放置多个 MatListOption'),
  }),
  componentEntry({
    component: 'MatListOption',
    nameZh: '列表选项',
    icon: 'list-option',
    description: '选择列表中的单个选项',
    docUrl: 'https://material.angular.dev/components/list/overview',
    groupName: '布局组件',
    keywords: 'list-option,列表选项',
    tags: 'list,选择,布局',
    isContainer: true,
    properties: [
      strProp('value', '值', '选项值'),
      boolProp('selected', '选中', '是否选中'),
      boolProp('disabled', '禁用', '是否禁用'),
    ],
    slots: defaultSlot('选项内容', '选项文案'),
  }),
  componentEntry({
    component: 'MatAccordion',
    nameZh: '手风琴',
    icon: 'accordion',
    description: '手风琴容器，可约束内部 MatExpansionPanel 的展开行为',
    docUrl: 'https://material.angular.dev/components/expansion/overview',
    groupName: '布局组件',
    keywords: 'accordion,手风琴',
    tags: 'accordion,手风琴,布局',
    isContainer: true,
    properties: [
      boolProp('multi', '多开', '是否允许多个面板同时展开'),
      boolProp('hideToggle', '隐藏箭头', '是否隐藏所有面板箭头'),
      selectProp('displayMode', '显示模式', 'default 或 flat', ['default', 'flat']),
      selectProp('togglePosition', '箭头位置', 'before 或 after', ['before', 'after']),
    ],
    slots: defaultSlot('面板列表', '放置多个 MatExpansionPanel'),
  }),
  componentEntry({
    component: 'MatExpansionPanel',
    nameZh: '手风琴面板',
    icon: 'expansion-panel',
    description: '可展开/折叠的内容面板，常用于详情展示',
    docUrl: 'https://material.angular.dev/components/expansion/overview',
    groupName: '布局组件',
    keywords: 'expansion,手风琴,折叠面板',
    tags: 'expansion-panel,手风琴,布局',
    isContainer: true,
    properties: [
      boolProp('expanded', '展开', '是否展开', { defaultValue: false }),
      boolProp('disabled', '禁用', '是否禁用'),
      boolProp('hideToggle', '隐藏箭头', '是否隐藏展开箭头'),
    ],
    events: {
      opened: event('展开事件', '面板展开时触发'),
      closed: event('折叠事件', '面板折叠时触发'),
    },
    slots: defaultSlot('面板内容', '面板展开后的内容'),
  }),
  componentEntry({
    component: 'MatExpansionPanelHeader',
    nameZh: '手风琴面板头部',
    icon: 'expansion-panel-header',
    description: '手风琴面板的头部，可点击展开/折叠',
    docUrl: 'https://material.angular.dev/components/expansion/overview',
    groupName: '布局组件',
    keywords: 'expansion-header,手风琴头部',
    tags: 'expansion-panel-header,手风琴,布局',
    isContainer: true,
    properties: [],
    slots: defaultSlot('头部内容', '通常放置 MatExpansionPanelTitle 标题'),
  }),
  componentEntry({
    component: 'MatExpansionPanelTitle',
    nameZh: '手风琴面板标题',
    icon: 'expansion-panel-title',
    description: '手风琴面板的标题文本',
    docUrl: 'https://material.angular.dev/components/expansion/overview',
    groupName: '布局组件',
    keywords: 'expansion-title,手风琴标题',
    tags: 'expansion-panel-title,手风琴,布局',
    isContainer: true,
    properties: [],
    slots: defaultSlot('标题内容', '标题文本'),
  }),
  componentEntry({
    component: 'MatExpansionPanelDescription',
    nameZh: '手风琴面板描述',
    icon: 'expansion-panel-description',
    description: '手风琴面板头部的次要描述文本',
    docUrl: 'https://material.angular.dev/components/expansion/overview',
    groupName: '布局组件',
    keywords: 'expansion-description,手风琴描述',
    tags: 'expansion-panel-description,手风琴,布局',
    isContainer: true,
    properties: [],
    slots: defaultSlot('描述内容', '描述文本'),
  }),
  componentEntry({
    component: 'MatExpansionPanelActionRow',
    nameZh: '手风琴面板操作行',
    icon: 'expansion-panel-actions',
    description: '面板底部操作按钮行',
    docUrl: 'https://material.angular.dev/components/expansion/overview',
    groupName: '布局组件',
    keywords: 'expansion-actions,手风琴操作',
    tags: 'expansion-panel-action-row,手风琴,布局',
    isContainer: true,
    properties: [],
    slots: defaultSlot('操作内容', '通常放置 MatButton'),
  }),

  // ============ 导航组件 ============
  componentEntry({
    component: 'MatTabs',
    nameZh: '标签页',
    icon: 'tabs',
    description: 'Material Design 标签页容器，用于切换不同内容区域',
    docUrl: 'https://material.angular.dev/components/tabs/overview',
    groupName: '导航组件',
    keywords: 'tabs,标签页',
    tags: 'tabs,标签页,导航',
    exportName: 'MatTabGroup',
    isContainer: true,
    isLayout: true,
    properties: [
      numProp('selectedIndex', '选中索引', '当前激活的标签索引（从 0 开始）', { defaultValue: 0 }),
      selectProp('color', '颜色', '主题色：primary、accent、warn', colorOptions, { defaultValue: 'primary' }),
      boolProp('dynamicHeight', '动态高度', '是否随内容自动调整高度'),
      boolProp('mat-stretch-tabs', '拉伸标签', '是否拉伸标签填满头部'),
    ],
    events: {
      selectedIndexChange: event('选中索引变化', '选中标签索引变化时触发', [param('index', 'number', '当前索引')]),
      selectedTabChange: event('标签切换', '选中标签变化时触发', [param('event', 'MatTabChangeEvent', '标签切换事件对象')]),
    },
    slots: defaultSlot('标签页内容', '放置多个 MatTab 标签页'),
  }),
  componentEntry({
    component: 'MatTab',
    nameZh: '标签页项',
    icon: 'tab',
    description: '单个标签页，需放置在 MatTabs 内',
    docUrl: 'https://material.angular.dev/components/tabs/overview',
    groupName: '导航组件',
    keywords: 'tab,标签页项',
    tags: 'tab,标签页,导航',
    isContainer: true,
    properties: [
      strProp('label', '标签文本', '标签页标题文本'),
      boolProp('disabled', '禁用', '是否禁用该标签'),
    ],
    slots: defaultSlot('标签页内容', '该标签页的内容'),
  }),
  componentEntry({
    component: 'MatTabNav',
    nameZh: '标签导航栏',
    icon: 'tab-nav',
    description: '基于链接的标签导航栏（mat-tab-nav-bar）。tabPanel 绑定旁边的 MatTabNavPanel 实例，不会自动接上',
    docUrl: 'https://material.angular.dev/components/tabs/overview',
    groupName: '导航组件',
    keywords: 'tab-nav,标签导航',
    tags: 'tabs,导航',
    isContainer: true,
    properties: [
      strProp('tabPanel', '关联面板', 'MatTabNavPanel 实例（常用 ref / JSExpression）'),
      selectProp('color', '颜色', '主题色：primary、accent、warn', colorOptions),
      boolProp('fitInkBarToContent', '墨条贴合', '墨条是否贴合内容宽度'),
    ],
    slots: defaultSlot('导航链接', '放置多个 MatTabLink'),
  }),
  componentEntry({
    component: 'MatTabLink',
    nameZh: '标签导航链接',
    icon: 'tab-link',
    description: '标签导航栏中的链接。宿主是 a[mat-tab-link]，href 才能导航',
    docUrl: 'https://material.angular.dev/components/tabs/overview',
    groupName: '导航组件',
    keywords: 'tab-link,标签链接',
    tags: 'tabs,导航',
    isContainer: true,
    properties: [
      strProp('href', '链接', '导航地址。宿主为 <a>，作为原生属性写入'),
      boolProp('active', '激活', '是否为当前激活项'),
      boolProp('disabled', '禁用', '是否禁用'),
    ],
    slots: defaultSlot('链接内容', '链接文案'),
  }),
  componentEntry({
    component: 'MatTabNavPanel',
    nameZh: '标签导航面板',
    icon: 'tab-nav-panel',
    description: '与 MatTabNav 关联的内容面板',
    docUrl: 'https://material.angular.dev/components/tabs/overview',
    groupName: '导航组件',
    keywords: 'tab-nav-panel,标签面板',
    tags: 'tabs,导航',
    isContainer: true,
    properties: [],
    slots: defaultSlot('面板内容', '当前标签对应内容'),
  }),
  componentEntry({
    component: 'MatAutocomplete',
    nameZh: '自动完成',
    icon: 'autocomplete',
    description: '自动完成面板；通过 input 的 matAutocomplete 绑定本组件实例（可用 ref）',
    docUrl: 'https://material.angular.dev/components/autocomplete/overview',
    groupName: '表单组件',
    keywords: 'autocomplete,自动完成',
    tags: 'autocomplete,表单',
    isContainer: true,
    properties: [
      boolProp('autoActiveFirstOption', '自动激活首项', '打开时是否激活第一项'),
      boolProp('disableRipple', '禁用涟漪', '是否禁用涟漪'),
    ],
    slots: defaultSlot('选项', '放置 MatOption'),
  }),
  componentEntry({
    component: 'MatDatepicker',
    nameZh: '日期选择器',
    icon: 'datepicker',
    description: '日期选择弹出层。放在 MatFormField 内，用 ref 暴露实例；input 的 matDatepicker 和 MatDatepickerToggle 的 for 都绑定这个 ref。toggle 必须 matIconSuffix: true，图标才在输入框行末。宿主需 provideNativeDateAdapter',
    docUrl: 'https://material.angular.dev/components/datepicker/overview',
    groupName: '表单组件',
    keywords: 'datepicker,日期',
    tags: 'datepicker,表单',
    properties: [
      boolProp('disabled', '禁用', '是否禁用'),
      boolProp('touchUi', '触控 UI', '是否使用触控大面板'),
    ],
  }),
  componentEntry({
    component: 'MatDateRangePicker',
    nameZh: '日期范围选择器',
    icon: 'daterange',
    description: '日期范围选择弹出层。放在 MatFormField 内，用 ref 暴露实例。MatDateRangeInput 的 rangePicker 和 MatDatepickerToggle 的 for 都绑定这个 ref。输入框放在 MatDateRangeInput 里，开始日期挂 matStartDate，结束日期挂 matEndDate。宿主需 provideNativeDateAdapter',
    docUrl: 'https://material.angular.dev/components/datepicker/overview',
    groupName: '表单组件',
    keywords: 'date-range,日期范围',
    tags: 'datepicker,表单',
    properties: [
      boolProp('disabled', '禁用', '是否禁用'),
      boolProp('touchUi', '触控 UI', '是否使用触控大面板'),
    ],
  }),
  componentEntry({
    component: 'MatDateRangeInput',
    nameZh: '日期范围输入',
    icon: 'daterange',
    description: '日期范围输入框。放在 MatFormField 内，rangePicker 绑定 MatDateRangePicker 的 ref。里面放两个 input：开始日期 matStartDate，结束日期 matEndDate',
    docUrl: 'https://material.angular.dev/components/datepicker/overview',
    groupName: '表单组件',
    keywords: 'date-range-input,日期范围输入',
    tags: 'datepicker,表单',
    isContainer: true,
    properties: [
      strProp('rangePicker', '关联选择器', 'MatDateRangePicker 实例，与 toggle 的 for 用同一个 ref'),
    ],
    slots: defaultSlot('起止输入', '两个 input。开始日期 props.matStartDate 为 true，结束日期 props.matEndDate 为 true'),
  }),
  componentEntry({
    component: 'MatDatepickerToggle',
    nameZh: '日期选择开关',
    icon: 'datepicker-toggle',
    description: '打开日期选择器的图标按钮。放在 MatFormField 内必须 matIconSuffix: true，图标才在输入框行末；for 绑定 MatDatepicker 的 ref',
    docUrl: 'https://material.angular.dev/components/datepicker/overview',
    groupName: '表单组件',
    keywords: 'datepicker-toggle,日期开关',
    tags: 'datepicker,表单',
    properties: [
      strProp('for', '关联选择器', 'MatDatepicker 实例，与 input 的 matDatepicker 用同一个 ref'),
      boolProp('matIconSuffix', '行末图标', '放在 MatFormField 内必须为 true，图标才在输入框行末', { defaultValue: true }),
      boolProp('disabled', '禁用', '是否禁用'),
    ],
  }),
  componentEntry({
    component: 'MatTimepicker',
    nameZh: '时间选择器',
    icon: 'timepicker',
    description: '时间选择弹出层。放在 MatFormField 内，用 ref 暴露实例；input 的 matTimepicker 和 MatTimepickerToggle 的 for 都绑定这个 ref。toggle 必须 matIconSuffix: true，图标才在输入框行末',
    docUrl: 'https://material.angular.dev/components/timepicker/overview',
    groupName: '表单组件',
    keywords: 'timepicker,时间',
    tags: 'timepicker,表单',
    properties: [],
  }),
  componentEntry({
    component: 'MatTimepickerToggle',
    nameZh: '时间选择开关',
    icon: 'timepicker-toggle',
    description: '打开时间选择器的图标按钮。放在 MatFormField 内必须 matIconSuffix: true，图标才在输入框行末；for 绑定 MatTimepicker 的 ref',
    docUrl: 'https://material.angular.dev/components/timepicker/overview',
    groupName: '表单组件',
    keywords: 'timepicker-toggle,时间开关',
    tags: 'timepicker,表单',
    properties: [
      strProp('for', '关联选择器', 'MatTimepicker 实例，与 input 的 matTimepicker 用同一个 ref', { required: true }),
      boolProp('matIconSuffix', '行末图标', '放在 MatFormField 内必须为 true，图标才在输入框行末', { defaultValue: true }),
      boolProp('disabled', '禁用', '是否禁用'),
    ],
  }),
  componentEntry({
    component: 'MatStepper',
    nameZh: '步进器',
    icon: 'stepper',
    description: '水平/垂直步进流程容器',
    docUrl: 'https://material.angular.dev/components/stepper/overview',
    groupName: '导航组件',
    keywords: 'stepper,步进',
    tags: 'stepper,导航',
    isContainer: true,
    isLayout: true,
    properties: [
      selectProp('orientation', '方向', 'horizontal 或 vertical', ['horizontal', 'vertical'], {
        defaultValue: 'horizontal',
      }),
      boolProp('linear', '线性', '是否必须按序完成', { defaultValue: true }),
      numProp('selectedIndex', '选中索引', '当前步骤索引', { defaultValue: 0 }),
    ],
    events: {
      selectionChange: event('步骤变化', '选中步骤变化时触发', [param('event', 'StepperSelectionChange', '步骤事件')]),
    },
    slots: defaultSlot('步骤', '放置多个 MatStep'),
  }),
  componentEntry({
    component: 'MatStep',
    nameZh: '步骤',
    icon: 'step',
    description: '步进器中的单个步骤',
    docUrl: 'https://material.angular.dev/components/stepper/overview',
    groupName: '导航组件',
    keywords: 'step,步骤',
    tags: 'stepper,导航',
    isContainer: true,
    properties: [
      strProp('label', '标签', '步骤标题'),
      boolProp('optional', '可选', '是否为可选步骤'),
      boolProp('editable', '可编辑', '完成后是否可回退编辑', { defaultValue: true }),
      boolProp('completed', '已完成', '是否标记完成'),
    ],
    slots: defaultSlot('步骤内容', '该步骤表单或说明'),
  }),

  // ============ 数据展示 ============
  componentEntry({
    component: 'MatChipSet',
    nameZh: '碎片组',
    icon: 'chip',
    description: '静态展示用碎片容器，子节点为 MatChip',
    docUrl: 'https://material.angular.dev/components/chips/overview',
    groupName: '数据展示',
    keywords: 'chip,碎片,标签',
    tags: 'chip,碎片,数据',
    isContainer: true,
    properties: [
      boolProp('disabled', '禁用', '是否禁用整组碎片'),
      strProp('role', 'ARIA 角色', '非空时默认 presentation，为空则省略'),
    ],
    slots: defaultSlot('碎片列表', '放置 MatChip 子节点'),
  }),
  componentEntry({
    component: 'MatChip',
    nameZh: '碎片',
    icon: 'chip',
    description: '单个展示碎片，需放在 MatChipSet 内；可配合 matChipRemove / matChipAvatar',
    docUrl: 'https://material.angular.dev/components/chips/overview',
    groupName: '数据展示',
    keywords: 'chip,碎片',
    tags: 'chip,碎片,数据',
    isContainer: true,
    properties: [
      boolProp('removable', '可移除', '是否可移除（需子节点挂 matChipRemove）', { defaultValue: true }),
      boolProp('highlighted', '高亮', '是否高亮选中样式'),
      boolProp('disabled', '禁用', '是否禁用'),
      selectProp('color', '颜色', '主题色：primary、accent、warn', colorOptions),
      strProp('value', '值', '碎片关联值'),
    ],
    events: {
      removed: event('移除事件', '点击移除图标时触发'),
    },
    slots: defaultSlot('碎片内容', '文案、头像与移除图标'),
  }),
  componentEntry({
    component: 'MatChipListbox',
    nameZh: '碎片列表框',
    icon: 'chip',
    description: '可选择碎片列表，子节点为 MatChipOption，支持 ngModel',
    docUrl: 'https://material.angular.dev/components/chips/overview',
    groupName: '数据展示',
    keywords: 'chip,listbox,碎片选择',
    tags: 'chip,碎片,选择,数据',
    isContainer: true,
    properties: [
      boolProp('multiple', '多选', '是否允许多选'),
      boolProp('selectable', '可选', '是否允许选择', { defaultValue: true }),
      boolProp('required', '必填', '是否必填'),
      boolProp('disabled', '禁用', '是否禁用'),
      boolProp('hideSingleSelectionIndicator', '隐藏单选指示', '单选时是否隐藏勾选指示'),
      strProp('aria-orientation', '方向', 'ARIA 方向：horizontal / vertical'),
    ],
    events: {
      change: event('选择变化', '选中项变化时触发', [param('event', 'MatChipListboxChange', '选择变化事件')]),
      ...Object.fromEntries([['ngModelChange', ngModelEvent()]]),
    },
    slots: defaultSlot('选项碎片', '放置 MatChipOption 子节点'),
  }),
  componentEntry({
    component: 'MatChipOption',
    nameZh: '可选碎片',
    icon: 'chip',
    description: '可选择碎片，需放在 MatChipListbox 内',
    docUrl: 'https://material.angular.dev/components/chips/overview',
    groupName: '数据展示',
    keywords: 'chip,option,可选碎片',
    tags: 'chip,碎片,选择,数据',
    isContainer: true,
    properties: [
      boolProp('selected', '选中', '是否选中'),
      boolProp('selectable', '可选', '是否允许选择', { defaultValue: true }),
      boolProp('disabled', '禁用', '是否禁用'),
      boolProp('removable', '可移除', '是否可移除'),
      selectProp('color', '颜色', '主题色：primary、accent、warn', colorOptions),
      strProp('value', '值', '选项值'),
    ],
    events: {
      selectionChange: event('选中变化', '选中状态变化时触发', [
        param('event', 'MatChipSelectionChange', '选中变化事件'),
      ]),
    },
    slots: defaultSlot('碎片内容', '选项文案与图标'),
  }),
  componentEntry({
    component: 'MatChipGrid',
    nameZh: '碎片网格',
    icon: 'chip',
    description: '可输入式碎片容器；input 通过 matChipInputFor 绑定本组件实例',
    docUrl: 'https://material.angular.dev/components/chips/overview',
    groupName: '数据展示',
    keywords: 'chip-grid,碎片输入',
    tags: 'chip,碎片,数据',
    isContainer: true,
    properties: [
      boolProp('disabled', '禁用', '是否禁用'),
      boolProp('required', '必填', '是否必填'),
    ],
    slots: defaultSlot('碎片行', '放置 MatChipRow，并可配合 input[matChipInputFor]'),
  }),
  componentEntry({
    component: 'MatChipRow',
    nameZh: '碎片行',
    icon: 'chip',
    description: '碎片网格中的可编辑碎片行',
    docUrl: 'https://material.angular.dev/components/chips/overview',
    groupName: '数据展示',
    keywords: 'chip-row,碎片行',
    tags: 'chip,碎片,数据',
    isContainer: true,
    properties: [
      boolProp('removable', '可移除', '是否可移除', { defaultValue: true }),
      boolProp('disabled', '禁用', '是否禁用'),
      strProp('value', '值', '碎片值'),
    ],
    events: {
      removed: event('移除事件', '移除时触发'),
    },
    slots: defaultSlot('碎片内容', '文案与移除图标'),
  }),
  componentEntry({
    component: 'MatPaginator',
    nameZh: '分页器',
    icon: 'pagination',
    description: 'Material Design 分页器，通常配合表格使用',
    docUrl: 'https://material.angular.dev/components/paginator/overview',
    groupName: '数据展示',
    keywords: 'paginator,分页',
    tags: 'paginator,分页,数据',
    properties: [
      numProp('length', '总数', '数据总条数', { defaultValue: 0 }),
      numProp('pageSize', '每页条数', '每页显示条数', { defaultValue: 10 }),
      numProp('pageIndex', '当前页码', '当前页码（从 0 开始）', { defaultValue: 0 }),
      arrayProp('pageSizeOptions', '每页条数选项', '可选的每页条数，如 [10, 20, 50]', { defaultValue: [10, 20, 50] }),
      boolProp('hidePageSize', '隐藏每页条数', '是否隐藏每页条数选择器'),
      boolProp('showFirstLastButtons', '首尾按钮', '是否显示跳转首页/末页按钮'),
      boolProp('disabled', '禁用', '是否禁用'),
    ],
    events: {
      page: event('翻页事件', '翻页时触发', [param('event', 'PageEvent', '分页事件对象')]),
    },
  }),
  componentEntry({
    component: 'MatTable',
    nameZh: '数据表格',
    icon: 'table',
    description:
      'Material 数据表格。children 顺序：先 matHeaderRowDef/matRowDef/matFooterRowDef/matNoDataRow，再 ng-container+matColumnDef（可 sticky/stickyEnd）+ NgTemplate 单元格；也可用 MatTextColumn。',
    docUrl: 'https://material.angular.dev/components/table/overview',
    groupName: '数据展示',
    keywords: 'table,表格',
    tags: 'table,数据',
    isContainer: true,
    properties: [
      arrayProp('dataSource', '数据源', '表格数据源（数组或 MatTableDataSource）'),
    ],
    slots: defaultSlot(
      '列与行定义',
      'ng-container+matColumnDef、NgTemplate 行/空数据/页脚定义，或 MatTextColumn',
    ),
  }),
  componentEntry({
    component: 'MatTextColumn',
    nameZh: '文本列',
    icon: 'table-column',
    description: '简化的文本列定义（mat-text-column）',
    docUrl: 'https://material.angular.dev/components/table/overview',
    groupName: '数据展示',
    keywords: 'text-column,文本列',
    tags: 'table,数据',
    properties: [
      strProp('name', '列名', '列标识，对应 displayedColumns'),
      strProp('headerText', '表头文案', '表头显示文本'),
      strProp('dataAccessor', '取值', '直接取字段只设 name；dataAccessor 只接受函数 (data, name) => 显示文本', {
        type: 'function',
        widget: 'CodeConfigurator',
      }),
    ],
  }),
  componentEntry({
    component: 'MatHeaderRow',
    nameZh: '表头行',
    icon: 'table-header',
    description: '表头行组件（mat-header-row），放在 matHeaderRowDef 的 NgTemplate 内',
    docUrl: 'https://material.angular.dev/components/table/overview',
    groupName: '数据展示',
    keywords: 'header-row,表头',
    tags: 'table,数据',
  }),
  componentEntry({
    component: 'MatRow',
    nameZh: '数据行',
    icon: 'table-row',
    description: '数据行组件（mat-row），放在 matRowDef 的 NgTemplate 内',
    docUrl: 'https://material.angular.dev/components/table/overview',
    groupName: '数据展示',
    keywords: 'data-row,数据行',
    tags: 'table,数据',
  }),
  componentEntry({
    component: 'MatFooterRow',
    nameZh: '表尾行',
    icon: 'table-footer',
    description: '表尾行组件（mat-footer-row），放在 matFooterRowDef 的 NgTemplate 内',
    docUrl: 'https://material.angular.dev/components/table/overview',
    groupName: '数据展示',
    keywords: 'footer-row,表尾',
    tags: 'table,数据',
  }),
  componentEntry({
    component: 'MatHeaderCell',
    nameZh: '表头单元格',
    icon: 'table-cell',
    description: '表头单元格宿主（th + matHeaderCell），放在 matHeaderCellDef 的 NgTemplate 内',
    docUrl: 'https://material.angular.dev/components/table/overview',
    groupName: '数据展示',
    keywords: 'header-cell,表头',
    tags: 'table,数据',
    isContainer: true,
    properties: [],
    slots: defaultSlot('单元格内容', '表头文案'),
  }),
  componentEntry({
    component: 'MatCell',
    nameZh: '数据单元格',
    icon: 'table-cell',
    description: '数据单元格宿主（td + matCell），放在 matCellDef 的 NgTemplate 内',
    docUrl: 'https://material.angular.dev/components/table/overview',
    groupName: '数据展示',
    keywords: 'cell,单元格',
    tags: 'table,数据',
    isContainer: true,
    properties: [],
    slots: defaultSlot('单元格内容', '单元格文案'),
  }),
  componentEntry({
    component: 'MatFooterCell',
    nameZh: '表尾单元格',
    icon: 'table-cell',
    description: '表尾单元格宿主（td + matFooterCell），放在 matFooterCellDef 的 NgTemplate 内',
    docUrl: 'https://material.angular.dev/components/table/overview',
    groupName: '数据展示',
    keywords: 'footer-cell,表尾',
    tags: 'table,数据',
    isContainer: true,
    properties: [],
    slots: defaultSlot('单元格内容', '表尾文案'),
  }),
  componentEntry({
    component: 'MatSortHeader',
    nameZh: '排序表头',
    icon: 'sort',
    description: '可排序表头（mat-sort-header），父级需开启 matSort',
    docUrl: 'https://material.angular.dev/components/sort/overview',
    groupName: '数据展示',
    keywords: 'sort-header,排序',
    tags: 'sort,table,数据',
    isContainer: true,
    properties: [
      strProp('id', '排序 id', '排序列标识'),
      boolProp('disabled', '禁用', '是否禁用排序'),
    ],
    slots: defaultSlot('表头内容', '表头文案'),
  }),
  componentEntry({
    component: 'MatTree',
    nameZh: '树',
    icon: 'tree',
    description: '树形结构宿主。叶子模板是 NgTemplate + matTreeNodeDef；可展开模板再绑 matTreeNodeDefWhen。数据源需 childrenAccessor 或 levelAccessor',
    docUrl: 'https://material.angular.dev/components/tree/overview',
    groupName: '数据展示',
    keywords: 'tree,树',
    tags: 'tree,数据',
    isContainer: true,
    properties: [
      arrayProp('dataSource', '数据源', '节点数组。嵌套数据配 childrenAccessor；扁平数据改用 levelAccessor'),
      strProp(
        'childrenAccessor',
        '子节点取值',
        '函数 (node) => node.children || []。与 levelAccessor 二选一。可展开节点用另一套模板，matTreeNodeDefWhen 指向 hasChild',
        { type: 'function', widget: 'CodeConfigurator' },
      ),
      strProp(
        'levelAccessor',
        '层级取值',
        '扁平数据用的函数 (node) => node.level。与 childrenAccessor 二选一',
        { type: 'function', widget: 'CodeConfigurator' },
      ),
    ],
    slots: defaultSlot('节点模板', '两套 NgTemplate。没写 when 的是叶子，只放文案。matTreeNodeDefWhen 为 hasChild 的那套放展开按钮'),
  }),
  componentEntry({
    component: 'MatTreeNode',
    nameZh: '树节点',
    icon: 'tree-node',
    description: '树节点宿主。可展开模板写 isExpandable。展开按钮用 MatIconButton，上面挂 matTreeNodeToggle',
    docUrl: 'https://material.angular.dev/components/tree/overview',
    groupName: '数据展示',
    keywords: 'tree-node,树节点',
    tags: 'tree,数据',
    isContainer: true,
    properties: [
      boolProp(
        'isExpandable',
        '可展开',
        '可展开模板写 true。叶子模板不写。有 childrenAccessor 时默认 false',
      ),
    ],
    slots: defaultSlot('节点内容', '叶子只放文案。可展开节点放 MatIconButton 和文案，图标按 tree.isExpanded 在 expand_more 和 chevron_right 之间切换'),
  }),

  // ============ 反馈组件 ============
  componentEntry({
    component: 'MatProgressSpinner',
    nameZh: '加载圈',
    icon: 'progress-spinner',
    description: '圆形加载指示器',
    docUrl: 'https://material.angular.dev/components/progress-spinner/overview',
    groupName: '反馈组件',
    keywords: 'spinner,加载',
    tags: 'progress-spinner,加载,反馈',
    properties: [
      selectProp('mode', '模式', '加载模式：determinate、indeterminate', ['determinate', 'indeterminate'], { defaultValue: 'indeterminate' }),
      numProp('value', '进度值', 'determinate 模式下的进度值（0-100）', { defaultValue: 0 }),
      numProp('diameter', '直径', '加载圈直径（像素）', { defaultValue: 100 }),
      numProp('strokeWidth', '线宽', '圆环线宽（像素）', { defaultValue: 5 }),
      selectProp('color', '颜色', '主题色：primary、accent、warn', colorOptions, { defaultValue: 'primary' }),
    ],
  }),
  componentEntry({
    component: 'MatProgressBar',
    nameZh: '进度条',
    icon: 'progress-bar',
    description: '水平进度条',
    docUrl: 'https://material.angular.dev/components/progress-bar/overview',
    groupName: '反馈组件',
    keywords: 'progress,进度条',
    tags: 'progress-bar,进度条,反馈',
    properties: [
      selectProp('mode', '模式', '进度模式：determinate、indeterminate、buffer、query', ['determinate', 'indeterminate', 'buffer', 'query'], { defaultValue: 'indeterminate' }),
      numProp('value', '进度值', '当前进度值（0-100）', { defaultValue: 0 }),
      numProp('bufferValue', '缓冲值', 'buffer 模式下的缓冲值'),
      selectProp('color', '颜色', '主题色：primary、accent、warn', colorOptions, { defaultValue: 'primary' }),
    ],
  }),
  componentEntry({
    component: 'MatMenu',
    nameZh: '菜单',
    icon: 'menu',
    description: '弹出菜单面板；触发按钮通过 matMenuTriggerFor 绑定本组件实例（可用 ref）',
    docUrl: 'https://material.angular.dev/components/menu/overview',
    groupName: '反馈组件',
    keywords: 'menu,菜单',
    tags: 'menu,反馈',
    isContainer: true,
    properties: [
      selectProp('xPosition', '水平位置', 'before 或 after', ['before', 'after']),
      selectProp('yPosition', '垂直位置', 'above 或 below', ['above', 'below']),
      boolProp('overlapTrigger', '重叠触发器', '是否与触发元素重叠'),
    ],
    slots: defaultSlot('菜单项', '放置 MatMenuItem'),
  }),
  componentEntry({
    component: 'MatMenuItem',
    nameZh: '菜单项',
    icon: 'menu-item',
    description: '菜单中的单个操作项',
    docUrl: 'https://material.angular.dev/components/menu/overview',
    groupName: '反馈组件',
    keywords: 'menu-item,菜单项',
    tags: 'menu,反馈',
    isContainer: true,
    properties: [
      boolProp('disabled', '禁用', '是否禁用'),
      boolProp('disableRipple', '禁用涟漪', '是否禁用涟漪'),
    ],
    events: {
      click: event('点击事件', '菜单项点击时触发', [param('event', 'Event', '原生点击事件')]),
    },
    slots: defaultSlot('菜单项内容', '文案与图标'),
  }),
];

const snippets = [
  {
    group: 'basic',
    label: { zh_CN: '基础组件' },
    children: [
      {
        name: { zh_CN: '按钮' },
        icon: 'button',
        screenshot: '',
        snippetName: 'MatButton',
        schema: {
          componentName: 'MatButton',
          props: { matButton: 'filled', color: 'primary' },
          children: '按钮',
        },
      },
      {
        name: { zh_CN: '图标按钮' },
        icon: 'button',
        screenshot: '',
        snippetName: 'MatIconButton',
        schema: {
          componentName: 'MatIconButton',
          children: [
            {
              componentName: 'MatIcon',
              props: { matBadge: '4', matBadgeColor: 'warn' },
              directives: [{ directiveName: 'matBadge' }],
              children: 'notifications',
            },
          ],
        },
      },
      {
        name: { zh_CN: '图标' },
        icon: 'icon',
        screenshot: '',
        snippetName: 'MatIcon',
        schema: {
          componentName: 'MatIcon',
          props: { fontIcon: 'home' },
        },
      },
      {
        name: { zh_CN: '分割线' },
        icon: 'divider',
        screenshot: '',
        snippetName: 'MatDivider',
        schema: {
          componentName: 'MatDivider',
          props: {},
        },
      },
    ],
  },
  {
    group: 'form',
    label: { zh_CN: '表单组件' },
    children: [
      {
        name: { zh_CN: '输入框' },
        icon: 'input',
        screenshot: '',
        snippetName: 'MatFormFieldInput',
        schema: {
          componentName: 'MatFormField',
          props: { appearance: 'outline' },
          children: [
            { componentName: 'MatLabel', props: {}, children: '姓名' },
            {
              componentName: 'input',
              props: {
                matInput: true,
                placeholder: '请输入姓名',
                ngModel: { type: 'JSExpression', model: true, value: 'this.state.name' },
              },
              directives: [{ directiveName: 'ngModel' }, { directiveName: 'matInput' }],
            },
          ],
        },
      },
      {
        name: { zh_CN: '下拉选择器' },
        icon: 'select',
        screenshot: '',
        snippetName: 'MatSelect',
        schema: {
          componentName: 'MatFormField',
          props: { appearance: 'outline' },
          children: [
            {
              componentName: 'MatSelect',
              props: {
                placeholder: '请选择',
                ngModel: { type: 'JSExpression', model: true, value: 'this.state.department' },
              },
              directives: [{ directiveName: 'ngModel' }],
              children: [
                { componentName: 'MatOption', props: { value: '1' }, children: '选项1' },
                { componentName: 'MatOption', props: { value: '2' }, children: '选项2' },
              ],
            },
          ],
        },
      },
      {
        name: { zh_CN: '复选框' },
        icon: 'checkbox',
        screenshot: '',
        snippetName: 'MatCheckbox',
        schema: {
          componentName: 'MatCheckbox',
          props: {
            ngModel: { type: 'JSExpression', model: true, value: 'this.state.checked' },
            color: 'primary',
          },
          directives: [{ directiveName: 'ngModel' }],
          children: '同意协议',
        },
      },
      {
        name: { zh_CN: '开关' },
        icon: 'switch',
        screenshot: '',
        snippetName: 'MatSlideToggle',
        schema: {
          componentName: 'MatSlideToggle',
          props: {
            ngModel: { type: 'JSExpression', model: true, value: 'this.state.enabled' },
          },
          directives: [{ directiveName: 'ngModel' }],
          children: '启用',
        },
      },
      {
        name: { zh_CN: '滑块' },
        icon: 'slider',
        screenshot: '',
        snippetName: 'MatSlider',
        schema: {
          componentName: 'div',
          children: [
            {
              componentName: 'div',
              props: {
                style: 'display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;',
              },
              children: [
                { componentName: 'label', children: 'Value' },
                {
                  componentName: 'Text',
                  props: {
                    text: {
                      type: 'JSExpression',
                      value: 'this.state.sliderValue',
                    },
                  },
                },
              ],
            },
            {
              componentName: 'MatSlider',
              props: {
                min: 0,
                max: 100,
                step: 1,
                discrete: true,
                showTickMarks: true,
              },
              children: [
                {
                  componentName: 'input',
                  props: {
                    matSliderThumb: true,
                    ngModel: { type: 'JSExpression', model: true, value: 'this.state.sliderValue' },
                  },
                },
              ],
            },
          ],
        },
      },
      {
        name: { zh_CN: '单选框组' },
        icon: 'radio-group',
        screenshot: '',
        snippetName: 'MatRadioGroup',
        schema: {
          componentName: 'MatRadioGroup',
          props: {
            ngModel: { type: 'JSExpression', model: true, value: 'this.state.sex' },
          },
          directives: [{ directiveName: 'ngModel' }],
          children: [
            { componentName: 'MatRadioButton', props: { value: '男' }, children: '男' },
            { componentName: 'MatRadioButton', props: { value: '女' }, children: '女' },
          ],
        },
      },
      {
        name: { zh_CN: '按钮开关组' },
        icon: 'button-toggle-group',
        screenshot: '',
        snippetName: 'MatButtonToggleGroup',
        schema: {
          componentName: 'MatButtonToggleGroup',
          props: {
            ngModel: { type: 'JSExpression', model: true, value: 'this.state.view' },
          },
          directives: [{ directiveName: 'ngModel' }],
          children: [
            { componentName: 'MatButtonToggle', props: { value: 'list' }, children: '列表' },
            { componentName: 'MatButtonToggle', props: { value: 'grid' }, children: '网格' },
          ],
        },
      },
      {
        name: { zh_CN: '日期选择' },
        icon: 'datepicker',
        screenshot: '',
        snippetName: 'MatDatepicker',
        schema: {
          componentName: 'MatFormField',
          props: { appearance: 'outline' },
          children: [
            { componentName: 'MatLabel', props: {}, children: '日期' },
            {
              componentName: 'input',
              props: {
                matInput: true,
                matDatepicker: { type: 'JSExpression', value: 'this.refs.picker' },
                ngModel: { type: 'JSExpression', model: true, value: 'this.state.date' },
              },
              directives: [{ directiveName: 'ngModel' }, { directiveName: 'matInput' }],
            },
            {
              componentName: 'MatDatepickerToggle',
              props: {
                matIconSuffix: true,
                for: { type: 'JSExpression', value: 'this.refs.picker' },
              },
            },
            {
              componentName: 'MatDatepicker',
              props: {
                ref: { type: 'JSExpression', value: 'this.refs.picker' },
              },
            },
          ],
        },
      },
      {
        name: { zh_CN: '日期范围' },
        icon: 'daterange',
        screenshot: '',
        snippetName: 'MatDateRangePicker',
        schema: {
          componentName: 'MatFormField',
          props: { appearance: 'outline' },
          children: [
            { componentName: 'MatLabel', props: {}, children: '日期范围' },
            {
              componentName: 'MatDateRangeInput',
              props: {
                rangePicker: { type: 'JSExpression', value: 'this.refs.rangePicker' },
              },
              children: [
                {
                  componentName: 'input',
                  props: {
                    matStartDate: true,
                    placeholder: '开始日期',
                    ngModel: { type: 'JSExpression', model: true, value: 'this.state.rangeStart' },
                  },
                  directives: [{ directiveName: 'ngModel' }, { directiveName: 'matStartDate' }],
                },
                {
                  componentName: 'input',
                  props: {
                    matEndDate: true,
                    placeholder: '结束日期',
                    ngModel: { type: 'JSExpression', model: true, value: 'this.state.rangeEnd' },
                  },
                  directives: [{ directiveName: 'ngModel' }, { directiveName: 'matEndDate' }],
                },
              ],
            },
            {
              componentName: 'MatDatepickerToggle',
              props: {
                matIconSuffix: true,
                for: { type: 'JSExpression', value: 'this.refs.rangePicker' },
              },
            },
            {
              componentName: 'MatDateRangePicker',
              props: {
                ref: { type: 'JSExpression', value: 'this.refs.rangePicker' },
              },
            },
          ],
        },
      },
      {
        name: { zh_CN: '时间选择' },
        icon: 'timepicker',
        screenshot: '',
        snippetName: 'MatTimepicker',
        schema: {
          componentName: 'MatFormField',
          props: { appearance: 'outline' },
          children: [
            { componentName: 'MatLabel', props: {}, children: '时间' },
            {
              componentName: 'input',
              props: {
                matInput: true,
                matTimepicker: { type: 'JSExpression', value: 'this.refs.clock' },
                ngModel: { type: 'JSExpression', model: true, value: 'this.state.time' },
              },
              directives: [{ directiveName: 'ngModel' }, { directiveName: 'matInput' }],
            },
            {
              componentName: 'MatTimepickerToggle',
              props: {
                matIconSuffix: true,
                for: { type: 'JSExpression', value: 'this.refs.clock' },
              },
            },
            {
              componentName: 'MatTimepicker',
              props: {
                ref: { type: 'JSExpression', value: 'this.refs.clock' },
              },
            },
          ],
        },
      },
    ],
  },
  {
    group: 'layout',
    label: { zh_CN: '布局组件' },
    children: [
      {
        name: { zh_CN: '卡片' },
        icon: 'card',
        screenshot: '',
        snippetName: 'MatCard',
        schema: {
          componentName: 'MatCard',
          props: { appearance: 'outlined' },
          children: [
            {
              componentName: 'MatCardHeader',
              props: {},
              children: [
                { componentName: 'MatCardTitle', props: {}, children: '卡片标题' },
                { componentName: 'MatCardSubtitle', props: {}, children: '卡片副标题' },
              ],
            },
            {
              componentName: 'MatCardContent',
              props: {},
              children: [{ componentName: 'Text', props: { text: '卡片内容' } }],
            },
          ],
        },
      },
      {
        name: { zh_CN: '列表' },
        icon: 'list',
        screenshot: '',
        snippetName: 'MatList',
        schema: {
          componentName: 'MatList',
          props: {},
          children: [
            { componentName: 'MatListItem', props: {}, children: '列表项1' },
            { componentName: 'MatListItem', props: {}, children: '列表项2' },
          ],
        },
      },
      {
        name: { zh_CN: '手风琴面板' },
        icon: 'expansion-panel',
        screenshot: '',
        snippetName: 'MatExpansionPanel',
        schema: {
          componentName: 'MatExpansionPanel',
          props: { expanded: false },
          children: [
            {
              componentName: 'MatExpansionPanelHeader',
              props: {},
              children: [
                { componentName: 'MatExpansionPanelTitle', props: {}, children: '面板标题' },
              ],
            },
            { componentName: 'Text', props: { text: '面板内容' } },
          ],
        },
      },
    ],
  },
  {
    group: 'navigation',
    label: { zh_CN: '导航组件' },
    children: [
      {
        name: { zh_CN: '标签页' },
        icon: 'tabs',
        screenshot: '',
        snippetName: 'MatTabs',
        schema: {
          componentName: 'MatTabs',
          props: { selectedIndex: 0 },
          children: [
            {
              componentName: 'MatTab',
              props: { label: '标签页1' },
              children: [{ componentName: 'Text', props: { text: '第一个标签页内容' } }],
            },
            {
              componentName: 'MatTab',
              props: { label: '标签页2' },
              children: [{ componentName: 'Text', props: { text: '第二个标签页内容' } }],
            },
          ],
        },
      },
    ],
  },
  {
    group: 'data-display',
    label: { zh_CN: '数据展示' },
    children: [
      {
        name: { zh_CN: '碎片组' },
        icon: 'chip',
        screenshot: '',
        snippetName: 'MatChipSet',
        schema: {
          componentName: 'MatChipSet',
          children: [
            { componentName: 'MatChip', children: 'Angular' },
            { componentName: 'MatChip', children: 'Material' },
            {
              componentName: 'MatChip',
              props: { removable: true },
              children: [
                { componentName: 'Text', props: { text: 'GenUI' } },
                {
                  componentName: 'MatIcon',
                  props: { matChipRemove: true },
                  directives: [{ directiveName: 'matChipRemove' }],
                  children: 'cancel',
                },
              ],
            },
          ],
        },
      },
      {
        name: { zh_CN: '碎片列表框' },
        icon: 'chip',
        screenshot: '',
        snippetName: 'MatChipListbox',
        schema: {
          componentName: 'MatChipListbox',
          props: { multiple: true },
          children: [
            { componentName: 'MatChipOption', props: { value: '前端', selected: true }, children: '前端' },
            { componentName: 'MatChipOption', props: { value: '物料' }, children: '物料' },
            { componentName: 'MatChipOption', props: { value: '渲染器' }, children: '渲染器' },
          ],
        },
      },
      {
        name: { zh_CN: '分页器' },
        icon: 'pagination',
        screenshot: '',
        snippetName: 'MatPaginator',
        schema: {
          componentName: 'MatPaginator',
          props: {
            length: 100,
            pageSize: 10,
            pageSizeOptions: [10, 20, 50],
          },
        },
      },
      {
        name: { zh_CN: '加载圈' },
        icon: 'progress-spinner',
        screenshot: '',
        snippetName: 'MatProgressSpinner',
        schema: {
          componentName: 'MatProgressSpinner',
          props: { mode: 'indeterminate', diameter: 48 },
        },
      },
      {
        name: { zh_CN: '进度条' },
        icon: 'progress-bar',
        screenshot: '',
        snippetName: 'MatProgressBar',
        schema: {
          componentName: 'MatProgressBar',
          props: { mode: 'determinate', value: 60 },
        },
      },
    ],
  },
];

const BASE_COMPONENTS = new Set([
  'MatButton', 'MatIconButton', 'MatFabButton', 'MatMiniFabButton', 'MatIcon', 'MatDivider',
  'MatFormField', 'MatLabel', 'MatHint', 'MatError', 'MatCheckbox', 'MatSlideToggle', 'MatSlider',
  'MatSelect', 'MatOption', 'MatRadioGroup', 'MatRadioButton',
  'MatButtonToggleGroup', 'MatButtonToggle',
  'MatCard', 'MatCardHeader', 'MatCardTitle', 'MatCardSubtitle', 'MatCardContent', 'MatCardActions',
  'MatCardFooter', 'MatCardTitleGroup',
  'MatTable', 'MatTextColumn', 'MatHeaderRow', 'MatRow', 'MatFooterRow', 'MatHeaderCell', 'MatCell',
  'MatFooterCell',
]);
const PLUS_LAYOUT_COMPONENTS = new Set([
  'MatToolbar',
  'MatSidenavContainer', 'MatSidenav', 'MatSidenavContent',
  'MatGridList', 'MatGridTile',
  'MatList', 'MatListItem', 'MatNavList', 'MatActionList', 'MatSelectionList', 'MatListOption',
  'MatAccordion',
  'MatExpansionPanel', 'MatExpansionPanelHeader', 'MatExpansionPanelTitle',
  'MatExpansionPanelDescription', 'MatExpansionPanelActionRow',
  'MatTabs', 'MatTab', 'MatTabNav', 'MatTabLink', 'MatTabNavPanel',
  'MatAutocomplete',
  'MatDatepicker', 'MatDateRangeInput', 'MatDateRangePicker', 'MatDatepickerToggle',
  'MatTimepicker', 'MatTimepickerToggle',
  'MatStepper', 'MatStep',
]);
const MAX_FEEDBACK_COMPONENTS = new Set([
  'MatProgressSpinner', 'MatProgressBar', 'MatMenu', 'MatMenuItem',
]);
const PRO_DATA_COMPONENTS = new Set([
  'MatChipSet', 'MatChip', 'MatChipListbox', 'MatChipOption',
  'MatChipGrid', 'MatChipRow',
  'MatPaginator',
  'MatSortHeader',
  'MatTree', 'MatTreeNode',
]);

const packages = [
  {
    name: '@angular/material',
    package: '@angular/material',
    version: VERSION,
    destructuring: false,
    script: '',
    css: '',
  },
];

const makeBundle = (componentList, snippetGroups) => ({
  data: {
    framework: 'Angular',
    materials: {
      components: componentList,
      packages,
      snippets: snippetGroups,
      blocks: [],
    },
  },
});

const pickComponents = (names) => components.filter((c) => names.has(c.component));
const pickSnippetGroups = (groupNames) =>
  snippets
    .filter((g) => groupNames.includes(g.group))
    .map((g) => ({
      ...g,
      children: g.children.filter((child) => {
        const name = child.snippetName;
        if (groupNames.includes('basic') || groupNames.includes('form')) {
          // MatFormFieldInput 是 snippet id，schema 用的是 MatFormField / MatLabel / input。
          return BASE_COMPONENTS.has(name) || name === 'MatFormFieldInput';
        }
        if (groupNames.includes('layout') || groupNames.includes('navigation')) {
          return PLUS_LAYOUT_COMPONENTS.has(name);
        }
        if (groupNames.includes('feedback')) {
          return MAX_FEEDBACK_COMPONENTS.has(name);
        }
        if (groupNames.includes('data-display')) {
          return PRO_DATA_COMPONENTS.has(name) || BASE_COMPONENTS.has(name);
        }
        return true;
      }),
    }))
    .filter((g) => g.children.length);

const OUT_DIR = path.resolve(__dirname, '../projects/mat-materials/src/meta/materials');

const cardSnippets = {
  group: 'layout',
  label: { zh_CN: '布局组件' },
  children: snippets.find((g) => g.group === 'layout')?.children.filter((c) => c.snippetName === 'MatCard') ?? [],
};

const dateTimeSnippets = {
  group: 'form',
  label: { zh_CN: '表单组件' },
  children: snippets.find((g) => g.group === 'form')?.children.filter((c) =>
    c.snippetName === 'MatDatepicker' || c.snippetName === 'MatDateRangePicker' || c.snippetName === 'MatTimepicker',
  ) ?? [],
};

const tableSnippets = {
  group: 'data-display',
  label: { zh_CN: '数据展示' },
  children: snippets.find((g) => g.group === 'data-display')?.children.filter((c) =>
    BASE_COMPONENTS.has(c.snippetName),
  ) ?? [],
};

const outputs = [
  {
    file: 'bundle.json',
    bundle: makeBundle(
      pickComponents(BASE_COMPONENTS),
      [
        ...pickSnippetGroups(['basic', 'form']),
        ...(cardSnippets.children.length ? [cardSnippets] : []),
        ...(tableSnippets.children.length ? [tableSnippets] : []),
      ],
    ),
  },
  {
    file: 'plus-layout.json',
    bundle: makeBundle(
      pickComponents(PLUS_LAYOUT_COMPONENTS),
      [
        ...pickSnippetGroups(['layout', 'navigation']),
        ...(dateTimeSnippets.children.length ? [dateTimeSnippets] : []),
      ],
    ),
  },
  {
    file: 'max-feedback.json',
    bundle: makeBundle(pickComponents(MAX_FEEDBACK_COMPONENTS), [
      {
        group: 'feedback',
        label: { zh_CN: '反馈组件' },
        children: snippets.find((g) => g.group === 'data-display')?.children.filter((c) =>
          MAX_FEEDBACK_COMPONENTS.has(c.snippetName),
        ) ?? [],
      },
    ].filter((g) => g.children.length)),
  },
  {
    file: 'pro-data.json',
    bundle: makeBundle(pickComponents(PRO_DATA_COMPONENTS), [
      {
        group: 'data-display',
        label: { zh_CN: '数据展示' },
        children: snippets.find((g) => g.group === 'data-display')?.children.filter((c) =>
          PRO_DATA_COMPONENTS.has(c.snippetName),
        ) ?? [],
      },
    ].filter((g) => g.children.length)),
  },
];

for (const { file, bundle: data } of outputs) {
  const out = path.join(OUT_DIR, file);
  writeFileSync(out, JSON.stringify(data, null, 2) + '\n');
  const n = data.data.materials.components.length;
  const s = data.data.materials.snippets.reduce((acc, g) => acc + g.children.length, 0);
  console.log(`${file}: ${n} components, ${s} snippets -> ${out}`);
}

