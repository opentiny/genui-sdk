import { Component } from '@angular/core';
import { MatButtonToggle } from '@angular/material/button-toggle';
import { reapplyMatButtonToggleSelection } from './schema-mat-button-toggle-group';

/**
 * 原因：流式重建时官方 ngOnDestroy 会 `_syncButtonToggle(this, false)`。
 * 组仍要这个值时，override 会把销毁中的实例再选回去，模型里留下死实例。
 * 这里只从 selection model 摘掉本实例，不改 `_rawValue`，也不走 `_syncButtonToggle`。
 *
 * @Component 仅满足 NG2007；template/selector 由 adoptStandaloneType 换成官方 ɵcmp。
 */
@Component({
  selector: 'schema-mat-button-toggle',
  standalone: true,
  template: '',
})
export class SchemaMatButtonToggle extends MatButtonToggle {
  override ngOnInit(): void {
    installLateValueSetter(this);
    super.ngOnInit();
  }

  override ngOnDestroy(): void {
    const group = this.buttonToggleGroup as any;
    const raw = group?._rawValue !== undefined ? group._rawValue : group?._value;
    const stillWanted =
      group &&
      raw !== undefined &&
      raw !== null &&
      raw !== '' &&
      (group.multiple
        ? Array.isArray(raw) && raw.some((item: unknown) => Object.is(item, this.value))
        : Object.is(raw, this.value));
    if (stillWanted) {
      (this as any)._focusMonitor?.stopMonitoring?.((this as any)._elementRef);
      group._selectionModel?.deselect?.(this);
      (this as any)._checked = false;
      return;
    }
    super.ngOnDestroy();
  }
}

/**
 * `value` 是官方类字段，第一次写入时组里的选择可能已经跑过，
 * 而 `leaveStreamingToggle` 会跳过当时还没有具体值的按钮。
 * 换成实例 setter 后，具体值晚到再让组按当前模型重选一次。
 */
function installLateValueSetter(toggle: SchemaMatButtonToggle): void {
  const existing = Object.getOwnPropertyDescriptor(toggle, 'value');
  if (existing?.set) {
    return;
  }
  let stored = toggle.value;
  Object.defineProperty(toggle, 'value', {
    configurable: true,
    enumerable: true,
    get: () => stored,
    set: (next: unknown) => {
      if (Object.is(stored, next)) {
        return;
      }
      stored = next;
      const group = toggle.buttonToggleGroup;
      if (!group || next === undefined || next === null || next === '') {
        return;
      }
      reapplyMatButtonToggleSelection(group);
    },
  });
}
