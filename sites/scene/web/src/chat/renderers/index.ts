import { BubbleRenderers, type BubbleContentRendererMatch } from '@opentiny/tiny-robot'
import SchemaCardRenderer from './SchemaCardRenderer.vue'
import ToolItemRenderer from './ToolItemRenderer.vue'
import ReasoningItemRenderer from './ReasoningItemRenderer.vue'
import StatsItemRenderer from './StatsItemRenderer.vue'

/**
 * 完整的内容渲染器匹配表。
 * 注意：tiny-robot 1.0.1 中传入 contentRendererMatches 会整体替换默认匹配，
 * 因此 loading / text 等基础项也要一并声明。
 */
export const genuiContentRendererMatches: BubbleContentRendererMatch[] = [
  {
    find: (message) => Boolean(message.loading),
    renderer: BubbleRenderers.Loading
  },
  {
    find: (_message, content) => content.type === 'reasoning',
    renderer: ReasoningItemRenderer
  },
  {
    find: (_message, content) => content.type === 'tool',
    renderer: ToolItemRenderer
  },
  {
    find: (_message, content) => content.type === 'schema-card',
    renderer: SchemaCardRenderer
  },
  {
    find: (_message, content) => content.type === 'stats',
    renderer: StatsItemRenderer
  },
  {
    find: (_message, content) => content.type === 'text',
    renderer: BubbleRenderers.Markdown
  }
]