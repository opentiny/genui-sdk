const DOCS_BASE = (import.meta.env.VITE_GENUI_DOCS_BASE || 'https://docs.opentiny.design/genui-sdk').replace(/\/$/, '')
const PLAYGROUND_HREF = import.meta.env.VITE_GENUI_PLAYGROUND_HREF

export const linkMap = {
  docs: DOCS_BASE,
  /** 演练场：优先使用部署时注入的地址，未注入时回落到文档站点，避免出现死链 */
  playground: PLAYGROUND_HREF ? `${PLAYGROUND_HREF}#/chat` : DOCS_BASE
}

export function openLink(url: string) {
  window.open(url, '_blank', 'noopener,noreferrer')
}
