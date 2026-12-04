import { Type, ViewContainerRef } from '@angular/core';

/**
 * Vue / React 的 root 是普通 function，没有 ɵcmp 元数据，不能交给 createComponent。
 */
export function isAngularComponentType(value: unknown): value is Type<unknown> {
  return typeof value === 'function' && !!(value as { ɵcmp?: unknown }).ɵcmp;
}

/**
 * 只负责把 roots 按顺序嵌套（[A, B] + 内容 → A > B > 内容），不向 root 传数据，
 * 运行时状态由物料在 factory 闭包里维护。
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

    // 先移回内容槽再销毁，避免内容被连带移除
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
