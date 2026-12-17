import { Request, Response } from 'express';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { type IGenPromptCustomConfig } from '@opentiny/genui-sdk-core';
import { streamText, stepCountIs } from 'ai';
import getRawBody from 'raw-body';
import { openaiCompatibleTransformChunk } from '@opentiny/genui-sdk-chat-completions';
import type { IOpenaiCompatibleChunk } from '@opentiny/genui-sdk-chat-completions';
import { generateLlmConfig, generateAiSdkTools } from './chat-genui.js';
import { buildOpenApiTools } from './openapi-tools/index.js';
import { genPlaygroundPrompt } from './gen-prompt/index.js';
import { normalizeMessagesForAiSdk } from './normalize-messages.js';
import { COMPRESS_SYSTEM_PROMPT, buildCompressMessages } from './compress-prompt.js';
import type { IPlaygroundConfig, LLMConfigParams } from './types/index.js';
import { resolveComponentLib } from './utils/resolve-component-lib.js';

type StreamTextOptions = Parameters<typeof streamText>[0];

const appendSchemaContext = (
  messages: ReturnType<typeof normalizeMessagesForAiSdk>,
  templateSchema: unknown,
) => {
  const schemaJson = JSON.stringify(templateSchema, null, 2);

  const schemaJsonContext = `
          **当前 schemaJson（这是唯一可信的 ID 来源）：**
          \`\`\`schemaJson
          ${schemaJson}
          \`\`\`
          `;
  if (messages.length > 0 && messages[messages.length - 1].role === 'user') {
    if (Array.isArray(messages[messages.length - 1].content)) {
      messages[messages.length - 1].content.push({
        type: 'text',
        text: schemaJsonContext,
      });
    } else {
      messages[messages.length - 1].content += schemaJsonContext;
    }
  } else {
    messages.push({
      role: 'user',
      content: schemaJsonContext,
    });
  }
};

const getPlaygroundConfig = (playgroundStr: string) => {
  let playgroundConfig: IPlaygroundConfig = {
    mcpServers: [],
    framework: 'Vue',
    promptList: [],
    model: '',
    temperature: 0.3,
    agents: [],
  };

  try {
    playgroundConfig = JSON.parse(playgroundStr);
  } catch (error) {
    console.error('Failed to parse playground from metadata:', error);
  }

  return {
    mcpServers: playgroundConfig.mcpServers || [],
    framework: playgroundConfig.framework || 'Vue',
    componentLib: resolveComponentLib(playgroundConfig.framework, playgroundConfig.componentLib),
    userAppendPrompt: playgroundConfig.promptList?.filter(Boolean).join('\n') || '',
    model: playgroundConfig.model || '',
    temperature: playgroundConfig.temperature || 0.3,
    openApiTools: playgroundConfig.openApiTools || [],
    promptVariant: playgroundConfig.promptVariant,
  };
};

const MAX_STEPS = 30;

/** LLM 配置转 providerOptions（provider 专属 extraBody） */
const buildProviderOptions = (
  llmConfig: Awaited<ReturnType<typeof generateLlmConfig>>,
): StreamTextOptions['providerOptions'] => {
  const { provider, extraBody } = llmConfig;
  return provider?.name && extraBody && Object.keys(extraBody).length > 0
    ? ({ [provider.name]: extraBody } as StreamTextOptions['providerOptions'])
    : undefined;
};

/** 共享 SSE 输出：连接关闭时中止生成，流式写出 openai 兼容 chunk，末尾写终止标记 */
const streamSseResponse = async (
  res: Response,
  abort: AbortController,
  options: StreamTextOptions,
  clientsMap: Awaited<ReturnType<typeof generateAiSdkTools>>['clientsMap'],
) => {
  res.on('close', async () => {
    try {
      abort.abort('/chat-genui connection closed');
    } catch (error) {
      console.error(error);
    } finally {
      for (const client of clientsMap.values()) {
        await client.close();
      }
    }
  });

  try {
    const stream = streamText(options);
    for await (const chunk of stream.fullStream as unknown as AsyncGenerator<IOpenaiCompatibleChunk>) {
      if (abort.signal.aborted) {
        break;
      }
      const newChunk = openaiCompatibleTransformChunk(chunk, { model: options.model });

      if (newChunk) {
        res.write('data: ' + JSON.stringify(newChunk) + '\n\n');
      }
    }
  } catch (error: any) {
    res.write('data: [ERROR]\n\n');
    res.end();
    return;
  }

  if (abort.signal.aborted) {
    res.write('data: [ABORTED]\n\n');
  } else {
    res.write('data: [DONE]\n\n');
  }

  res.end();
};

export const createChatTemplate = () => {
  /** 页面生成：组装工具与多步执行，流式输出 */
  const chatTemplateHandler = async (req: Request, res: Response) => {
    const abort = new AbortController();
    const body = JSON.parse(await getRawBody(req, { encoding: 'utf-8' }));
    if (process.env.CHAT_UI_REPLAY_MODE === 'true') {
      const text = await fs.readFile(
        path.join(fileURLToPath(import.meta.url), '../../chat-template-replay/replay.txt'),
        'utf-8',
      );
      const data = text.split(/\r?\n\r?\n/);
      for await (const item of data) {
        if (abort.signal.aborted) {
          res.write('data: [ABORTED]\n\n');
          res.end();
          return;
        }
        res.write(item.trim() + '\n\n');
        await new Promise((resolve) => setTimeout(resolve, 200));
      }
      res.end();
      return;
    }

    const { tinygenui: tinygenuiStr, playground: playgroundStr } = body.metadata || {};

    let tgCustomConfig: IGenPromptCustomConfig = {};

    if (tinygenuiStr) {
      try {
        tgCustomConfig = typeof tinygenuiStr === 'string' ? JSON.parse(tinygenuiStr) : {};
      } catch (error) {
        console.error('Failed to parse tinygenui from metadata:', error);
      }
    }

    const playgroundConfig = getPlaygroundConfig(playgroundStr);
    const { mcpServers, framework, componentLib, userAppendPrompt, openApiTools, promptVariant } = playgroundConfig;

    const llmConfigParams: LLMConfigParams = {
      model: playgroundConfig.model,
      temperature: playgroundConfig.temperature,
      mcpServers,
    };

    const llmConfig = await generateLlmConfig(llmConfigParams);
    const { model, temperature, prompt: customSystemPrompt, specificPrompt } = llmConfig;

    const mcp = await generateAiSdkTools(mcpServers.filter((s) => s.enabled), abort.signal);
    const clientsMap = mcp.clientsMap;
    const openApiBuiltTools = await buildOpenApiTools(openApiTools);
    const tools = { ...openApiBuiltTools, ...mcp.tools };

    const promptMode = body.templateSchema ? 'builder' : 'generate';
    const systemPrompt = [
      genPlaygroundPrompt(framework, { promptVariant, componentLib }, tgCustomConfig, {
        mode: promptMode,
        builder: { validationLevel: 'strict' },
      }),
      specificPrompt,
      customSystemPrompt,
    ]
      .filter(Boolean)
      .join('\n\n');

    const messages = normalizeMessagesForAiSdk(body.messages);
    if (promptMode === 'builder') {
      appendSchemaContext(messages, body.templateSchema);
    }

    const providerOptions = buildProviderOptions(llmConfig);

    const options: StreamTextOptions = {
      model,
      temperature,
      system: systemPrompt,
      messages: messages,
      abortSignal: abort.signal,
      tools,
      toolChoice: 'auto' as const,
      stopWhen: stepCountIs(MAX_STEPS),
      ...(providerOptions ? { providerOptions } : {}),
    } as const;

    await streamSseResponse(res, abort, options, clientsMap);
  };

  /** 会话压缩：无工具、单轮流式摘要，独立于页面生成流程 */
  const chatTemplateCompressHandler = async (req: Request, res: Response) => {
    const abort = new AbortController();
    const body = JSON.parse(await getRawBody(req, { encoding: 'utf-8' }));
    const summaryLang = typeof body.lang === 'string' && body.lang ? body.lang : 'zh_CN';

    const playgroundConfig = getPlaygroundConfig(body.metadata?.playground);
    const llmConfigParams: LLMConfigParams = {
      model: playgroundConfig.model,
      temperature: playgroundConfig.temperature,
      mcpServers: playgroundConfig.mcpServers,
    };

    const llmConfig = await generateLlmConfig(llmConfigParams);
    const { model, temperature } = llmConfig;

    let messages: Array<{ role: 'user'; content: string }>;
    try {
      messages = buildCompressMessages(body.messages, summaryLang, body.templateSchema);
    } catch (error) {
      res.status(400).json({ error: error instanceof Error ? error.message : String(error) });
      return;
    }

    const providerOptions = buildProviderOptions(llmConfig);

    const options: StreamTextOptions = {
      model,
      temperature,
      system: COMPRESS_SYSTEM_PROMPT(summaryLang),
      messages: messages,
      abortSignal: abort.signal,
      ...(providerOptions ? { providerOptions } : {}),
    } as const;

    await streamSseResponse(res, abort, options, new Map());
  };

  return { chatTemplateHandler, chatTemplateCompressHandler };
};
