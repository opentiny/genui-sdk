import { buildPromptList, getToolResultActionMetadata } from '../tool-result'

/** 演练场 server 接口地址（dev 走 vite 代理，零改动复用） */
export const CHAT_URL = import.meta.env.VITE_CHAT_URL || '/chat-genui'
export const GET_MODELS_URL = import.meta.env.VITE_GET_MODELS_URL || '/get-models'

/** 内置 mock MCP 服务地址：演练场 server 从本机连接，需绝对地址 */
export const MOCK_MCP_URL =
  import.meta.env.VITE_MOCK_MCP_URL || `${window.location.protocol}//localhost:5180/mcp`

export const MOCK_MCP_NAME = 'scene-mock-mcp'

export interface SceneLlmConfig {
  model: string
  temperature: number
}

const STORAGE_KEY = 'SCENE_LLM_CONFIG'

export const loadLlmConfig = (): SceneLlmConfig => {
  try {
    const cached = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}')
    return {
      model: typeof cached.model === 'string' ? cached.model : '',
      temperature: typeof cached.temperature === 'number' ? cached.temperature : 0.3
    }
  } catch {
    return { model: '', temperature: 0.3 }
  }
}

export const saveLlmConfig = (config: SceneLlmConfig): void => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(config))
}

/**
 * 构造 metadata.playground —— 与演练场 web 的 custom-fetch 完全同构，
 * 服务端按既有接口解析，无需任何改动。
 */
export const buildPlaygroundMetadata = (config: SceneLlmConfig, reuse: boolean): string => {
  return JSON.stringify({
    mcpServers: [{ name: MOCK_MCP_NAME, url: MOCK_MCP_URL, enabled: true }],
    framework: 'Vue',
    componentLib: 'TinyVue',
    promptList: buildPromptList(reuse),
    model: config.model,
    temperature: config.temperature,
    agents: [],
    skills: [],
    openApiTools: [],
    promptVariant: 'standard'
  })
}

/**
 * 构造 metadata.tinygenui —— 复用面板注册 getToolResult action 元数据，
 * 服务端 genPlaygroundPrompt 会把它写进系统提示词。
 */
export const buildTinygenuiMetadata = (reuse: boolean): string => {
  return JSON.stringify({
    customComponents: [],
    customSnippets: [],
    customExamples: [],
    customActions: reuse ? [getToolResultActionMetadata()] : []
  })
}