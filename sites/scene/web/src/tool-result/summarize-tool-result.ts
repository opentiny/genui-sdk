import type { ToolResultSummary } from './types'

const getFields = (value: unknown): string[] | undefined => {
  if (Array.isArray(value)) {
    const firstObject = value.find((item) => item && typeof item === 'object' && !Array.isArray(item))
    return firstObject ? Object.keys(firstObject as Record<string, unknown>) : undefined
  }

  if (value && typeof value === 'object') {
    return Object.keys(value as Record<string, unknown>)
  }

  return undefined
}

/**
 * 生成工具结果的轻量摘要，供 LLM 引用行感知数据结构。
 * （移植自 PR #188 sites/playground/web/src/tool-result/summarize-tool-result.ts）
 */
export const summarizeToolResult = (result: unknown): ToolResultSummary => {
  if (Array.isArray(result)) {
    return {
      type: 'array',
      count: result.length,
      fields: getFields(result)
    }
  }

  return {
    type: 'object',
    fields: getFields(result)
  }
}