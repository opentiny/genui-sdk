/**
 * 解析工具调用结果（移植自 PR #188 服务端 compact-tool-result.ts 的解析逻辑）。
 *
 * PR #188 在演练场 server 内完成 MCP content → 业务数据的解析；
 * scene 不改演练场，因此在客户端对 SSE 下发的原始结果做同样的解析。
 */

const isMcpContentBlock = (value: unknown): value is Record<string, unknown> =>
  Boolean(value && typeof value === 'object' && !Array.isArray(value) && 'type' in value)

const isMcpContentResult = (result: unknown): result is unknown[] =>
  Array.isArray(result) && result.length > 0 && result.every(isMcpContentBlock)

const parseMCPToolCallResultContent = (mcpResultItem: { type?: string; text?: string }): unknown => {
  const content = mcpResultItem?.text ?? ''
  if (!content) {
    return content
  }

  try {
    return JSON.parse(content)
  } catch {
    return content
  }
}

/**
 * MCP content 先提取 text 再尝试 JSON 解析，其余原样返回。
 */
export const parseToolCallResult = (result: unknown): unknown => {
  if (isMcpContentResult(result)) {
    if (result.length === 1) {
      return parseMCPToolCallResultContent(result[0] as { type?: string; text?: string })
    }

    return result
      .map((item) => parseMCPToolCallResultContent(item as { type?: string; text?: string }))
      .reduce<Record<string, unknown>>((acc, item, index) => {
        acc[`result_${index + 1}`] = item
        return acc
      }, {})
  }

  return result
}