export type TokenType = 'kw' | 'fn' | 'str' | 'num' | 'plain'

export interface Token {
  text: string
  type: TokenType
}

const KEYWORDS = new Set([
  'private',
  'public',
  'protected',
  'static',
  'void',
  'class',
  'interface',
  'new',
  'return',
  'if',
  'else',
  'for',
  'while',
  'try',
  'catch',
  'finally',
  'final',
  'const',
  'let',
  'var',
  'function',
  'import',
  'from',
  'export',
  'default',
  'await',
  'async',
  'true',
  'false',
  'null',
  'throw',
  'extends',
  'implements'
])

const TOKEN_RE = /("(?:[^"\\]|\\.)*")|(\b\d+(?:\.\d+)?\b)|([A-Za-z_$][\w$]*)|(\s+)|([^\sA-Za-z0-9_$"])/g

/** 轻量代码高亮：关键字 / 方法名 / 字符串 / 数字，四类配色与设计稿一致 */
export function tokenize(line: string): Token[] {
  const tokens: Token[] = []
  let lastIndex = 0
  let matched: RegExpExecArray | null

  TOKEN_RE.lastIndex = 0
  while ((matched = TOKEN_RE.exec(line))) {
    if (matched.index > lastIndex) {
      tokens.push({ text: line.slice(lastIndex, matched.index), type: 'plain' })
    }
    const [raw, str, num, ident] = matched
    if (str) {
      tokens.push({ text: raw, type: 'str' })
    } else if (num) {
      tokens.push({ text: raw, type: 'num' })
    } else if (ident) {
      if (KEYWORDS.has(ident)) {
        tokens.push({ text: raw, type: 'kw' })
      } else {
        const rest = line.slice(matched.index + raw.length)
        tokens.push({ text: raw, type: /^\s*\(/.test(rest) ? 'fn' : 'plain' })
      }
    } else {
      tokens.push({ text: raw, type: 'plain' })
    }
    lastIndex = matched.index + raw.length
  }

  if (lastIndex < line.length) {
    tokens.push({ text: line.slice(lastIndex), type: 'plain' })
  }
  return tokens
}
