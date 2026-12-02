import { MatTimepickerInput } from '@angular/material/timepicker';

/**
 * 原因：动态渲染会抛错。
 * 官方假设：host binding 执行时 `timepicker()` 已是面板实例，直接 `isOpen()`。
 * schema 时序：`layoutAutoApplyDirectives` 只能看见未解析的 schema。表达式对象和显式 null
 * 都会先挂上 MatTimepickerInput，host binding 立刻调用 `this.timepicker().isOpen()`。
 * 谓词改不了这件事。timepicker() 还不是面板实例时跳过 host binding；实例出现后再走官方逻辑。
 * 只挂本子类 ɵdir，不改 MatTimepickerInput.prototype。
 */
export class SchemaMatTimepickerInput extends MatTimepickerInput<unknown> {}

const HOST_CREATE = 1;

/** Call after `adoptStandaloneType` so the guard wraps the linked hostBindings. */
export function installSchemaMatTimepickerInputHostGuard(): void {
  const dir = (SchemaMatTimepickerInput as any).ɵdir;
  if (!dir || dir.__genuiTimepickerHostGuard) {
    return;
  }
  const ownHost = dir.hostBindings as ((rf: number, ctx: object) => void) | undefined;
  const parentHost = Object.getPrototypeOf(dir)?.hostBindings as
    | ((rf: number, ctx: object) => void)
    | undefined;
  const official = ownHost ?? parentHost;
  if (typeof official !== 'function') {
    return;
  }
  dir.hostBindings = function SchemaMatTimepickerInput_HostGuard(rf: number, ctx: object): void {
    if (!timepickerInstanceReady(ctx)) {
      return;
    }
    const host = ctx as { __genuiTimepickerHostCreated?: boolean };
    let flags = rf;
    if (!host.__genuiTimepickerHostCreated) {
      flags = rf | HOST_CREATE;
      host.__genuiTimepickerHostCreated = true;
    }
    official.call(this, flags, ctx);
  };
  dir.__genuiTimepickerHostGuard = true;
}

function timepickerInstanceReady(ctx: object): boolean {
  const host = ctx as { timepicker?: unknown };
  try {
    const value = typeof host.timepicker === 'function' ? host.timepicker() : host.timepicker;
    return !!value && typeof (value as { isOpen?: unknown }).isOpen === 'function';
  } catch {
    return false;
  }
}
