import { inject } from '@angular/core';
import { MatTimepickerToggle } from '@angular/material/timepicker';
import { TIMEPICKER_LABEL } from '../../materials/locale';

/**
 * 原因：动态渲染会抛错。
 * 官方假设：模板第一次算 `_isDisabled` / `aria-expanded` 时 `timepicker()` 已是面板实例，直接 `disabled()` / `isOpen()`。
 * schema 时序：`for` 绑的是 `this.refs.timePicker`，面板还没挂上时是 null；必填输入还没写入时读取会抛 NG0950。
 *
 * 基类字段初始化结束后包一层读取：还不是面板就返回空实现。
 * 空实现带上原来的 SIGNAL，输入绑定仍然写回官方 signal，面板到达后 computed 会再算。
 * 只改子类实例，不改 MatTimepickerToggle.prototype。
 */
export class SchemaMatTimepickerToggle extends MatTimepickerToggle<unknown> {
  private readonly localizedLabel = inject(TIMEPICKER_LABEL);

  constructor() {
    super();
    wrapTimepickerSignal(this);
  }

  override getAriaLabel(): string | null {
    // schema 显式指定的无障碍名称优先于物料默认文案。
    if (this.ariaLabelledby() || this.ariaLabel()) {
      return super.getAriaLabel();
    }
    return this.localizedLabel() ?? super.getAriaLabel();
  }
}

const TIMEPICKER_STUB = {
  isOpen: () => false,
  disabled: () => false,
  open(): void {},
};

function wrapTimepickerSignal(host: object): void {
  const target = host as { timepicker?: unknown; __genuiTimepickerToggleWrapped?: boolean };
  const original = target.timepicker;
  if (target.__genuiTimepickerToggleWrapped || typeof original !== 'function') {
    return;
  }
  const read = original as () => unknown;
  const wrapped = function SchemaMatTimepickerToggle_timepicker(this: unknown) {
    try {
      const value = read.call(this);
      if (
        value &&
        typeof (value as { isOpen?: unknown }).isOpen === 'function' &&
        typeof (value as { disabled?: unknown }).disabled === 'function'
      ) {
        return value;
      }
    } catch {
      // required input 还没写入时官方 signal 会抛 NG0950。
    }
    return TIMEPICKER_STUB;
  };
  for (const key of Object.getOwnPropertySymbols(original)) {
    (wrapped as unknown as Record<symbol, unknown>)[key] = (original as unknown as Record<symbol, unknown>)[key];
  }
  target.timepicker = wrapped;
  target.__genuiTimepickerToggleWrapped = true;
}
