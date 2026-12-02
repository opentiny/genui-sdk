import { afterEveryRender, Component } from '@angular/core';
import { MatTabNav } from '@angular/material/tabs';

/**
 * 原因：动态渲染会抛错。
 * 官方假设：ngAfterViewInit 时 `[tabPanel]` 已是 MatTabNavPanel 实例。
 * schema 时序：面板 ref 往往晚到。开发模式在 tabPanel 仍为空时抛
 * `A mat-tab-nav-panel must be specified via [tabPanel]`。
 * 未解析到实例则推迟 super.ngAfterViewInit，到了再跑。不改 MatTabNav.prototype。
 * @Component 仅满足 NG2007；真正的 template/selector 由 adoptStandaloneType 换成官方 ɵcmp。
 * 不要自定义 constructor：ɵfac 仍按 MatTabNav 的依赖 `new SchemaMatTabNav(...)`。
 */
@Component({
  selector: 'schema-mat-tab-nav',
  standalone: true,
  template: '',
})
export class SchemaMatTabNav extends MatTabNav {
  private tabNavInitPending = false;

  private readonly tabPanelRetry = afterEveryRender(() => {
    if (!this.tabNavInitPending) {
      return;
    }
    if (!this.tabPanel) {
      return;
    }
    this.tabNavInitPending = false;
    super.ngAfterViewInit();
  });

  override ngAfterViewInit(): void {
    if (!this.tabPanel) {
      this.tabNavInitPending = true;
      return;
    }
    super.ngAfterViewInit();
  }
}
