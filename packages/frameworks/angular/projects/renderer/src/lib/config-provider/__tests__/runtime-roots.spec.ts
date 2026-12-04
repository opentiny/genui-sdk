import '@angular/compiler';
import {
  Component,
  provideZonelessChangeDetection,
  signal,
  ɵɵattribute,
  ɵɵdefineComponent,
  ɵɵprojection,
  type Type,
} from '@angular/core';
import { TestBed, getTestBed } from '@angular/core/testing';
import { BrowserDynamicTestingModule, platformBrowserDynamicTesting } from '@angular/platform-browser-dynamic/testing';
import { describe, expect, it, vi } from 'vitest';

// vitest 无 karma 预置环境，手动初始化 Angular TestBed
getTestBed().initTestEnvironment(BrowserDynamicTestingModule, platformBrowserDynamicTesting());

// 只用到 RENDERER_SETTINGS token；ng-packagr 产物需要 Angular Linker，mock 掉避免加载整包
vi.mock('@opentiny/tiny-schema-renderer-ng', async () => {
  const { InjectionToken: Token } = await import('@angular/core');
  return { RENDERER_SETTINGS: new Token('renderer-settings') };
});

import { GenuiConfigProvider } from '../config-provider.component';

@Component({
  selector: 'test-root-a',
  standalone: true,
  template: '<ng-content></ng-content>',
  host: { style: 'display: contents' },
})
class TestRootA {}

@Component({
  selector: 'test-root-b',
  standalone: true,
  template: '<ng-content></ng-content>',
  host: { style: 'display: contents' },
})
class TestRootB {}

const materialsAB = {
  runtimeFactory: [
    () => ({ apply: () => ({ root: TestRootA }) }),
    () => ({ apply: () => ({ root: TestRootB }) }),
  ],
};

const materialsBA = {
  runtimeFactory: [
    () => ({ apply: () => ({ root: TestRootB }) }),
    () => ({ apply: () => ({ root: TestRootA }) }),
  ],
};

@Component({
  imports: [GenuiConfigProvider],
  selector: 'test-app',
  template: `
    <genui-config-provider [materials]="materials()" [theme]="theme()">
      <div id="content">CONTENT</div>
      <input id="form-input" />
    </genui-config-provider>
  `,
})
class TestApp {
  readonly materials = signal(materialsAB);
  readonly theme = signal('purple');
}

async function createApp() {
  TestBed.configureTestingModule({ imports: [TestApp], providers: [provideZonelessChangeDetection()] });
  const fixture = TestBed.createComponent(TestApp);
  await fixture.whenStable();
  return fixture;
}

describe('GenuiConfigProvider runtime roots', () => {
  it('多个 runtimeFactory 返回的 root 按顺序多层嵌套，root 引用不变时不重建', async () => {
    const fixture = await createApp();
    const rootA = fixture.nativeElement.querySelector('test-root-a');
    const rootB = rootA?.querySelector('test-root-b');
    const contentBefore = rootB?.querySelector('#content');

    expect(rootA).toBeTruthy();
    expect(rootB).toBeTruthy();
    expect(rootB?.querySelector('#content')).toBeTruthy();
    expect(rootA?.contains(rootB!)).toBe(true);

    fixture.componentInstance.theme.set('light');
    await fixture.whenStable();

    expect(fixture.nativeElement.querySelector('test-root-a')).toBe(rootA);
    expect(rootB?.querySelector('#content')).toBe(contentBefore);

    TestBed.resetTestingModule();
  });

  it('主题切换不丢内容状态：root 引用不变即不重建，表单输入值保持', async () => {
    const fixture = await createApp();
    const input = fixture.nativeElement.querySelector('#form-input');
    input.value = 'hello genui';

    fixture.componentInstance.theme.set('light');
    await fixture.whenStable();
    fixture.componentInstance.theme.set('purple');
    await fixture.whenStable();

    expect(fixture.nativeElement.querySelector('#form-input')).toBe(input);
    expect(input.value).toBe('hello genui');

    TestBed.resetTestingModule();
  });

  it('root 列表变化时销毁旧树并按新顺序重新嵌套，内容不丢失', async () => {
    const fixture = await createApp();
    const contentBefore = fixture.nativeElement.querySelector('#content');
    expect(fixture.nativeElement.querySelector('test-root-a')).toBeTruthy();

    fixture.componentInstance.materials.set(materialsBA);
    await fixture.whenStable();

    const outer = fixture.nativeElement.querySelector('test-root-b');
    expect(outer?.querySelector('test-root-a')).toBeTruthy();
    expect(outer?.querySelector('#content')).toBeTruthy();
    expect(fixture.nativeElement.querySelector('#content')).toBe(contentBefore);

    TestBed.resetTestingModule();
  });

  it('物料闭包状态模式：root 读 factory 的 signal，apply 写入后属性自动更新（渲染器零传参）', async () => {
    const theme = signal<string | undefined>(undefined);
    const locale = signal<string | undefined>(undefined);

    class SignalRoot {
      static ɵfac: (type?: Type<SignalRoot>) => SignalRoot;
      static ɵcmp: unknown;
    }
    SignalRoot.ɵfac = (type?: Type<SignalRoot>) => new (type || SignalRoot)();
    SignalRoot.ɵcmp = ɵɵdefineComponent({
      type: SignalRoot,
      selectors: [['signal-root']],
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

    const signalMaterials = {
      runtimeFactory: [
        () => ({
          apply: (config: { theme?: string; locale?: string }) => {
            theme.set(config.theme);
            locale.set(config.locale);
            return { root: SignalRoot };
          },
        }),
      ],
    };

    @Component({
      imports: [GenuiConfigProvider],
      selector: 'signal-app',
      template: `
        <genui-config-provider [materials]="materials()" [theme]="theme()" [locale]="locale()">
          <div id="signal-content">S</div>
        </genui-config-provider>
      `,
    })
    class SignalApp {
      readonly materials = signal(signalMaterials);
      readonly theme = signal('purple');
      readonly locale = signal('en_US');
    }

    TestBed.configureTestingModule({ imports: [SignalApp], providers: [provideZonelessChangeDetection()] });
    const fixture = TestBed.createComponent(SignalApp);
    await fixture.whenStable();

    const rootEl = fixture.nativeElement.querySelector('signal-root');
    expect(rootEl?.getAttribute('data-genui-theme')).toBe('purple');
    expect(rootEl?.getAttribute('data-genui-locale')).toBe('en_US');

    fixture.componentInstance.theme.set('light');
    fixture.componentInstance.locale.set('zh_CN');
    await fixture.whenStable();
    expect(rootEl?.getAttribute('data-genui-theme')).toBe('light');
    expect(rootEl?.getAttribute('data-genui-locale')).toBe('zh_CN');

    TestBed.resetTestingModule();
  });
});
