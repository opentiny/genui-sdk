import { Component, SimpleChanges } from '@angular/core';
import { MatTextColumn } from '@angular/material/table';

/**
 * 原因：动态渲染会抛错，并且默认表头会被空字符串占住。
 * 官方 ngOnInit 只在 `headerText === undefined` 时调用 `_createDefaultHeaderText`。
 * schema 时序：`name` 往往晚于 ngOnInit。空 name 若返回 `''` 并写入 `headerText`，
 * 之后 `name="price"` 也不会再生成 `Price`。
 * 空 name 不写 `headerText`，只记 pending。name 的 setter 和 ngOnChanges 里，
 * name 到了、pending 还在、且 `headerText` 仍是 `undefined`，才走官方标题化。
 * 显式的 `headerText`（含 `''`）不覆盖。
 * @Component 仅满足 NG2007；真正的 template/selector 由 adoptStandaloneType 换成官方 ɵcmp。
 * 只挂本子类 prototype，不改 CdkTextColumn / MatTextColumn.prototype。
 */
@Component({
  selector: 'schema-mat-text-column',
  standalone: true,
  template: '',
})
export class SchemaMatTextColumn<T = unknown> extends MatTextColumn<T> {
  private genuiHeaderTextPending = false;

  override get name(): string {
    return super.name;
  }

  override set name(name: string) {
    super.name = name;
    this.fillPendingHeader();
  }

  override ngOnInit(): void {
    if (nameMissing(this.name) && this.headerText === undefined) {
      this.genuiHeaderTextPending = true;
    }
    super.ngOnInit();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['name']) {
      this.fillPendingHeader();
    }
  }

  /** `name` 晚到时补默认表头。只在 pending 且 headerText 仍未写过时生效。 */
  private fillPendingHeader(): void {
    if (!this.genuiHeaderTextPending || nameMissing(this.name) || this.headerText !== undefined) {
      return;
    }
    this.genuiHeaderTextPending = false;
    this.headerText = officialCreateHeader.call(this);
  }
}

const officialCreateHeader = (MatTextColumn.prototype as any)._createDefaultHeaderText;

function nameMissing(name: unknown): boolean {
  return name == null || name === '';
}

(SchemaMatTextColumn.prototype as any)._createDefaultHeaderText = function (this: { name?: string }): string | undefined {
  if (nameMissing(this.name)) {
    return undefined;
  }
  return officialCreateHeader.call(this);
};
