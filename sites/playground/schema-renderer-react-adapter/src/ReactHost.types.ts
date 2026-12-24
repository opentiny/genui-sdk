import type { IRendererProps } from '@opentiny/genui-sdk-react';

/** theme / locale 由 GenuiConfigProvider 透传给物料运行时，切换组件库主题与语言 */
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
