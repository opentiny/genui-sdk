# Angular OpenTiny NG

`@opentiny/genui-sdk-materials-angular-opentiny-ng` 基于 [OpenTiny NG](https://opentiny.design/tiny-ng/) 的物料包，提供运行时组件映射与 Prompt 元数据。

类型定义见 [Core - IMaterials](../core/api#imaterials) / [IMaterialsMeta](../core/api#imaterialsmeta)。

## 导出

| 入口 | 导出 |
|------|------|
| `.` | `materials`、`materialsMeta` |
| `./materials` | `materials` |
| `./meta` | `materialsMeta` |

## materials

- **类型**: `IMaterials`
- **说明**: OpenTiny NG 组件映射，注入 ConfigProvider。已内置 `runtimeFactory`，`locales` 声明 `zh_CN` / `en_US` / `es_US` / `fr_FR` / `pt_BR`，由 ConfigProvider 的 `locale` 输入驱动，按规范 id 匹配后调用 `TiLocale.setLocale`；`themes` 声明 `light` / `purple`（TinyNG 品牌色主题），由 `theme` 输入驱动：`light` 即默认主题，`purple` 把 `@opentiny/ng-themes` 的主题 CSS 变量改写到 `genui-renderer-ng-element` 作用域后注入覆盖生效。该运行时的 `apply()` 返回 `theme` / `locale`，不返回 `root`。locale 是 TinyNG 的全局设置，已挂载的组件不会自动响应，切换语言时需重建渲染内容（playground 的 Angular CE 通过重挂载处理）；主题是 CSS 变量覆盖，切换即时生效、无需重建。未传 `locale` 时不会调用 `TiLocale.setLocale`，应用当前语言保持不变。

```typescript
import { materials } from '@opentiny/genui-sdk-materials-angular-opentiny-ng/materials';
```

```html
<genui-config-provider [materials]="materials" locale="zh_CN" theme="purple">
  <genui-renderer ... />
</genui-config-provider>
```

## materialsMeta

- **类型**: `IMaterialsMeta`
- **说明**: 供服务端 [`genPrompt`](../core/api#genprompt) 使用。`wrapperComponent` 默认为 `TiCard`。

```typescript
import { genPrompt } from '@opentiny/genui-sdk-core';
import { materialsMeta } from '@opentiny/genui-sdk-materials-angular-opentiny-ng/meta';

const systemPrompt = genPrompt('Angular', materialsMeta);
```
