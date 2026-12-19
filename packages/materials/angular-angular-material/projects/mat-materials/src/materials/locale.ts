import { InjectionToken, signal, type Injector, type WritableSignal } from '@angular/core';
import { DateAdapter } from '@angular/material/core';
import { MatDatepickerIntl } from '@angular/material/datepicker';
import { MatPaginatorIntl } from '@angular/material/paginator';
import { MatStepperIntl } from '@angular/material/stepper';
import type { ILocaleDescriptor } from '@opentiny/genui-sdk-core';
import { labels } from './locale-labels';

// MatTimepickerToggle 没有对应的 Intl 服务，用宿主级 signal 通知已挂载的按钮。
export const TIMEPICKER_LABEL = new InjectionToken<WritableSignal<string | undefined>>('GenUI timepicker label', {
  factory: () => signal<string | undefined>(undefined),
});

type LocaleId = keyof typeof labels;
export const locales = (Object.keys(labels) as LocaleId[]).map((id) => ({ id }));

// 多张卡片可能共用一组服务。按服务实例去重，切换主题时也不会触发日期输入框重新格式化。
const appliedLocales = new WeakMap<object, LocaleId>();

function updateIntl<T extends MatPaginatorIntl | MatDatepickerIntl | MatStepperIntl>(
  service: T,
  id: LocaleId,
  values: Partial<T>,
): void {
  if (appliedLocales.get(service) === id) {
    return;
  }
  Object.assign(service, values);
  appliedLocales.set(service, id);
  service.changes.next();
}

export function applyMatLocale(locale?: string, injector?: Injector): ILocaleDescriptor | undefined {
  if (locale === undefined) {
    return undefined;
  }

  const current = locales.find(({ id }) => id === locale) ?? locales[0];
  // 单独读取物料配置时没有 Angular 宿主，只解析语言描述。
  if (!injector) {
    return current;
  }

  const { id } = current;
  const pack = labels[id];
  injector.get(TIMEPICKER_LABEL, null)?.set(pack.openTimepickerLabel);
  updateIntl(injector.get(MatPaginatorIntl), id, pack.paginator);
  updateIntl(injector.get(MatDatepickerIntl), id, pack.datepicker);
  updateIntl(injector.get(MatStepperIntl), id, pack.stepper);

  // 未使用日期组件的宿主无需注册 DateAdapter。
  const adapter = injector.get(DateAdapter, null);
  if (adapter && appliedLocales.get(adapter) !== id) {
    adapter.setLocale(id.replace('_', '-'));
    appliedLocales.set(adapter, id);
  }
  return current;
}
