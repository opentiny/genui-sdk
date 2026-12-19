import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { Empty } from 'antd';
import dayjs from 'dayjs';
import { renderToStaticMarkup } from 'react-dom/server';
import type { ComponentType, ReactNode } from 'react';
import { runtimeFactory } from '../src/materials/runtime-factory';
type RuntimeRootComponent = ComponentType<{ children?: ReactNode }>;
// dayjs 的 locale 是模块级全局状态，测试间需要复位，避免用例相互污染。
beforeEach(() => {
  dayjs.locale('en');
});
afterEach(() => {
  dayjs.locale('en');
});
describe('react-antd runtimeFactory', () => {
  it('声明支持的主题与语言', () => {
    const runtime = runtimeFactory();
    expect(runtime.themes?.map((item) => item.id)).toEqual(['light', 'dark']);
    expect(runtime.locales?.map((item) => item.id)).toEqual(['zh_CN', 'en_US', 'es_ES', 'fr_FR', 'pt_BR']);
  });
  it('apply 解析主题：light / dark / 未知 id 回退系统深浅色', () => {
    const runtime = runtimeFactory();
    expect(runtime.apply({ theme: 'light' }).theme).toEqual({ id: 'light', colorScheme: 'light' });
    expect(runtime.apply({ theme: 'dark' }).theme).toEqual({ id: 'dark', colorScheme: 'dark' });
    // 未声明的主题 id：回退系统深浅色（node 环境无 matchMedia，固定 light）。
    expect(runtime.apply({ theme: 'unknown' }).theme).toEqual({ id: 'light', colorScheme: 'light' });
  });
  it('apply 解析语言：显式 id 命中，未声明的 id 回退列表第一项', () => {
    const runtime = runtimeFactory();
    expect(runtime.apply({ theme: 'light', locale: 'en_US' }).locale).toMatchObject({ id: 'en_US' });
    expect(runtime.apply({ theme: 'light', locale: 'ja_JP' }).locale).toMatchObject({ id: 'zh_CN' });
    expect(runtime.apply({ theme: 'light' }).locale).toMatchObject({ id: 'zh_CN' });
  });
  it('root 引用在多次 apply 后保持稳定', () => {
    const runtime = runtimeFactory();
    const first = runtime.apply({ theme: 'light' }).root;
    const second = runtime.apply({ theme: 'dark', locale: 'en_US' }).root;
    expect(first).toBe(second);
  });
  it('显式传入 locale 时同步 dayjs 全局语言（日期面板文案）', () => {
    const runtime = runtimeFactory();
    runtime.apply({ theme: 'light', locale: 'zh_CN' });
    expect(dayjs().locale()).toBe('zh-cn');
    expect(dayjs('2026-11-30').format('dddd')).toBe('星期一');
    runtime.apply({ theme: 'light', locale: 'en_US' });
    expect(dayjs().locale()).toBe('en');
    expect(dayjs('2026-11-30').format('dddd')).toBe('Monday');
    runtime.apply({ theme: 'light', locale: 'pt_BR' });
    expect(dayjs().locale()).toBe('pt-br');
  });
  it('未显式传入 locale 时不改动宿主 dayjs 语言', () => {
    // 宿主应用已经切换过 dayjs 语言（fr 由物料包注册，模拟宿主自行注册的场景）。
    dayjs.locale('fr');
    const runtime = runtimeFactory();
    runtime.apply({ theme: 'light' });
    expect(dayjs().locale()).toBe('fr');
  });
  it('显式传入未声明的 locale 时按回退语言同步 dayjs', () => {
    dayjs.locale('fr');
    const runtime = runtimeFactory();
    // ja_JP 未声明：ConfigProvider 文案回退 zh_CN，dayjs 同步到生效语言 zh-cn。
    runtime.apply({ theme: 'light', locale: 'ja_JP' });
    expect(dayjs().locale()).toBe('zh-cn');
  });
  it('root 内 ConfigProvider 的文案语言随 apply 更新', () => {
    const runtime = runtimeFactory();
    const RuntimeRoot = runtime.apply({ theme: 'light', locale: 'zh_CN' }).root as RuntimeRootComponent;
    const zhHtml = renderToStaticMarkup(
      <RuntimeRoot>
        <Empty />
      </RuntimeRoot>,
    );
    expect(zhHtml).toContain('暂无数据');
    runtime.apply({ theme: 'light', locale: 'en_US' });
    const enHtml = renderToStaticMarkup(
      <RuntimeRoot>
        <Empty />
      </RuntimeRoot>,
    );
    expect(enHtml).toContain('No data');
  });
});