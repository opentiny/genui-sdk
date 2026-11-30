import { Type, ViewContainerRef } from '@angular/core';

/**
 * 判断 runtime 返回的 root 是否是 Angular 组件。
 *
 * Vue / React 的 root 也可能是 function，但它们没有 Angular 的 ɵcmp 元数据，
 * 不能交给 ViewContainerRef.createComponent。
 */
export function isAngularComponentType(value: unknown): value is Type<unknown> {
  return typeof value === 'function' && !!(value as { ɵcmp?: unknown }).ɵcmp;
}

/**
 * 把 roots 按顺序嵌套到内容外层：roots = [A, B]、内容 = C，得到 A > B > C。
 *
 * - root 组件模板需要一个默认的 `<ng-content>` 承接下一层或内容；
 * - root 引用不变时跳过，变化时销毁旧树重新嵌套；销毁前先把内容槽移回宿主，
 *   避免内容随 root 视图一起被移除；
 * - 倒序创建：创建每一层时，下一层（或内容槽）已经存在，才能投影进去。
 */
export class GenuiRuntimeRootsRenderer {
  private renderedRoots: Type<unknown>[] = [];

  constructor(
    private readonly rootHost: ViewContainerRef,
    private readonly contentSlot: HTMLElement,
    private readonly host: HTMLElement,
  ) {}

  render(roots: Type<unknown>[]): void {
    if (sameRoots(roots, this.renderedRoots)) {
      return;
    }

    // 先把内容槽移回 ConfigProvider 宿主，再销毁动态组件，避免内容随 root host 一起被移除。
    this.host.appendChild(this.contentSlot);
    this.rootHost.clear();
    this.renderedRoots = [...roots];

    let projectableNodes: Node[][] = [[this.contentSlot]];
    for (let index = this.renderedRoots.length - 1; index >= 0; index -= 1) {
      const componentRef = this.rootHost.createComponent(this.renderedRoots[index], {
        projectableNodes,
      });
      componentRef.changeDetectorRef.detectChanges();
      projectableNodes = [[componentRef.location.nativeElement]];
    }
  }

  destroy(): void {
    this.render([]);
  }
}

function sameRoots(a: readonly Type<unknown>[], b: readonly Type<unknown>[]): boolean {
  return a.length === b.length && a.every((root, index) => root === b[index]);
}
