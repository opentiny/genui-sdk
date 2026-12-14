import type { InjectionKey } from 'vue'

export interface PaneAction {
  execute: (params: any, context?: Record<string, any>) => any
  [key: string]: unknown
}

/** 每个对话面板独立的 action 集合（左栏有 getToolResult，右栏没有） */
export const GENUI_PANE_ACTIONS: InjectionKey<Record<string, PaneAction>> = Symbol('scene-genui-pane-actions')

/** 当前对话面板标题（数据复用对话 / 无数据复用对话），供每轮统计卡片展示 */
export const GENUI_PANE_LABEL: InjectionKey<string> = Symbol('scene-genui-pane-label')