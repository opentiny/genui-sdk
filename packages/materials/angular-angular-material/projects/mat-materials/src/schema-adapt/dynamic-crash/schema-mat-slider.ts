import { afterEveryRender, Component } from '@angular/core';
import { MatSlider } from '@angular/material/slider';

/**
 * 原因：动态渲染会抛错。
 * 官方假设：ngAfterViewInit 时拇指 input 已在。
 * schema 时序：先建 MatSlider，再投影拇指。`_getInput(END)` 在没有单拇指 `_input` 时
 * 返回 `_inputs.last`，只来了 start thumb 也会被当成 end，`_validateInputs` 抛
 * `Invalid slider thumb input configuration`。
 *
 * 就绪条件：单拇指 `_input` 已在，或范围拇指 `_inputs.length === 2`。
 * 未就绪则推迟 super.ngAfterViewInit，到齐后再跑。不改 MatSlider.prototype。
 * @Component 仅满足 NG2007；真正的 template/selector 由 adoptStandaloneType 换成官方 ɵcmp。
 * 不要自定义 constructor：ɵfac 仍按 MatSlider 的依赖 `new SchemaMatSlider(...)`。
 */
@Component({
  selector: 'schema-mat-slider',
  standalone: true,
  template: '',
})
export class SchemaMatSlider extends MatSlider {
  private sliderInitPending = false;

  private readonly thumbRetry = afterEveryRender(() => {
    if (!this.sliderInitPending) {
      return;
    }
    if (!this.thumbsReady()) {
      return;
    }
    this.sliderInitPending = false;
    super.ngAfterViewInit();
  });

  override ngAfterViewInit(): void {
    if (!this.thumbsReady()) {
      this.sliderInitPending = true;
      return;
    }
    super.ngAfterViewInit();
  }

  /** Single thumb uses `_input`. A range slider is ready only when both range thumbs are present. */
  private thumbsReady(): boolean {
    const slider = this as any;
    if (slider._input) {
      return true;
    }
    return slider._inputs?.length === 2;
  }
}
