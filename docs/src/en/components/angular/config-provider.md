# GenuiConfigProvider

`GenuiConfigProvider` supplies materials and custom notification handlers to the Angular renderer via Angular dependency injection.

## Inputs

### id

- **Type**: `string`
- **Required**: No
- **Default**: `'tiny-genui-config-provider'`
- **Description**: The id of the host element, used to identify the provider instance.

### theme

- **Type**: `string`
- **Required**: No
- **Default**: `undefined` (runtime is not invoked)
- **Description**: Theme identifier. When provided, it is passed to the materials `runtimeFactory` together with `locale`, and its `apply()` performs the switch. Angular OpenTiny NG materials support `light` / `purple` (TinyNG brand themes): `light` is the default theme, while `purple` takes effect by injecting scoped theme CSS variables. Switching themes applies immediately and does not rebuild the rendered subtree.

### locale

- **Type**: `string`
- **Required**: No
- **Default**: `undefined` (runtime is not invoked)
- **Description**: Locale identifier in `language_REGION` form, such as `zh_CN` or `en_US`. When provided, `runtimeFactory.apply()` switches the materials locale; Angular OpenTiny NG calls `TiLocale.setLocale`. If neither `theme` nor `locale` is provided, the runtime is not invoked, so nested ConfigProviders do not override outer settings.

> TinyNG locale is global. Already-mounted components do not react automatically; recreate the rendered content when switching locales (the playground's Angular CE remounts). When `locale` is omitted the runtime does not call `TiLocale.setLocale`, so the application's current locale is left unchanged.

```ts
@Component({
  imports: [GenuiConfigProvider, GenuiRenderer],
  template: `
    <genui-config-provider [materials]="materials" locale="en_US" theme="light">
      <genui-renderer [content]="schema"></genui-renderer>
    </genui-config-provider>
  `,
})
export class GenuiExample {
  materials = materials;
  schema = '';
}
```

### materials

- **Type**: `IMaterials`
- **Required**: No (required when using `GenuiRenderer`)
- **Description**: Component materials used by the renderer. Typically passed from a materials package such as `@opentiny/genui-sdk-materials-angular-opentiny-ng`.

```ts
import { Component } from '@angular/core';
import { GenuiConfigProvider, GenuiRenderer } from '@opentiny/genui-sdk-angular';
import { materials } from '@opentiny/genui-sdk-materials-angular-opentiny-ng/materials';

@Component({
  imports: [GenuiConfigProvider, GenuiRenderer],
  template: `
    <genui-config-provider [materials]="materials">
      <genui-renderer [content]="schema"></genui-renderer>
    </genui-config-provider>
  `,
})
export class GenuiExample {
  materials = materials;
  schema = '';
}
```

### notify

- **Type**: `NotifyHandler`
- **Required**: No
- **Default**: `undefined`
- **Description**: Custom notification callback. Invoked when a schema `JSFunction` fails to parse or throws at runtime. If omitted, a built-in DOM toast is used.

```ts
export type NotifyHandler = (options: {
  type?: 'success' | 'warning' | 'error' | 'info';
  title?: string;
  message?: string;
  duration?: number;
}) => void;
```

```ts
import { Component } from '@angular/core';
import {
  GenuiConfigProvider,
  GenuiRenderer,
  type NotifyHandler,
} from '@opentiny/genui-sdk-angular';
import { materials } from '@opentiny/genui-sdk-materials-angular-opentiny-ng/materials';

@Component({
  imports: [GenuiConfigProvider, GenuiRenderer],
  template: `
    <genui-config-provider [materials]="materials" [notify]="notify">
      <genui-renderer [content]="schema"></genui-renderer>
    </genui-config-provider>
  `,
})
export class GenuiExample {
  materials = materials;
  schema = '';

  notify: NotifyHandler = (options) => {
    // Wire your app toast / modal here
    console.log(options.type, options.title, options.message);
  };
}
```

## Runtime root

`runtimeFactory.apply()` can return a `root` in addition to the resolved theme and locale, consistent with the other stacks (for example the Element Plus materials return a root wrapping `ElConfigProvider`). In Angular:

- **It must be an Angular component class** (with `ɵcmp` metadata);
- Its template must contain a default `<ng-content>` for the next root or the ConfigProvider content;
- The root must be standalone, or already available in the current injector scope, otherwise its dependencies cannot be resolved;
- Roots from multiple runtime factories are nested in `materials` merge order, with the first root outermost;
- An unchanged root reference is not recreated; a changed root destroys the old tree and nests again;
- Consistent with Vue / React, the ConfigProvider passes no data to roots: any runtime state a root needs lives in the materials factory closure (for example a `signal`), written on each `apply`;
- Non-Angular roots are ignored with a console warning.

Root data is fully owned by the materials side. The Angular equivalent of a Vue `ref` or a React closure variable is a **factory closure + `signal`**: the factory creates the signal and the root component in its closure when invoked, `apply` writes the signal, and the root's `hostBindings` (or template) read it directly — signal changes trigger change detection automatically without destroying or recreating the root.

**Materials whose component library ships a ConfigProvider** (for example DevUI) can bind the signal to it inside the root template. **Materials without a component-scoped provider** (for example TinyNG, where theming is global CSS variables and the locale is the global `TiLocale`) can return their own runtime root, like the Angular OpenTiny NG materials do: its template is a single `<ng-content>`, its host element is `genui-runtime-root`, closure signals map onto `data-genui-theme` / `data-genui-locale` host attributes, and theme CSS variables are scoped to that host.

Note: when an Angular materials package is built without the Angular compiler (for example with plain vite), a `@Component` decorator in source fails at runtime with a JIT compilation error; the component must be defined in the AOT compiled output instruction form instead (see `src/materials/runtime-root.ts` in `@opentiny/genui-sdk-materials-angular-opentiny-ng`).

## Nesting

`GenuiConfigProvider` can be nested. When the inner provider does not pass `materials` / `notify`, it inherits the parent configuration; passing them overrides it. `theme` / `locale` only invoke the runtime when explicitly provided, so an inner provider can override the locale or theme on its own.

Note that the runtime always receives the inner provider's own config and never **inherits the parent's values**. When the inner provider passes only `theme`, the runtime receives `locale: undefined`; the Angular OpenTiny NG materials skip `TiLocale.setLocale` in that case, so the application's global locale is not reset. Pass `locale` explicitly when the inner provider needs a specific language.

```ts
@Component({
  imports: [GenuiConfigProvider, GenuiRenderer],
  template: `
    <genui-config-provider [materials]="materials" [notify]="parentNotify">
      <!-- Inner provider omits notify, inherits parentNotify -->
      <genui-config-provider [materials]="materials">
        <genui-renderer [content]="schema"></genui-renderer>
      </genui-config-provider>
    </genui-config-provider>
  `,
})
export class GenuiExample {}
```
