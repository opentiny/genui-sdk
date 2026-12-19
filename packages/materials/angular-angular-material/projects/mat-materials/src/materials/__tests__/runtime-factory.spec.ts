import '@angular/compiler';
import { Injector, signal } from '@angular/core';
import { DateAdapter, provideNativeDateAdapter } from '@angular/material/core';
import { MatDatepickerIntl } from '@angular/material/datepicker';
import { MatPaginatorIntl } from '@angular/material/paginator';
import { MatStepperIntl } from '@angular/material/stepper';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { TIMEPICKER_LABEL } from '../locale';
import { runtimeFactory } from '../runtime-factory';

const THEME_STYLE_ID = 'genui-mat-theme';

function getThemeStyle(): HTMLStyleElement | null {
  return document.getElementById(THEME_STYLE_ID) as HTMLStyleElement | null;
}

afterEach(() => {
  getThemeStyle()?.remove();
});

describe('angular-angular-material runtimeFactory', () => {
  it('声明四套官方 prebuilt 主题（2 亮 2 暗）', () => {
    const runtime = runtimeFactory();
    expect(runtime.themes).toEqual([
      { id: 'azure-blue', colorScheme: 'light' },
      { id: 'rose-red', colorScheme: 'light' },
      { id: 'cyan-orange', colorScheme: 'dark' },
      { id: 'magenta-violet', colorScheme: 'dark' },
    ]);
  });

  it('apply rose-red 注入亮色变量覆盖，作用域为 CE 宿主与 overlay', () => {
    const runtime = runtimeFactory();

    const result = runtime.apply({ theme: 'rose-red' });
    expect(result.theme).toEqual({ id: 'rose-red', colorScheme: 'light' });

    const style = getThemeStyle();
    expect(style?.textContent).toContain('--mat-sys-primary: #ba005c');
    expect(style?.textContent).toContain('genui-renderer-ng-element{');
    expect(style?.textContent).toContain('.cdk-overlay-container{');
    // html 选择器必须被改写，不能泄漏到宿主页面
    expect(style?.textContent).not.toContain('html{');
    // 亮色保留「画布透明、卡片纯白」约定
    expect(style?.textContent).toContain('--mat-sys-surface: #ffffff');
    expect(style?.textContent).toContain('color-scheme: light');
  });

  it('apply cyan-orange 注入暗色变量并声明 dark colorScheme', () => {
    const runtime = runtimeFactory();

    const result = runtime.apply({ theme: 'cyan-orange' });
    expect(result.theme).toEqual({ id: 'cyan-orange', colorScheme: 'dark' });

    const style = getThemeStyle();
    expect(style?.textContent).toContain('--mat-sys-primary: #00dddd');
    expect(style?.textContent).toContain('color-scheme: dark');
    // 暗色下卡片组件级 token 恢复跟随系统变量，不再硬编码纯白
    expect(style?.textContent).toContain('--mat-card-elevated-container-color: var(--mat-sys-surface-container-low)');
    expect(style?.textContent).not.toContain('--mat-sys-surface: #ffffff');
  });

  it('apply 默认主题 azure-blue 清除覆盖（回到 CE 内联默认主题）', () => {
    const runtime = runtimeFactory();
    runtime.apply({ theme: 'magenta-violet' });
    expect(getThemeStyle()).toBeTruthy();

    const result = runtime.apply({ theme: 'azure-blue' });
    expect(result.theme).toEqual({ id: 'azure-blue', colorScheme: 'light' });
    expect(getThemeStyle()).toBeNull();
  });

  it('apply 未声明的主题 id 回退 azure-blue', () => {
    const runtime = runtimeFactory();
    runtime.apply({ theme: 'rose-red' });
    expect(getThemeStyle()).toBeTruthy();

    const fallback = runtime.apply({ theme: 'neon' });
    expect(fallback.theme).toEqual({ id: 'azure-blue', colorScheme: 'light' });
    expect(getThemeStyle()).toBeNull();
  });

  it('重复 apply 同一主题幂等，只保留一个样式节点', () => {
    const runtime = runtimeFactory();
    runtime.apply({ theme: 'rose-red' });
    const first = getThemeStyle();
    runtime.apply({ theme: 'rose-red' });

    expect(getThemeStyle()).toBe(first);
    expect(document.querySelectorAll(`#${THEME_STYLE_ID}`)).toHaveLength(1);
  });

  it('亮暗主题来回切换只更新同一个样式节点', () => {
    const runtime = runtimeFactory();
    runtime.apply({ theme: 'rose-red' });
    const style = getThemeStyle();
    runtime.apply({ theme: 'magenta-violet' });

    expect(getThemeStyle()).toBe(style);
    expect(style?.textContent).toContain('--mat-sys-primary: #ffabf3');
    expect(style?.textContent).toContain('color-scheme: dark');
    expect(style?.textContent).not.toContain('--mat-sys-primary: #ba005c');
  });
});

describe('Angular Material 语言切换', () => {
  function createHost(withAdapter = true) {
    const injector = Injector.create({
      providers: [
        MatPaginatorIntl,
        MatDatepickerIntl,
        MatStepperIntl,
        { provide: TIMEPICKER_LABEL, useValue: signal<string | undefined>(undefined) },
        ...(withAdapter ? provideNativeDateAdapter() : []),
      ],
    });
    const runtime = runtimeFactory();
    function apply(locale?: string, theme = 'azure-blue') {
      const config = { injector, locale, theme };
      return runtime.apply(config);
    }
    return {
      apply,
      injector,
      paginator: injector.get(MatPaginatorIntl),
      datepicker: injector.get(MatDatepickerIntl),
      stepper: injector.get(MatStepperIntl),
    };
  }

  it('与 TinyNG 使用相同的语言 id，无 Angular 宿主也能读取和解析配置', () => {
    const runtime = runtimeFactory();
    expect(runtime.locales?.map(({ id }) => id)).toEqual(['zh_CN', 'en_US', 'es_US', 'fr_FR', 'pt_BR']);
    expect(runtime.apply({ theme: 'light', locale: 'fr_FR' }).locale).toEqual({ id: 'fr_FR' });
  });

  it('未传 locale 保留宿主语言，未知 id 回退中文', () => {
    const { apply, paginator, injector } = createHost();
    paginator.nextPageLabel = '宿主自定义';
    const setLocale = vi.spyOn(injector.get(DateAdapter), 'setLocale');
    expect(apply().locale).toBeUndefined();
    expect(paginator.nextPageLabel).toBe('宿主自定义');
    expect(setLocale).not.toHaveBeenCalled();

    expect(apply('unknown').locale).toEqual({ id: 'zh_CN' });
    expect(paginator.nextPageLabel).toBe('下一页');
    expect(setLocale).toHaveBeenCalledWith('zh-CN');
  });

  it('时间选择按钮的默认提示跟随宿主语言更新', () => {
    const { apply, injector } = createHost();
    const label = injector.get(TIMEPICKER_LABEL);
    apply();
    expect(label()).toBeUndefined();
    apply('zh_CN');
    expect(label()).toBe('打开时间选择器');
    apply('en_US');
    expect(label()).toBe('Open timepicker options');
  });

  it('切换语言刷新已注入的服务，重复应用同一语言或只切主题不重复通知', () => {
    const { apply, injector, paginator, datepicker, stepper } = createHost();
    const adapter = injector.get(DateAdapter);
    const notify = vi.fn();
    for (const changes of [adapter.localeChanges, paginator.changes, datepicker.changes, stepper.changes]) {
      changes.subscribe(notify);
    }

    apply('zh_CN');
    expect(adapter.getMonthNames('long')[0]).toBe('一月');
    expect(paginator.getRangeLabel(1, 10, 13)).toBe('11 – 13 / 13');
    expect(datepicker.openCalendarLabel).toBe('打开日历');
    expect(stepper.optionalLabel).toBe('可选');
    expect(notify).toHaveBeenCalledTimes(4);

    apply('zh_CN', 'rose-red');
    apply(undefined, 'cyan-orange');
    expect(notify).toHaveBeenCalledTimes(4);
    expect(paginator.nextPageLabel).toBe('下一页');

    apply('en_US');
    expect(adapter.getMonthNames('long')[0]).toBe('January');
    expect(paginator.getRangeLabel(0, 10, 0)).toBe('0 of 0');
    expect(paginator.getRangeLabel(1, 10, 13)).toBe('11 – 13 of 13');
    expect(datepicker.formatYearRangeLabel('2000', '2023')).toBe('2000 to 2023');
    expect(stepper.optionalLabel).toBe('Optional');
    expect(notify).toHaveBeenCalledTimes(8);

    apply('zh_CN');
    expect(datepicker.formatYearRangeLabel('2000', '2023')).toBe('2000 至 2023');
    expect(notify).toHaveBeenCalledTimes(12);
  });

  it.each([
    ['es_US', 'es-US', 'Página siguiente', 'Abrir calendario', 'Opcional'],
    ['fr_FR', 'fr-FR', 'Page suivante', 'Ouvrir le calendrier', 'Facultatif'],
    ['pt_BR', 'pt-BR', 'Próxima página', 'Abrir calendário', 'Opcional'],
  ])('将 %s 转为 DateAdapter 的语言标签并更新组件文案', (id, tag, next, open, optional) => {
    const { apply, injector, paginator, datepicker, stepper } = createHost();
    const setLocale = vi.spyOn(injector.get(DateAdapter), 'setLocale');
    expect(apply(id).locale).toEqual({ id });
    expect(setLocale).toHaveBeenCalledWith(tag);
    expect(paginator.nextPageLabel).toBe(next);
    expect(datepicker.openCalendarLabel).toBe(open);
    expect(stepper.optionalLabel).toBe(optional);
  });

  it('没有 DateAdapter 时仍可切换，独立宿主的服务互不影响', () => {
    const first = createHost(false);
    const second = createHost(false);
    first.apply('zh_CN');
    second.apply('zh_CN');
    expect(second.paginator.nextPageLabel).toBe('下一页');
    second.apply('en_US');
    expect(first.paginator.nextPageLabel).toBe('下一页');
    expect(second.paginator.nextPageLabel).toBe('Next page');
  });
});
