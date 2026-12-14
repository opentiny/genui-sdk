import { computed, watch } from 'vue'
import { useChatRuntime, useChatRuntimeAdapter, type ChatRuntimeActionErrorPayload } from '@opentiny/tiny-robot-chat'
import type { ConversationStorageStrategy } from '@opentiny/tiny-robot-kit'
import { createGetToolResultAction, createToolResultRegistry, rebuildToolResultRegistryFromMessages } from '../tool-result'
import { createGenuiBridgePlugin } from './genui-bridge-plugin'
import { genuiResponseProvider } from './genui-response-provider'
import type { SceneLlmConfig } from './playground-config'
import type { GenuiMessageState } from './types'

/** 演示会话仅保存在内存中，双栏各自独立，互不串扰 */
const createMemoryStorage = (): ConversationStorageStrategy => ({
  loadConversations: () => [],
  loadMessages: () => [],
  saveConversation: () => {},
  saveMessages: () => {}
})

export interface GenuiPaneStats {
  input: string
  output: string
  duration: string
}

const formatNumber = (value?: number): string => (typeof value === 'number' ? value.toLocaleString('en-US') : '—')

export const useGenuiChat = (reuse: boolean, getConfig: () => SceneLlmConfig) => {
  const registry = createToolResultRegistry()
  const getToolResultAction = createGetToolResultAction(registry)

  const runtime = useChatRuntime({
    conversation: {
      storage: createMemoryStorage(),
      useMessageOptions: {
        responseProvider: genuiResponseProvider,
        // 跳过 kit 默认 delta 合并，content 由 genui-bridge 插件全权管理
        onCompletionChunk: () => {},
        plugins: [
          { name: 'length', disabled: true },
          { name: 'thinking', disabled: true },
          createGenuiBridgePlugin({ reuse, registry, getConfig })
        ]
      }
    }
  })

  const onActionError = (payload: ChatRuntimeActionErrorPayload) => {
    console.error('[scene] chat runtime action error:', payload.action, payload.error)
  }

  const adapter = useChatRuntimeAdapter({ runtime, onActionError })

  const messages = computed(() => runtime.activeConversation.value?.messages ?? [])

  // 会话切换 / 初始化时从历史消息重建注册表（对应 PR #188 use-tool-result-registry）
  watch(
    () => runtime.activeConversation.value?.id,
    () => {
      rebuildToolResultRegistryFromMessages(registry, messages.value as Array<{ role?: string; content?: unknown }>)
    },
    { immediate: true }
  )

  const lastAssistantState = computed<GenuiMessageState | undefined>(() => {
    const list = messages.value
    for (let i = list.length - 1; i >= 0; i--) {
      if (list[i].role === 'assistant') {
        return list[i].state as GenuiMessageState | undefined
      }
    }
    return undefined
  })

  const stats = computed<GenuiPaneStats>(() => {
    const info = lastAssistantState.value?.finishInfo
    return {
      input: formatNumber(info?.usage?.prompt_tokens),
      output: formatNumber(info?.usage?.completion_tokens),
      duration: typeof info?.durationMs === 'number' ? (info.durationMs / 1000).toFixed(2) : '—'
    }
  })

  const lastSchemaJson = computed(() => lastAssistantState.value?.lastSchemaJson || '')

  const isProcessing = computed(() => runtime.activeConversation.value?.requestState === 'processing')

  const ensureConversation = async () => {
    if (!runtime.activeConversation.value) {
      await runtime.actions.createConversation({ title: reuse ? '数据复用对话' : '无数据复用对话' })
    }
  }

  const send = async (text: string) => {
    await ensureConversation()
    await runtime.actions.send({ text })
  }

  const abort = async () => {
    await runtime.actions.abort?.()
  }

  const reset = async () => {
    await ensureConversation()
    await runtime.actions.clearActiveConversation()
    registry.clear()
  }

  return {
    reuse,
    runtime,
    data: adapter.data,
    messages,
    registry,
    getToolResultAction,
    stats,
    lastSchemaJson,
    isProcessing,
    send,
    abort,
    reset,
    ensureConversation
  }
}

export type GenuiChatController = ReturnType<typeof useGenuiChat>