import type { IRendererProps } from '@opentiny/genui-sdk-react';

/**
 * 运行时配置由 GenuiConfigProvider 消费：
 * - theme：物料运行时据此切换组件库主题（如 antd 明暗算法）。
 * - locale：物料运行时据此切换组件库语言（zh_CN / en_US 等）。
 */
export type ReactHostContentProps = IRendererProps & {
  theme?: string;
  locale?: string;
};

export type ReactHostHandle = {
  updateProps: (props: ReactHostContentProps) => void;
  getRendererHandle: () => {
    getContext: () => Record<string, unknown>;
    setState: (state: Record<string, unknown>) => void;
  } | null;
  setContext: (ctx: Record<string, unknown>) => void;
};
