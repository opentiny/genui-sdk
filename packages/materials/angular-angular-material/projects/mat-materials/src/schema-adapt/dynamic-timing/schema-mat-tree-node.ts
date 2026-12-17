import { CdkTreeNode } from '@angular/cdk/tree';
import { afterEveryRender, Directive, ElementRef, inject, ɵgetLContext as getLContext } from '@angular/core';
import { MatTreeNode } from '@angular/material/tree';

const PARENT = 3;
const CONTEXT = 8;

/**
 * 原因：树在 createEmbeddedView 返回后立刻把数据写到 mostRecentTreeNode。
 * schema 里的节点是视图创建之后才 new 出来的，这次写入落空，实例上的 data 一直是 undefined。
 * 再点展开时切换的是 undefined，子节点不会进入渲染列表。
 * 从所在嵌入视图的 `$implicit` 补上，并清掉 mostRecentTreeNode，
 * 避免下一个节点插入时把数据写到上一个实例上。官方节点不改。
 * @Directive 仅满足 NG2007；真正的 selector 由 adoptStandaloneType 换成官方 ɵdir。
 * 不要自定义 constructor：ɵfac 仍按 MatTreeNode 的依赖 `new SchemaMatTreeNode(...)`。
 */
@Directive({
  selector: '[schemaMatTreeNode]',
  standalone: true,
})
export class SchemaMatTreeNode extends MatTreeNode<unknown> {
  private readonly host = inject(ElementRef);

  private readonly repairData = afterEveryRender(() => {
    this.syncFromImplicit();
  });

  override ngOnInit(): void {
    this.syncFromImplicit();
    super.ngOnInit();
    // insertNode 在 createEmbeddedView 返回后才写 mostRecentTreeNode。
    // 这里先清掉，下一次插入就不会覆盖本节点。
    CdkTreeNode.mostRecentTreeNode = null;
  }

  private syncFromImplicit(): void {
    const implicit = readTreeNodeImplicit(this.host.nativeElement as HTMLElement);
    if (implicit !== undefined && implicit !== this.data) {
      this.data = implicit;
    }
  }
}

/** CdkTreeNodeOutletContext：同时有 `$implicit`、`index`、`level`。 */
function readTreeNodeImplicit(host: HTMLElement): unknown {
  let view = readLView(host);
  for (let depth = 0; view && depth < 32; depth += 1) {
    const context = view[CONTEXT];
    if (
      context &&
      typeof context === 'object' &&
      '$implicit' in context &&
      'index' in context &&
      'level' in context
    ) {
      return (context as { $implicit: unknown }).$implicit;
    }
    view = view[PARENT];
  }
  return undefined;
}

function readLView(host: HTMLElement): any[] | null {
  try {
    const lContext = getLContext(host) as { lView?: any[] } | null;
    if (Array.isArray(lContext?.lView)) {
      return lContext.lView;
    }
  } catch {
    // 生产包没有 debug context 时走 __ngContext__。
  }
  const raw = (host as HTMLElement & { __ngContext__?: unknown }).__ngContext__;
  if (Array.isArray(raw)) {
    return raw;
  }
  const lView = (raw as { lView?: any[] } | null)?.lView;
  return Array.isArray(lView) ? lView : null;
}
