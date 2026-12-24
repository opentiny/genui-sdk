# Angular Material

`@opentiny/genui-sdk-materials-angular-angular-material` 基于 [Angular Material](https://material.angular.dev/) 的物料包，提供运行时组件映射与 Prompt 元数据。

类型定义见 [Core - IMaterials](../core/api#imaterials) / [IMaterialsMeta](../core/api#imaterialsmeta)。

## 导出

| 入口 | 导出 |
|------|------|
| `.` | `materials`、`plusMaterials`、`maxMaterials`、`proMaterials`、`runtimeFactory`、`MAT_THEME_IDS`、对应 `*MaterialsMeta` |
| `./materials` | `materials`、`plusMaterials`、`maxMaterials`、`proMaterials`、`runtimeFactory`、`MAT_THEME_IDS` |
| `./meta` | `materialsMeta`、`plusMaterialsMeta`、`maxMaterialsMeta`、`proMaterialsMeta` |

## Material Tiers

按累积层级拆分（`base ⊂ plus ⊂ max ⊂ pro`）：

| Tier | 运行时 / Meta | 内容 |
|------|----------------|------|
| **base** | `materials` / `materialsMeta` | 基础 + 表单 + `MatCard*` + `MatTable*`（含 Fab / Hint / Error） |
| **plus** | `plusMaterials` / `plusMaterialsMeta` | base + 布局/导航 + Datepicker / Autocomplete / Stepper |
| **max** | `maxMaterials` / `maxMaterialsMeta` | plus + Progress + Menu |
| **pro** | `proMaterials` / `proMaterialsMeta` | max + 碎片 / Paginator / Tree / Sort（全量） |

```typescript
import { proMaterials } from '@opentiny/genui-sdk-materials-angular-angular-material/materials';
import { proMaterialsMeta } from '@opentiny/genui-sdk-materials-angular-angular-material/meta';
```

```html
<genui-config-provider [materials]="proMaterials">
  <genui-renderer ... />
</genui-config-provider>
```

宿主应用还需提供 `provideAnimations` 和主题 CSS。使用 Datepicker 或 Timepicker 时，请注册 `provideNativeDateAdapter()` 或自定义 `DateAdapter`。

## 主题切换

物料包内置 `runtimeFactory`（实验特性），通过 `GenuiConfigProvider` 的 `theme` 在四套官方 M3 prebuilt 主题间切换：

| theme id | 深浅色 |
|----------|--------|
| `azure-blue`（默认） | 亮色 |
| `rose-red` | 亮色 |
| `cyan-orange` | 暗色 |
| `magenta-violet` | 暗色 |

```html
<genui-config-provider [materials]="proMaterials" theme="cyan-orange">
  <genui-renderer ... />
</genui-config-provider>
```

- 默认主题为 `azure-blue`；传入未声明的主题 id 时回退到默认主题。
- 与其他物料（如 TinyNG）共存时，主题按深浅色保持一致切换。

## 语言切换

将 `GenuiConfigProvider` 的 `locale` 绑定到当前语言。支持与 TinyNG 相同的五种语言，包括 `zh_CN`、`en_US`、`es_US`、`fr_FR` 和 `pt_BR`。

```html
<genui-config-provider [materials]="proMaterials" [locale]="locale" theme="cyan-orange">
  <genui-renderer [content]="schema" />
</genui-config-provider>
```

切换语言时，已挂载组件会更新日期和时间格式，以及日历、时间选择按钮、分页器和步骤条的内置文案。Schema 中自行设置的标题、标签和占位符保持原样。

未传 `locale` 时保留宿主当前语言。传入不支持的语言标识时回退到 `zh_CN`。共用同一组 `DateAdapter` 和 `Intl` 服务的组件会一起切换语言。

## 组件列表（pro）

- **基础组件**: `MatButton`、`MatIconButton`、`MatFabButton`、`MatMiniFabButton`、`MatIcon`、`MatDivider`
- **表单组件**: `MatFormField`、`MatLabel`、`MatHint`、`MatError`、`MatCheckbox`、`MatSlideToggle`、`MatSlider`、`MatSelect`、`MatOption`、`MatRadioGroup`、`MatRadioButton`、`MatButtonToggleGroup`、`MatButtonToggle`、`MatAutocomplete`、`MatDatepicker`、`MatDateRangeInput`、`MatDateRangePicker`、`MatDatepickerToggle`、`MatTimepicker`、`MatTimepickerToggle`
- **布局组件**: `MatCard*`、`MatToolbar`、`MatSidenav*`、`MatGridList`/`MatGridTile`、`MatList*` 变体、`MatAccordion`、`MatExpansionPanel*`
- **导航组件**: `MatTabs`、`MatTab`、`MatTabNav`、`MatTabLink`、`MatTabNavPanel`、`MatStepper`、`MatStep`
- **表格（base）**: `MatTable`、`MatTextColumn`、`MatHeaderRow`、`MatRow`、`MatFooterRow`、`MatHeaderCell`、`MatCell`、`MatFooterCell`
- **数据展示（pro）**: `MatChipSet`、`MatChip`、`MatChipListbox`、`MatChipOption`、`MatChipGrid`、`MatChipRow`、`MatPaginator`、`MatSortHeader`、`MatTree`、`MatTreeNode`
- **反馈组件**: `MatProgressSpinner`、`MatProgressBar`、`MatMenu`、`MatMenuItem`

### 指令

| directiveName | 说明 |
|---------------|------|
| `matInput` | 原生 `input`/`textarea` 作为 `MatFormField` 控件（`matInput: true` 自动挂载） |
| `matPrefix` / `matSuffix` | 表单前后缀 |
| `matSliderThumb` | `MatSlider` 内拇指 |
| `matTooltip` / `matBadge` | 提示 / 徽标 |
| `matAutocomplete` / `matDatepicker` / `matTimepicker` | 输入框绑定对应面板实例 |
| `matStartDate` / `matEndDate` | 日期范围输入框的开始、结束日期 |
| `matMenuTriggerFor` | 菜单触发（值为 `MatMenu` 实例） |
| `matChipRemove` / `matChipAvatar` / `matChipInputFor` | 碎片移除 / 头像 / 输入关联 |
| `matSort` | 表格排序宿主 |
| `matColumnDef` / `matHeaderCellDef` / `matCellDef` / `matFooterCellDef` | 列与单元格模板（NgTemplate / ng-container）；列可设 `sticky` / `stickyEnd` |
| `matHeaderRowDef` / `matRowDef` / `matFooterRowDef` / `matNoDataRow` | 表头 / 数据 / 表尾 / 空数据行；行可设 `matHeaderRowDefSticky` / `matFooterRowDefSticky` |
| `matHeaderCell` / `matCell` / `matFooterCell` | `th` / `td` 上的单元格宿主 |

## 已知限制

- `MatDialog` / `MatSnackBar` / `MatBottomSheet` 为服务打开，不纳入 schema 根组件。
- Menu / Autocomplete / Datepicker / ChipGrid 等需通过 `ref` + `JSExpression` 把组件实例传给触发指令。
- `MatTable` 用 `ng-container` + `matColumnDef` 与 `NgTemplate` + 行/单元格结构指令；简单列可用 `MatTextColumn`（见 `examples/grid.json`、demo `page.json`）。流式生成时 **先写 `matHeaderRowDef` / `matRowDef`，再写各列**，表格才能边出列边渲染。Schema 里的 `ng-container` 是元素宿主占位（渲染器不能创建 Angular 注释型 ng-container）；native `table[mat-table]` 客户端通常不把列宿主投影进 DOM，一般无布局影响。
- Sticky 需要外层可滚动容器（如 `max-height` + `overflow: auto`）。
- `MatTree` 完整节点模板仍依赖数据源与结构指令。
