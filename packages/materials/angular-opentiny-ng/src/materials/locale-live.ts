import { ChangeDetectorRef, inject, signal, ɵgetLContext as getLContext } from '@angular/core';
import * as TinyNg from '@opentiny/ng';

/**
 * TinyNG 把语言放在 window.tiLocale 上，组件要么在字段初始化时把字符串拷走，要么拿着词条对象。
 * 这里在运行时补三件事，让已挂载组件跟着 TiLocale.setLocale 更新，而不必 remount：
 * - getLocaleWords() 返回稳定 Proxy，模板里继续读的词条对象会拿到当前语言
 * - tiTranslate 仍走 impure，但只在 key / 参数内容 / 语言版本变化时重新 translate
 * - 初始化时拷成字符串的字段，在语言变化时按「仍等于上一语言默认值」写回，并 markForCheck
 */

const LVIEW_FLAGS = 2;
const LVIEW_PARENT = 3;
const LVIEW_ENVIRONMENT = 10;
const LVIEW_DIRTY = 64;
const LVIEW_DESTROYED = 256;
const LVIEW_IS_ROOT = 512;
const LVIEW_REFRESH = 1024;

type Words = Record<string, any>;
type TinyComponent = abstract new (...args: any[]) => any;

interface PipeCache {
  key: string;
  params: unknown;
  version: string;
  value: string;
}

const localeVersion = signal('');
const instances = new Set<object>();
const detectors = new WeakMap<object, ChangeDetectorRef>();
const wordProxies = new Map<string, object>();

let installed = false;

export function sameParams(left: unknown, right: unknown): boolean {
  if (Object.is(left, right)) {
    return true;
  }
  if (!Array.isArray(left) || !Array.isArray(right) || left.length !== right.length) {
    return false;
  }
  for (let index = 0; index < left.length; index += 1) {
    if (!Object.is(left[index], right[index])) {
      return false;
    }
  }
  return true;
}

function readExport(name: string): any {
  try {
    return (TinyNg as Record<string, any>)[name];
  } catch {
    // vitest 的模块 mock 访问未声明的 export 会抛错
    return undefined;
  }
}

export function installTinyNgLiveLocale(): void {
  const ng = TinyNg as Record<string, any>;
  const TiLocale = readExport('TiLocale');
  const TiTranslatePipe = readExport('TiTranslatePipe');
  if (installed || !TiLocale?.setLocale || !TiLocale?.getLocale || !TiLocale?.getWords || !TiTranslatePipe?.prototype?.transform) {
    return;
  }
  installed = true;
  localeVersion.set(TiLocale.getLocale?.() ?? '');

  installWordsProxy(TiLocale);
  installTranslatePipe(TiTranslatePipe);
  installInstanceTracking(ng);
  installSetLocale(TiLocale);
}

function installWordsProxy(TiLocale: any): void {
  const read = (path: string[]): unknown => {
    let value: any = TiLocale.getWords()?.[TiLocale.getLocale()];
    for (const key of path) {
      value = value?.[key];
    }
    return value;
  };

  const live = (path: string[]): object => {
    const id = path.join('.');
    const cached = wordProxies.get(id);
    if (cached) {
      return cached;
    }
    const proxy = new Proxy(Object.create(null), {
      get(_target, prop) {
        if (typeof prop !== 'string') {
          return undefined;
        }
        const value = read([...path, prop]);
        if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
          return live([...path, prop]);
        }
        return value;
      },
      ownKeys() {
        const value = read(path);
        return value && typeof value === 'object' ? Reflect.ownKeys(value) : [];
      },
      getOwnPropertyDescriptor(_target, prop) {
        if (typeof prop !== 'string') {
          return undefined;
        }
        const current = read(path);
        if (!current || typeof current !== 'object' || !Object.prototype.hasOwnProperty.call(current, prop)) {
          return undefined;
        }
        return { configurable: true, enumerable: true, writable: false, value: (proxy as any)[prop] };
      },
    });
    wordProxies.set(id, proxy);
    return proxy;
  };

  TiLocale.getLocaleWords = () => live([]);
}

function installTranslatePipe(TiTranslatePipe: any): void {
  const pipeDef = TiTranslatePipe.ɵpipe;
  if (pipeDef) {
    pipeDef.pure = false;
  }
  const translate = TiTranslatePipe.prototype.transform;
  const cache = new WeakMap<object, PipeCache>();
  TiTranslatePipe.prototype.transform = function (key: string, params?: unknown) {
    const version = localeVersion();
    const previous = cache.get(this);
    if (previous && previous.key === key && previous.version === version && sameParams(previous.params, params)) {
      return previous.value;
    }
    const value = translate.call(this, key, params);
    cache.set(this, { key, params, version, value });
    return value;
  };
}

function installInstanceTracking(ng: Record<string, any>): void {
  const seen = new Set<unknown>();
  for (const exported of Object.values(ng)) {
    visitType(exported, seen);
  }
}

function visitType(type: any, seen: Set<unknown>): void {
  if (!type || (typeof type !== 'function' && typeof type !== 'object') || seen.has(type)) {
    return;
  }
  seen.add(type);
  if (typeof type === 'function' && type.ɵcmp) {
    wrapFactory(type);
    wrapDestroy(type);
  }
  const declarations = type.ɵmod?.declarations;
  if (!declarations) {
    return;
  }
  const list = typeof declarations === 'function' ? declarations() : declarations;
  for (const item of flatten(list)) {
    visitType(item, seen);
  }
}

function flatten(value: any): any[] {
  if (!Array.isArray(value)) {
    return [value];
  }
  return value.flatMap((item) => flatten(item));
}

function wrapFactory(type: any): void {
  const def = type.ɵcmp;
  const original = typeof def?.factory === 'function' ? def.factory : type.ɵfac;
  if (typeof original !== 'function' || original.__localeWrapped) {
    return;
  }
  const wrapped = function (this: unknown) {
    const instance = original.apply(this, arguments);
    if (instance && typeof instance === 'object') {
      instances.add(instance);
      try {
        detectors.set(instance, inject(ChangeDetectorRef));
      } catch {
        // 工厂返回后注入上下文已经结束时，语言切换再通过 LView 标脏
      }
    }
    return instance;
  };
  (wrapped as any).__localeWrapped = true;
  if (def) {
    def.factory = wrapped;
  }
  if (type.ɵfac === original || typeof type.ɵfac !== 'function') {
    type.ɵfac = wrapped;
  }
}

function wrapDestroy(type: any): void {
  const proto = type.prototype;
  if (!proto || !Object.prototype.hasOwnProperty.call(proto, 'ngOnDestroy') || proto.__localeDestroyWrapped) {
    return;
  }
  const original = proto.ngOnDestroy;
  proto.ngOnDestroy = function () {
    instances.delete(this);
    return original?.call(this);
  };
  proto.__localeDestroyWrapped = true;
}

function installSetLocale(TiLocale: any): void {
  const setLocale = TiLocale.setLocale.bind(TiLocale);
  TiLocale.setLocale = (locale: string) => {
    const previousLocale = TiLocale.getLocale();
    const previousWords = TiLocale.getWords()?.[previousLocale] as Words | undefined;
    setLocale(locale);
    localeVersion.set(locale);
    if (previousLocale === locale) {
      return;
    }
    const nextWords = TiLocale.getWords()?.[locale] as Words | undefined;
    for (const instance of instances) {
      try {
        refreshSnapshot(instance, previousWords, nextWords);
      } catch {
        // 单个组件写回失败不影响其余组件
      }
      markForCheck(instance);
    }
  };
}

function refreshSnapshot(instance: any, previous: Words | undefined, next: Words | undefined): void {
  const ng = TinyNg as Record<string, any>;
  assignDefaults(instance, ng.TiTransferComponent, [
    ['leftTitle', text(previous, 'tiTransfer', 'available'), text(next, 'tiTransfer', 'available')],
    ['rightTitle', text(previous, 'tiTransfer', 'selected'), text(next, 'tiTransfer', 'selected')],
    ['noDataText', text(previous, 'tiList', 'noDataText'), text(next, 'tiList', 'noDataText')],
    ['placeholder', text(previous, 'tiTransfer', 'placeholder'), text(next, 'tiTransfer', 'placeholder')],
  ]);
  assignDefaults(instance, ng.TiSelectComponent, [
    ['noDataText', text(previous, 'tiList', 'noDataText'), text(next, 'tiList', 'noDataText')],
  ]);
  assignDefaults(instance, ng.TiDroplistComponent, [
    ['noDataText', text(previous, 'tiList', 'noDataText'), text(next, 'tiList', 'noDataText')],
  ]);
  assignDefaults(instance, ng.TiListComponent, [
    ['selectAllText', text(previous, 'tiList', 'selectAll'), text(next, 'tiList', 'selectAll')],
  ]);
  assignDefaults(instance, ng.TiColsToggleComponent, [
    ['tipContent', text(previous, 'tiTable', 'colsToggleTip'), text(next, 'tiTable', 'colsToggleTip')],
  ]);
  assignDefaults(instance, ng.TiSearchboxNotsearchComponent, [
    ['placeholder', text(previous, 'tiSearchbox', 'search'), text(next, 'tiSearchbox', 'search')],
  ]);
  assignDefaults(instance, ng.TiScoreComponent, [
    ['minText', text(previous, 'tiNpsscore', 'minText'), text(next, 'tiNpsscore', 'minText')],
    ['maxText', text(previous, 'tiNpsscore', 'maxText'), text(next, 'tiNpsscore', 'maxText')],
  ]);
  assignDefaults(instance, ng.TiActionmenuComponent, [
    ['moreText', text(previous, 'tiActionmenu', 'more'), text(next, 'tiActionmenu', 'more')],
    ['menuText', text(previous, 'tiActionmenu', 'operation'), text(next, 'tiActionmenu', 'operation')],
  ]);
  if (isInstance(instance, ng.TiPopconfirmComponent) && instance.config) {
    assignDefault(instance.config, 'yesText', text(previous, 'tiPopconfirm', 'yesLabel'), text(next, 'tiPopconfirm', 'yesLabel'));
    assignDefault(instance.config, 'noText', text(previous, 'tiPopconfirm', 'noLabel'), text(next, 'tiPopconfirm', 'noLabel'));
  }
  if (isInstance(instance, ng.TiHeadMenuComponent) && Array.isArray(instance.options)) {
    for (const option of instance.options) {
      if (option?.key === 'checkAll') {
        assignDefault(option, 'label', text(previous, 'tiTable', 'headMenuSelectAll'), text(next, 'tiTable', 'headMenuSelectAll'));
      }
      if (option?.key === 'uncheckAll') {
        assignDefault(option, 'label', text(previous, 'tiTable', 'headMenuClearAll'), text(next, 'tiTable', 'headMenuClearAll'));
      }
    }
  }
  if (isInstance(instance, ng.TiDatePanelComponent)) {
    const words = next?.tiDatepanel;
    if (words) {
      instance.isChinese = (TinyNg as any).TiLocale.getLocale() === (TinyNg as any).TiLocale.ZH_CN;
      instance.local = {
        weekArr: words.weekNamesAbb,
        weekTitleArr: words.weeknamesTitle,
        monthArr: words.monthNamesAbb,
        yearText: words.yearSuffixLabel,
      };
    }
  }
  if (isInstance(instance, ng.TiDateBaseComponent) || isInstance(instance, ng.TiDateEditComponent)) {
    const prevDate = text(previous, 'tiDateedit', 'date');
    const nextDate = text(next, 'tiDateedit', 'date');
    if (typeof instance.format === 'string') {
      assignDefault(instance, 'format', prevDate, nextDate);
    } else if (instance.format && typeof instance.format === 'object' && instance.format.date === prevDate && nextDate) {
      instance.format.date = nextDate;
    }
    if (typeof instance.format === 'string' || instance.isDatetime) {
      instance.setPlacehoder?.();
    }
    if (typeof instance.format === 'string') {
      instance.setPlacehoderText?.();
    }
  }
  if (isInstance(instance, resolveMessageComponent(ng)) && next?.tiMessage && previous?.tiMessage) {
    const type = instance.type;
    if (instance.title === previous.tiMessage[type]) {
      instance.title = next.tiMessage[type];
    }
    assignDefault(instance.okButton, 'text', previous.tiMessage.ok, next.tiMessage.ok);
    assignDefault(instance.cancelButton, 'text', previous.tiMessage.cancel, next.tiMessage.cancel);
  }
}

function resolveMessageComponent(ng: Record<string, any>): TinyComponent | undefined {
  if (typeof ng.TiMessageComponent === 'function') {
    return ng.TiMessageComponent;
  }
  const declarations = ng.TiMessageModule?.ɵmod?.declarations;
  const list = typeof declarations === 'function' ? declarations() : declarations;
  return flatten(list ?? []).find((item) => item?.name === 'TiMessageComponent');
}

function assignDefaults(instance: any, type: TinyComponent | undefined, fields: Array<[string, string | undefined, string | undefined]>): void {
  if (!isInstance(instance, type)) {
    return;
  }
  for (const [key, previous, next] of fields) {
    assignDefault(instance, key, previous, next);
  }
}

function assignDefault(target: any, key: string, previous?: string, next?: string): void {
  if (!target || previous === undefined || next === undefined) {
    return;
  }
  if (target[key] === previous) {
    target[key] = next;
  }
}

function isInstance(instance: any, type: TinyComponent | undefined): boolean {
  return typeof type === 'function' && instance instanceof type;
}

function text(words: Words | undefined, ...path: string[]): string | undefined {
  let value: any = words;
  for (const key of path) {
    value = value?.[key];
  }
  return typeof value === 'string' ? value : undefined;
}

function markForCheck(instance: object): void {
  const detector = detectors.get(instance);
  if (detector) {
    try {
      detector.markForCheck();
    } catch {
      instances.delete(instance);
    }
    return;
  }
  try {
    const context = getLContext(instance as any);
    const view = context?.lView as any[] | null | undefined;
    if (view) {
      markViewDirty(view);
    }
  } catch {
    // 组件还没挂到视图上时跳过，下一次切语言再标脏
  }
}

function markViewDirty(view: any): void {
  if (!Array.isArray(view) || view[1] === true || view[LVIEW_FLAGS] & LVIEW_DESTROYED) {
    return;
  }
  const bits = LVIEW_DIRTY | LVIEW_REFRESH;
  try {
    view[LVIEW_ENVIRONMENT]?.changeDetectionScheduler?.notify?.(4);
  } catch {
    // 视图已经脱离变更检测时不必再调度
  }
  const seen = new Set<any>();
  let current = view;
  while (current && !seen.has(current)) {
    seen.add(current);
    current[LVIEW_FLAGS] |= bits;
    const parent = current[LVIEW_PARENT];
    if (current[LVIEW_FLAGS] & LVIEW_IS_ROOT && !parent) {
      break;
    }
    current = Array.isArray(parent) && parent[1] === true ? parent[LVIEW_PARENT] : parent;
  }
}
