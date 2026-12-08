import { Component } from '@angular/core';
import { MatTree } from '@angular/material/tree';

/**
 * 原因：节点模板是后挂上的。
 * 官方 ngAfterContentChecked 立刻订阅数据。当时 `_nodeDefs` 还是空的，
 * insertNode 读到 undefined.template，这次订阅抛错后不会再来。
 * 至少有一个节点模板再走官方逻辑。不改 MatTree.prototype。
 * @Component 仅满足 NG2007；template/selector 由 adoptStandaloneType 换成官方 ɵcmp。
 * 不要自定义 constructor：ɵfac 仍按 MatTree 的依赖 `new SchemaMatTree(...)`。
 */
@Component({
  selector: 'schema-mat-tree',
  standalone: true,
  template: '',
})
export class SchemaMatTree extends MatTree<unknown> {
  override ngAfterContentChecked(): void {
    const defs = (this as { _nodeDefs?: { length: number } })._nodeDefs;
    if (!defs || defs.length === 0) {
      return;
    }
    super.ngAfterContentChecked();
  }
}
