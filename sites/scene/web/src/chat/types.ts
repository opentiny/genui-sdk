/** assistant 消息的渲染内容项（存放于 message.content 数组） */

export interface GenuiTextItem {
  type: 'text'
  text: string
}

export interface GenuiReasoningItem {
  type: 'reasoning'
  text: string
  thinking: boolean
}

export interface GenuiToolItem {
  type: 'tool'
  id: string
  name: string
  status: 'running' | 'success' | 'error'
  /** 流式拼接中的原始 arguments 字符串 */
  arguments: string
  /** 工具完整返回值（tool_calls_result 下发后写入） */
  result?: unknown
}

export interface GenuiSchemaCardItem {
  type: 'schema-card'
  id: string
  /** 流式拼接中的 schema JSON 文本（可能不完整） */
  content: string
  isJsonComplete: boolean
}

/** 每轮对话结束后的内联 token / 耗时统计 */
export interface GenuiStatsItem {
  type: 'stats'
  input: string
  output: string
  duration: string
  accent: 'green' | 'dark'
}

export type GenuiContentItem =
  | GenuiTextItem
  | GenuiReasoningItem
  | GenuiToolItem
  | GenuiSchemaCardItem
  | GenuiStatsItem

/** 附加在 assistant 消息 state 上的演示数据（请求历史时会被剔除） */
export interface GenuiMessageState {
  /** 面向 LLM 的原始文本（delta.content 累积 + 工具引用行），作为历史回传 */
  rawContent?: string
  /** finish chunk 携带的 usage 与耗时统计 */
  finishInfo?: {
    usage?: { prompt_tokens?: number; completion_tokens?: number; total_tokens?: number }
    durationMs?: number
  }
  /** 本轮最后一个 schema 卡片 JSON（代码对比栏展示用） */
  lastSchemaJson?: string
  [key: string]: unknown
}

export const isToolItem = (item: unknown): item is GenuiToolItem =>
  Boolean(item && typeof item === 'object' && (item as { type?: string }).type === 'tool')

export const isSchemaCardItem = (item: unknown): item is GenuiSchemaCardItem =>
  Boolean(item && typeof item === 'object' && (item as { type?: string }).type === 'schema-card')