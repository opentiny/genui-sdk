import { ɵɵattribute, ɵɵdefineComponent, ɵɵprojection, type Type, type WritableSignal } from '@angular/core';

/**
 * TinyNG 无组件级 Provider（主题=全局 CSS 变量、语言=TiLocale），
 * root 只把 factory 闭包信号映射为宿主属性。
 * 物料包无 Angular 编译器，不能写 @Component（运行时 JIT 报错），
 * 必须手写 AOT 编译产物形态。
 */
export function createGenuiRuntimeRoot(
  theme: WritableSignal<string | undefined>,
  locale: WritableSignal<string | undefined>,
): Type<unknown> {
  class GenuiRuntimeRoot {
    static ɵfac: (type?: Type<GenuiRuntimeRoot>) => GenuiRuntimeRoot;
    static ɵcmp: unknown;
  }

  GenuiRuntimeRoot.ɵfac = (type?: Type<GenuiRuntimeRoot>) => new (type || GenuiRuntimeRoot)();

  GenuiRuntimeRoot.ɵcmp = ɵɵdefineComponent({
    type: GenuiRuntimeRoot,
    selectors: [['genui-runtime-root']],
    hostAttrs: ['style', 'display: contents'],
    hostVars: 2,
    hostBindings: (rf: number) => {
      if (rf & 2) {
        ɵɵattribute('data-genui-theme', theme());
        ɵɵattribute('data-genui-locale', locale());
      }
    },
    ngContentSelectors: ['*'],
    decls: 1,
    vars: 0,
    template: (rf: number) => {
      if (rf & 1) {
        ɵɵprojection(0);
      }
    },
  });

  return GenuiRuntimeRoot;
}
