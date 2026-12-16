import { Component, IterableDiffer, ViewContainerRef } from '@angular/core';
import { MatTree } from '@angular/material/tree';

const TEMPLATE_IDS = new WeakMap<object, number>();
let nextTemplateId = 1;

type NodeDefLike = { template?: object; when?: unknown };
type NodeDefQuery = { length: number; toArray?: () => NodeDefLike[]; [index: number]: NodeDefLike };
type TreeHost = {
  _nodeDefs?: NodeDefQuery;
  _nodeOutlet?: { viewContainer?: ViewContainerRef };
  _dataDiffer?: IterableDiffer<unknown>;
};

/**
 * 原因：节点模板是后挂上的。
 * 官方 ngAfterContentChecked 立刻订阅数据。当时 `_nodeDefs` 还是空的，
 * insertNode 读到 undefined.template，这次订阅抛错后不会再来。
 * 至少有一个节点模板再走官方逻辑。
 *
 * 原因：行视图只建一次。流式时先到的是叶子模板，父节点也用它画出来。
 * 可展开模板或 matTreeNodeDefWhen 后到，官方只更新默认模板查找，不重建已有行。
 * 模板集合变了就清掉根 outlet，让同一份数据按新模板再插入。不改 MatTree.prototype。
 * @Component 仅满足 NG2007；template/selector 由 adoptStandaloneType 换成官方 ɵcmp。
 * 不要自定义 constructor：ɵfac 仍按 MatTree 的依赖 `new SchemaMatTree(...)`。
 */
@Component({
  selector: 'schema-mat-tree',
  standalone: true,
  template: '',
})
export class SchemaMatTree extends MatTree<unknown> {
  private defSignature = '';
  private lastRootData: readonly unknown[] | null = null;

  override ngAfterContentChecked(): void {
    const defs = (this as unknown as TreeHost)._nodeDefs;
    if (!defs || defs.length === 0) {
      return;
    }
    const next = nodeDefSignature(defs);
    const prev = this.defSignature;
    super.ngAfterContentChecked();
    this.defSignature = next;
    if (prev && prev !== next) {
      this.restampRootNodes();
    }
  }

  override renderNodeChanges(
    data: readonly unknown[],
    dataDiffer?: IterableDiffer<unknown>,
    viewContainer?: ViewContainerRef,
    parentData?: unknown,
  ): void {
    const host = this as unknown as TreeHost;
    if (parentData == null && (dataDiffer == null || dataDiffer === host._dataDiffer)) {
      this.lastRootData = data;
    }
    super.renderNodeChanges(data, dataDiffer, viewContainer, parentData);
  }

  private restampRootNodes(): void {
    const host = this as unknown as TreeHost;
    const data = this.lastRootData;
    const viewContainer = host._nodeOutlet?.viewContainer;
    if (!data || !viewContainer) {
      return;
    }
    // dataSource 被清成 null 时 CDK 已经把行删掉，但 differ 还记着上一份数组。
    // 不能把旧行画回来；只把 differ 重置成空，同一个数组再赋回去才能重新插入。
    if (this.dataSource == null) {
      host._dataDiffer?.diff([]);
      return;
    }
    viewContainer.clear();
    host._dataDiffer?.diff([]);
    this.renderNodeChanges(data);
  }
}

function nodeDefSignature(defs: NodeDefQuery): string {
  const list = defs.toArray ? defs.toArray() : Array.from({ length: defs.length }, (_, index) => defs[index]);
  return list.map((def) => `${templateId(def?.template)}:${def?.when ? 1 : 0}`).join('|');
}

function templateId(template: object | undefined): number {
  if (!template) {
    return 0;
  }
  let id = TEMPLATE_IDS.get(template);
  if (!id) {
    id = nextTemplateId;
    nextTemplateId += 1;
    TEMPLATE_IDS.set(template, id);
  }
  return id;
}
