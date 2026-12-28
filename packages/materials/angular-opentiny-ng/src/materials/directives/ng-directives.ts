import { Type } from '@angular/core';
import { TiTipDirective, TiTipModule } from '@opentiny/ng';
import type { AutoApplyDirectivePattern } from '../materials';

export const directives: Record<string, Type<any>> = {
  TiTip: TiTipDirective,
};

/** 非 standalone 指令对应的 NgModule，renderer 据此创建模块以提供其 DI 依赖 */
export const directivesModuleMap: Record<string, Type<any>> = {
  TiTip: TiTipModule,
};

export const autoApplyDirectives: AutoApplyDirectivePattern = {};
