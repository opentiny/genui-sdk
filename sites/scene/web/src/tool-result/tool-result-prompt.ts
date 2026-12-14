/**
 * 工具结果使用规范提示词（移植自 PR #188 tool-result-prompt.ts）。
 * 通过请求体 metadata.playground.promptList 注入，演练场 server 零改动。
 */
const BT = '`'

export const TOOL_RESULT_PROMPT = [
  '## 工具结果使用规范',
  '',
  `工具调用完成后，会将工具调用结果缓存到运行时上下文，如果需要使用工具结果，可以通过 ${BT}this.callAction('getToolResult', { toolName, id })${BT} 在运行时获取调用结果。`,
  '',
  '**必须遵守：**',
  `- 如果工具调用返回的是长列表或者是大数据量，禁止在 ${BT}schemaJson.state${BT} 中内联完整工具返回数据`,
  '- 工具调用如果可以配置返回类型，请配置成json格式',
  `- 除了小数据量可以直接赋值给 ${BT}this.state${BT}，其他情况必须通过 ${BT}this.callAction('getToolResult', { toolName, id })${BT} 在运行时获取工具结果`,
  `- ${BT}id${BT} 必须使用工具返回结果中的 ${BT}id${BT} 字段原样复制，禁止编造`,
  `- 在 ${BT}methods${BT}、生命周期或事件回调中取数后，再赋值给 ${BT}this.state${BT}`,
  '',
  '示例用法：',
  BT + BT + BT + 'json',
  '{',
  '  "methods": {',
  '    "loadToolData": {',
  '      "type": "JSFunction",',
  `      "value": "function() { const data = this.callAction('getToolResult', { toolName: 'tool_call_name', id: 'call_id' }); if (data) { this.state.tableData = data; } }"`,
  '    }',
  '  },',
  '  "lifeCycles": {',
  '    "onMounted": {',
  '      "type": "JSFunction",',
  '      "value": "function() { this.loadToolData(); }"',
  '    }',
  '  }',
  '}',
  BT + BT + BT
].join('\n')

/**
 * 构造请求用 promptList：复用面板追加工具结果规范，不复用面板保持原样。
 * scene 演示始终启用内置 mock MCP，因此只需按 reuse 开关判断。
 */
export const buildPromptList = (reuse: boolean, extraPrompts: string[] = []): string[] => {
  const basePromptList = [...extraPrompts]

  if (!reuse) {
    return basePromptList
  }

  if (basePromptList.includes(TOOL_RESULT_PROMPT)) {
    return basePromptList
  }

  return [...basePromptList, TOOL_RESULT_PROMPT]
}