import { Component } from '@angular/core';
import { MatDateRangeInput } from '@angular/material/datepicker';

const wired = new WeakSet<object>();

/**
 * 原因：动态渲染会抛错。
 * 官方 ngAfterContentInit 立刻 `merge(start.stateChanges, end.stateChanges)`。
 * schema 首帧两个 input 还没 `_register`，`_startInput` 是 undefined，这次抛错后订阅不会再来。
 * 两个输入都挂上再走官方逻辑。不改 MatDateRangeInput.prototype。
 * @Component 仅满足 NG2007；template/selector 由 adoptStandaloneType 换成官方 ɵcmp。
 * 不要自定义 constructor：ɵfac 仍按 MatDateRangeInput 的依赖 `new SchemaMatDateRangeInput()`。
 */
@Component({
  selector: 'schema-mat-date-range-input',
  standalone: true,
  template: '',
})
export class SchemaMatDateRangeInput extends MatDateRangeInput<Date> {
  override ngAfterContentInit(): void {
    this.wireRangeParts();
  }

  ngAfterContentChecked(): void {
    this.wireRangeParts();
  }

  private wireRangeParts(): void {
    if (wired.has(this)) {
      return;
    }
    const host = this as { _startInput?: { stateChanges?: unknown }; _endInput?: { stateChanges?: unknown } };
    if (!host._startInput?.stateChanges || !host._endInput?.stateChanges) {
      return;
    }
    wired.add(this);
    super.ngAfterContentInit();
  }
}
