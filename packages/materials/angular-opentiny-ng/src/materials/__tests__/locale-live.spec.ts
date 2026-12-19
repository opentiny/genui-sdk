import { beforeEach, describe, expect, it, vi } from 'vitest';

const words = {
  'zh-CN': {
    tiTransfer: { available: '可选', selected: '已选', placeholder: '搜索' },
    tiList: { noDataText: '无数据', selectAll: '全选' },
  },
  'en-US': {
    tiTransfer: { available: 'Available', selected: 'Selected', placeholder: 'Search' },
    tiList: { noDataText: 'No data', selectAll: 'Select all' },
  },
};

let locale = 'zh-CN';
let translateCount = 0;

vi.mock('@opentiny/ng', () => {
  class TiBaseComponent {
    ngOnDestroy(): void {}
  }

  class TiTransferComponent extends TiBaseComponent {
    leftTitle = '';
    rightTitle = '';
    noDataText = '';
    placeholder = '';

    static ɵfac(): TiTransferComponent {
      return new TiTransferComponent();
    }

    static ɵcmp = { factory: null as unknown, onPush: true };
  }

  class TiTranslatePipe {
    static ɵpipe = { pure: true };

    transform(key: string, params?: unknown[]): string {
      translateCount += 1;
      const suffix = Array.isArray(params) ? params.join(',') : '';
      return `${key}:${locale}${suffix ? `:${suffix}` : ''}`;
    }
  }

  const TiLocale = {
    ZH_CN: 'zh-CN',
    getLocale: () => locale,
    setLocale: (value: string) => {
      locale = value;
    },
    getWords: () => words,
  };

  return { TiLocale, TiTranslatePipe, TiBaseComponent, TiTransferComponent };
});

import { TiLocale, TiTransferComponent, TiTranslatePipe } from '@opentiny/ng';
import { installTinyNgLiveLocale } from '../locale-live';

installTinyNgLiveLocale();

describe('tiny-ng live locale', () => {
  beforeEach(() => {
    translateCount = 0;
    TiLocale.setLocale('zh-CN');
  });

  it('持有的词条对象在 setLocale 后读到新语言', () => {
    const transferWords = (TiLocale as any).getLocaleWords().tiTransfer;

    expect(transferWords.available).toBe('可选');

    TiLocale.setLocale('en-US');

    expect(transferWords.available).toBe('Available');
    expect(transferWords.placeholder).toBe('Search');
  });

  it('仍等于上一语言默认值的字段会写回，用户自定义文案保留', () => {
    const component = (TiTransferComponent as any).ɵfac();
    component.leftTitle = '可选';
    component.placeholder = '自定义';

    TiLocale.setLocale('en-US');

    expect(component.leftTitle).toBe('Available');
    expect(component.placeholder).toBe('自定义');
  });

  it('tiTranslate 用参数内容比较，语言变化才重新翻译', () => {
    const pipe = new (TiTranslatePipe as any)();

    expect(pipe.transform('tiButton.ok', [1])).toBe('tiButton.ok:zh-CN:1');
    expect(pipe.transform('tiButton.ok', [1])).toBe('tiButton.ok:zh-CN:1');
    expect(translateCount).toBe(1);

    TiLocale.setLocale('en-US');

    expect(pipe.transform('tiButton.ok', [1])).toBe('tiButton.ok:en-US:1');
    expect(translateCount).toBe(2);
    expect((TiTranslatePipe as any).ɵpipe.pure).toBe(false);
  });
});
