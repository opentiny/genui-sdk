import { GET_MODELS_URL } from '../chat/playground-config'

export interface ModelInfo {
  name: string
  features?: Record<string, unknown>
  context_window?: number
}

/** 获取演练场 server 的模型列表（接口零改动复用） */
export async function getModels(): Promise<ModelInfo[]> {
  const response = await fetch(GET_MODELS_URL)
  if (!response.ok) {
    throw new Error(`获取模型列表失败: ${response.statusText}`)
  }
  return response.json()
}