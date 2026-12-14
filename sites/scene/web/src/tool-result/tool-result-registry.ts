import { summarizeToolResult } from './summarize-tool-result'
import type { ToolResultEntry } from './types'

export type ToolResultRegistry = Map<string, ToolResultEntry>

/**
 * 创建空的工具结果注册表。
 * （移植自 PR #188 sites/playground/web/src/tool-result/tool-result-registry.ts）
 */
export const createToolResultRegistry = (): ToolResultRegistry => new Map()

/**
 * 将单条工具调用结果写入注册表。
 */
export const registerToolResult = (
  registry: ToolResultRegistry,
  entry: Omit<ToolResultEntry, 'summary'>
): void => {
  registry.set(entry.id, {
    ...entry,
    summary: summarizeToolResult(entry.result)
  })
}

/**
 * 按 tool call id 查询工具结果；toolName 不一致时返回 null。
 *
 * scene 演示增强：部分模型不会原样复制工具返回的真实 call id（例如把工具名当 id），
 * 精确匹配失败时回退到同名工具的最近一次结果，保证演示卡片始终能取到数据。
 */
export const getToolResultFromRegistry = (
  registry: ToolResultRegistry,
  toolName: string,
  id: string
): unknown | null => {
  const entry = registry.get(id)
  if (entry && entry.toolName === toolName) {
    return entry.result
  }

  let fallback: ToolResultEntry | undefined
  for (const candidate of registry.values()) {
    if (candidate.toolName === toolName) {
      fallback = candidate
    }
  }

  return fallback ? fallback.result : null
}

/**
 * 清空注册表。
 */
export const clearToolResultRegistry = (registry: ToolResultRegistry): void => {
  registry.clear()
}

interface RebuildMessage {
  role?: string
  content?: unknown
}

/**
 * 从会话消息历史重建工具结果注册表。
 * scene 的 assistant 消息 content 为渲染项数组，tool 项形如
 * { type: 'tool', id, name, status, arguments, result }。
 */
export const rebuildToolResultRegistryFromMessages = (
  registry: ToolResultRegistry,
  messages: RebuildMessage[]
): void => {
  clearToolResultRegistry(registry)

  for (const message of messages) {
    if (message.role !== 'assistant' || !Array.isArray(message.content)) {
      continue
    }

    for (const item of message.content as Array<Record<string, unknown>>) {
      if (item?.type !== 'tool' || item.status !== 'success' || typeof item.id !== 'string') {
        continue
      }

      registerToolResult(registry, {
        id: item.id,
        toolName: String(item.name || ''),
        arguments: item.arguments,
        result: item.result
      })
    }
  }
}