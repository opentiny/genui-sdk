import { sseStreamToGenerator } from '@opentiny/tiny-robot-kit'
import type { ChatCompletion, MessageRequestBody } from '@opentiny/tiny-robot-kit'
import { CHAT_URL } from './playground-config'

/**
 * 自定义 responseProvider：直接请求演练场 server 的 /chat-genui（OpenAI 兼容 SSE）。
 * metadata 已由 genui-bridge 插件在 onBeforeRequest 注入。
 */
export async function* genuiResponseProvider(
  requestBody: MessageRequestBody,
  abortSignal: AbortSignal
): AsyncGenerator<ChatCompletion, void, unknown> {
  const response = await fetch(CHAT_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    signal: abortSignal,
    body: JSON.stringify(requestBody)
  })

  if (!response.ok) {
    const errorText = await response.text()
    throw new Error(`HTTP error! status: ${response.status}, details: ${errorText}`)
  }

  for await (const chunk of sseStreamToGenerator<ChatCompletion & { error?: { message?: string } }>(response, {
    signal: abortSignal
  })) {
    if (chunk?.error) {
      throw new Error(chunk.error.message || 'chat-genui stream error')
    }
    yield chunk
  }
}