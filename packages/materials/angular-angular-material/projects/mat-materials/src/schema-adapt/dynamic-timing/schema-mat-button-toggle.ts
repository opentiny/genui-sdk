import { Component } from '@angular/core';
import { MatButtonToggle } from '@angular/material/button-toggle';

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
