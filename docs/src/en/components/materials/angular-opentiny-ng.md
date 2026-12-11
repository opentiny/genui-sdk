# Angular OpenTiny NG

`@opentiny/genui-sdk-materials-angular-opentiny-ng` is a materials package based on [OpenTiny NG](https://opentiny.design/tiny-ng/), providing a runtime component map and prompt metadata.

See [Core - IMaterials](../core/api#imaterials) / [IMaterialsMeta](../core/api#imaterialsmeta) for types.

## Exports

| Entry | Exports |
|-------|---------|
| `.` | `materials`, `materialsMeta` |
| `./materials` | `materials` |
| `./meta` | `materialsMeta` |

## materials

- **Type**: `IMaterials`
- **Description**: OpenTiny NG component map for ConfigProvider. Its `runtimeFactory` declares `zh_CN` / `en_US` / `es_US` / `fr_FR` / `pt_BR` on `locales`. Driven by the ConfigProvider `locale` input, it matches the canonical id and calls `TiLocale.setLocale`. It also declares `light` / `dark` on `themes`, driven by the `theme` input: `light` is the default theme, and `dark` is a dark variable override pack maintained by the materials package itself (TinyNG ships no dark theme upstream), rewritten to the `genui-renderer-ng-element` scope and injected as an override. This runtime's `apply()` returns `theme` / `locale` and no `root`. Locale is a TinyNG global setting, so already-mounted components do not react automatically; recreate the rendered content when switching locales (the playground's Angular CE remounts). Themes are CSS variable overrides, so switching applies immediately without a rebuild. When `locale` is omitted, `TiLocale.setLocale` is not called and the application's current locale is left unchanged.

```typescript
import { materials } from '@opentiny/genui-sdk-materials-angular-opentiny-ng/materials';
```

```html
<genui-config-provider [materials]="materials" locale="zh_CN" theme="dark">
  <genui-renderer ... />
</genui-config-provider>
```

## materialsMeta

- **Type**: `IMaterialsMeta`
- **Description**: For server-side [`genPrompt`](../core/api#genprompt). `wrapperComponent` defaults to `TiCard`.

```typescript
import { genPrompt } from '@opentiny/genui-sdk-core';
import { materialsMeta } from '@opentiny/genui-sdk-materials-angular-opentiny-ng/meta';

const systemPrompt = genPrompt('Angular', materialsMeta);
```
