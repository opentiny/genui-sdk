import { MatTimepickerInput } from '@angular/material/timepicker';

/**
 * 原因：动态渲染会抛错。
 * 官方假设：构造和 host binding 执行时 `timepicker()` 已是面板实例，直接 `isOpen()` / `registerInput()`。
 * schema 时序：谓词只能看见未解析 schema，表达式和显式 null 都会先挂上本指令。
 *
 * 在基类构造函数调用的 `_registerTimepicker()` 里包一层读取：还不是面板就返回空实现。
 * 空实现带上原来的 SIGNAL，输入绑定仍然写回官方 signal，面板到达后 effect / computed 会再算。
 * 只改子类原型，不改 MatTimepickerInput.prototype。
 *
 * host 绑定原样转发。监听器留在真正的创建阶段；aria 读到的是空实现，不会在更新阶段再补 Create。
 */
export class SchemaMatTimepickerInput extends MatTimepickerInput<unknown> {}

type HostBindings = (rf: number, ctx: object) => void;

const TIMEPICKER_STUB = {
  isOpen: () => false,
  activeDescendant: () => null,
  panelId: null as string | null,
  disabled: () => false,
  open(): void {},
  registerInput(): void {},
  closed: {
    subscribe: () => ({ unsubscribe(): void {} }),
  },
};

/** Call after `adoptStandaloneType`. */
export function installSchemaMatTimepickerInputHostGuard(): void {
  installRegistrationGuard();
  const dir = (SchemaMatTimepickerInput as any).ɵdir;
  if (!dir || dir.__genuiTimepickerHostGuard) {
    return;
  }
  const proto = Object.getPrototypeOf(dir);
  let assigned: HostBindings | undefined = Object.prototype.hasOwnProperty.call(dir, 'hostBindings')
    ? dir.hostBindings
    : undefined;

  const official = (): HostBindings | undefined => {
    if (typeof assigned === 'function') {
      return assigned;
    }
    const parent = proto?.hostBindings as HostBindings | undefined;
    return typeof parent === 'function' ? parent : undefined;
  };

  const guard: HostBindings = function SchemaMatTimepickerInput_HostGuard(rf, ctx) {
    official()?.call(this, rf, ctx);
  };

  Object.defineProperty(dir, 'hostBindings', {
    configurable: true,
    enumerable: true,
    get: () => (official() ? guard : undefined),
    set: (value: HostBindings | undefined) => {
      assigned = typeof value === 'function' ? value : undefined;
    },
  });
  dir.__genuiTimepickerHostGuard = true;
}

function installRegistrationGuard(): void {
  const proto = SchemaMatTimepickerInput.prototype as unknown as {
    _registerTimepicker?: () => void;
    __genuiTimepickerRegisterGuard?: boolean;
  };
  if (proto.__genuiTimepickerRegisterGuard) {
    return;
  }
  const official = (MatTimepickerInput.prototype as unknown as { _registerTimepicker?: () => void })
    ._registerTimepicker;
  proto._registerTimepicker = function SchemaMatTimepickerInput_RegisterGuard(this: SchemaMatTimepickerInput) {
    wrapTimepickerSignal(this);
    official?.call(this);
  };
  proto.__genuiTimepickerRegisterGuard = true;
}

function wrapTimepickerSignal(host: object): void {
  const target = host as { timepicker?: unknown; __genuiTimepickerWrapped?: boolean };
  const original = target.timepicker;
  if (target.__genuiTimepickerWrapped || typeof original !== 'function') {
    return;
  }
  const read = original as () => unknown;
  const wrapped = function SchemaMatTimepickerInput_timepicker(this: unknown) {
    try {
      const value = read.call(this);
      if (value && typeof (value as { isOpen?: unknown }).isOpen === 'function') {
        return value;
      }
    } catch {
      // required input 还没写入时官方 signal 会抛。
    }
    return TIMEPICKER_STUB;
  };
  for (const key of Object.getOwnPropertySymbols(original)) {
    (wrapped as unknown as Record<symbol, unknown>)[key] = (original as unknown as Record<symbol, unknown>)[key];
  }
  target.timepicker = wrapped;
  target.__genuiTimepickerWrapped = true;
}
