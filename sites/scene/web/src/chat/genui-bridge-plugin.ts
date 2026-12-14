import { PatternExtractor } from '@opentiny/genui-sdk-core'
import type { UseMessagePlugin } from '@opentiny/tiny-robot-kit'
import {
  formatToolRefContext,
  parseToolCallResult,
  registerToolResult,
  summarizeToolResult,
  type ToolResultRegistry
} from '../tool-result'
import { buildPlaygroundMetadata, buildTinygenuiMetadata, type SceneLlmConfig } from './playground-config'
import type {
  GenuiContentItem,
  GenuiMessageState,
  GenuiReasoningItem,
  GenuiSchemaCardItem,
  GenuiTextItem,
  GenuiToolItem
} from './types'

export interface GenuiBridgeOptions {
  /** 是否启用工具结果复用（左栏 true，右栏 false） */
  reuse: boolean
  registry: ToolResultRegistry
  getConfig: () => SceneLlmConfig
}

interface StreamDelta {
  reasoning_content?: string
  content?: string
  tool_calls?: Array<{ id?: string; function?: { name?: string; arguments?: string } }>
  tool_calls_result?: Array<{ id?: string; function?: { name?: string; arguments?: unknown; result?: unknown } }>
}

interface BridgeChunkContext {
  chunk: {
    usage?: { prompt_tokens?: number; completion_tokens?: number; total_tokens?: number }
    error?: { message?: string }
  }
  choice?: { delta?: StreamDelta; finish_reason?: string | null }
  currentMessage: {
    role?: string
    content?: unknown
    state?: GenuiMessageState
    [key: string]: unknown
  }
  getState: () => { messages: Array<{ role?: string; content?: unknown; state?: GenuiMessageState }> }
  requestBody?: Record<string, unknown>
}

const appendText = (items: GenuiContentItem[], text: string): void => {
  const last = items[items.length - 1]
  if (last?.type === 'text') {
    last.text += text
  } else {
    items.push({ type: 'text', text } satisfies GenuiTextItem)
  }
}

const appendReasoning = (items: GenuiContentItem[], text: string): void => {
  const last = items[items.length - 1]
  if (last?.type === 'reasoning') {
    last.text += text
  } else {
    items.push({ type: 'reasoning', text, thinking: true } satisfies GenuiReasoningItem)
  }
}

const finishReasoning = (items: GenuiContentItem[]): void => {
  const last = items[items.length - 1]
  if (last?.type === 'reasoning' && last.thinking) {
    last.thinking = false
  }
}

const appendSchemaJson = (items: GenuiContentItem[], json: string): void => {
  const last = items[items.length - 1]
  if (last?.type === 'schema-card') {
    last.content += json
  } else {
    items.push({
      type: 'schema-card',
      id: crypto.randomUUID(),
      content: json,
      isJsonComplete: false
    } satisfies GenuiSchemaCardItem)
  }
}

/** 历史回传：assistant 用 rawContent（含工具引用行），user 用纯文本 */
const projectMessagesForLlm = (
  messages: Array<{ role?: string; content?: unknown; state?: GenuiMessageState }>
): Array<{ role: string; content: string }> => {
  const projected: Array<{ role: string; content: string }> = []

  for (const message of messages) {
    if (message.role === 'user') {
      const content = typeof message.content === 'string'
        ? message.content
        : Array.isArray(message.content)
          ? (message.content as GenuiContentItem[])
              .map((item) => (item.type === 'text' ? item.text : ''))
              .join('')
          : String(message.content ?? '')
      projected.push({ role: 'user', content })
    } else if (message.role === 'assistant') {
      const rawContent = message.state?.rawContent
      if (typeof rawContent === 'string' && rawContent.trim()) {
        projected.push({ role: 'assistant', content: rawContent })
      }
    }
  }

  return projected
}

/**
 * 创建 GenUI 桥接插件：
 * - onBeforeRequest：注入 metadata.playground / metadata.tinygenui（演练场接口零改动）
 * - onCompletionChunk：解析 GenUI 流（reasoning / tool_calls / tool_calls_result / schema 围栏），
 *   复用面板按 PR #188 写注册表 + 引用行；不复用面板把完整结果写进上下文。
 *
 * 注意：需同时给 useMessageOptions.onCompletionChunk 传一个空实现，
 * 以跳过 kit 默认的 delta 合并（content 由本插件全权管理）。
 */
export const createGenuiBridgePlugin = (options: GenuiBridgeOptions): UseMessagePlugin => {
  const { reuse, registry, getConfig } = options

  let toolCallIdMap: Record<string, GenuiToolItem> = {}
  let inProcessToolCallId: string | null = null
  let extractor: PatternExtractor | null = null
  let activeItems: GenuiContentItem[] = []
  let turnStart = 0

  const handleToolCalls = (toolCalls: NonNullable<StreamDelta['tool_calls']>, items: GenuiContentItem[]): void => {
    for (const toolCall of toolCalls) {
      const id = toolCall.id
      const name = toolCall.function?.name
      const argsDelta = toolCall.function?.arguments ?? ''

      if (id) {
        inProcessToolCallId = id
        const item: GenuiToolItem = {
          type: 'tool',
          id,
          name: name || '',
          status: 'running',
          arguments: argsDelta
        }
        items.push(item)
        // 必须存回读到的响应式代理：直接改原始对象不会触发 Vue 视图更新
        toolCallIdMap[id] = items[items.length - 1] as GenuiToolItem
      } else if (inProcessToolCallId) {
        const item = toolCallIdMap[inProcessToolCallId]
        if (item) {
          item.arguments += argsDelta
        }
      }
    }
  }

  const handleToolResult = (
    toolResult: NonNullable<StreamDelta['tool_calls_result']>[number],
    items: GenuiContentItem[],
    state: GenuiMessageState
  ): void => {
    const id = toolResult.id
    if (!id) return

    const item = toolCallIdMap[id]
    if (!item) return

    const args = toolResult.function?.arguments
    const parsedResult = parseToolCallResult(toolResult.function?.result)

    item.status = 'success'
    item.arguments = typeof args === 'string' ? args : JSON.stringify(args ?? {}, null, 2)
    item.result = parsedResult

    if (reuse) {
      registerToolResult(registry, {
        id,
        toolName: item.name,
        arguments: args,
        result: parsedResult
      })
      state.rawContent = (state.rawContent || '') + formatToolRefContext(item.name, id, summarizeToolResult(parsedResult))
    } else {
      state.rawContent =
        (state.rawContent || '') +
        `工具名称：${item.name}，工具参数：${JSON.stringify(args)}，工具结果：${JSON.stringify(parsedResult)}\n\n`
    }
  }

  return {
    name: 'genui-bridge',

    onTurnStart: () => {
      toolCallIdMap = {}
      inProcessToolCallId = null
      turnStart = Date.now()
      extractor = new PatternExtractor({
        onNormalWrite: (value) => appendText(activeItems, value),
        onHandledWrite: (value) => appendSchemaJson(activeItems, value)
      })
    },

    onBeforeRequest: (context) => {
      const config = getConfig()
      const requestBody = context.requestBody as Record<string, unknown>

      requestBody.messages = projectMessagesForLlm(
        context.getState().messages as Array<{ role?: string; content?: unknown; state?: GenuiMessageState }>
      )
      requestBody.model = config.model
      requestBody.temperature = config.temperature
      requestBody.stream = true
      requestBody.metadata = {
        tinygenui: buildTinygenuiMetadata(reuse),
        playground: buildPlaygroundMetadata(config, reuse)
      }
    },

    onCompletionChunk: (context) => {
      // 注意：kit 的 Vue 适配层不会向插件转发 updateCurrentMessage，
      // 但 currentMessage 已是响应式代理，直接变更即可触发视图更新。
      const { choice, chunk, currentMessage: message } = context as unknown as BridgeChunkContext
      const delta: StreamDelta = choice?.delta ?? {}

      if (!Array.isArray(message.content)) {
        message.content = []
      }
      const items = message.content as GenuiContentItem[]
      activeItems = items

      message.state = message.state || {}
      const state = message.state
      state.rawContent = state.rawContent || ''

      if (delta.reasoning_content) {
        appendReasoning(items, delta.reasoning_content)
      }

      if (delta.tool_calls?.length) {
        finishReasoning(items)
        handleToolCalls(delta.tool_calls, items)
      }

      if (delta.tool_calls_result?.length) {
        handleToolResult(delta.tool_calls_result[0], items, state)
      }

      if (delta.content) {
        finishReasoning(items)
        state.rawContent += delta.content
        extractor?.handleContent(delta.content)
      }

      if (choice?.finish_reason && choice.finish_reason !== 'tool_calls' && chunk?.usage) {
        finishReasoning(items)
        const durationMs = Date.now() - turnStart
        state.finishInfo = {
          usage: chunk.usage,
          durationMs
        }
        const lastSchema = [...items].reverse().find((item) => item.type === 'schema-card') as
          | GenuiSchemaCardItem
          | undefined
        if (lastSchema) {
          lastSchema.isJsonComplete = true
          state.lastSchemaJson = lastSchema.content
        }
        // 每轮对话结束后内联展示本轮 token / 耗时，便于双栏逐轮对比
        items.push({
          type: 'stats',
          input: (chunk.usage.prompt_tokens ?? 0).toLocaleString('zh-CN'),
          output: (chunk.usage.completion_tokens ?? 0).toLocaleString('zh-CN'),
          duration: (durationMs / 1000).toFixed(2),
          accent: reuse ? 'green' : 'dark'
        })
      }
    },

    onTurnEnd: () => {
      extractor?.reset()
      extractor = null
    }
  }
}