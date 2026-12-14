/**
 * 内置 mock MCP 服务（Streamable HTTP，无状态）。
 *
 * 演示用的「车票查询」工具固定返回同一份 mock 数据，
 * 演练场 server 通过标准 MCP 协议连接它，无需任何改动。
 * 端点：http://localhost:5180/mcp（dev 与 preview 均可用）。
 */
import type { IncomingMessage, ServerResponse } from 'node:http'
import type { Plugin, PreviewServer, ViteDevServer } from 'vite'
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js'
import { z } from 'zod'

export const MOCK_TOOL_NAME = 'query_train_tickets'

interface TrainTicket {
  trainNo: string
  fromStation: string
  toStation: string
  departTime: string
  arriveTime: string
  duration: string
  businessSeatLeft: number
  firstSeatLeft: number
  secondSeatLeft: number
  secondSeatPrice: number
}

/** 固定 mock 数据：广州南 → 长沙南 高铁余票（演示用，非真实数据） */
const BASE_TRAINS: TrainTicket[] = [
  { trainNo: 'G1554', fromStation: '广州南', toStation: '长沙南', departTime: '06:18', arriveTime: '09:03', duration: '2小时45分', businessSeatLeft: 8, firstSeatLeft: 42, secondSeatLeft: 512, secondSeatPrice: 314 },
  { trainNo: 'G6102', fromStation: '广州南', toStation: '长沙南', departTime: '06:42', arriveTime: '09:21', duration: '2小时39分', businessSeatLeft: 5, firstSeatLeft: 30, secondSeatLeft: 486, secondSeatPrice: 314 },
  { trainNo: 'G1556', fromStation: '广州南', toStation: '长沙南', departTime: '07:05', arriveTime: '09:48', duration: '2小时43分', businessSeatLeft: 10, firstSeatLeft: 55, secondSeatLeft: 623, secondSeatPrice: 314 },
  { trainNo: 'G6104', fromStation: '广州南', toStation: '长沙南', departTime: '07:32', arriveTime: '10:12', duration: '2小时40分', businessSeatLeft: 3, firstSeatLeft: 21, secondSeatLeft: 398, secondSeatPrice: 314 },
  { trainNo: 'G1558', fromStation: '广州南', toStation: '长沙南', departTime: '08:01', arriveTime: '10:36', duration: '2小时35分', businessSeatLeft: 12, firstSeatLeft: 64, secondSeatLeft: 701, secondSeatPrice: 314 },
  { trainNo: 'G6106', fromStation: '广州南', toStation: '长沙南', departTime: '08:24', arriveTime: '11:02', duration: '2小时38分', businessSeatLeft: 6, firstSeatLeft: 38, secondSeatLeft: 455, secondSeatPrice: 314 },
  { trainNo: 'G1560', fromStation: '广州南', toStation: '长沙南', departTime: '08:47', arriveTime: '11:29', duration: '2小时42分', businessSeatLeft: 9, firstSeatLeft: 47, secondSeatLeft: 530, secondSeatPrice: 314 },
  { trainNo: 'G6108', fromStation: '广州南', toStation: '长沙南', departTime: '09:15', arriveTime: '11:58', duration: '2小时43分', businessSeatLeft: 4, firstSeatLeft: 26, secondSeatLeft: 372, secondSeatPrice: 314 },
  { trainNo: 'G1562', fromStation: '广州南', toStation: '长沙南', departTime: '09:40', arriveTime: '12:20', duration: '2小时40分', businessSeatLeft: 11, firstSeatLeft: 58, secondSeatLeft: 648, secondSeatPrice: 314 },
  { trainNo: 'G6110', fromStation: '广州南', toStation: '长沙南', departTime: '10:08', arriveTime: '12:51', duration: '2小时43分', businessSeatLeft: 7, firstSeatLeft: 33, secondSeatLeft: 419, secondSeatPrice: 314 },
  { trainNo: 'G1564', fromStation: '广州南', toStation: '长沙南', departTime: '10:36', arriveTime: '13:15', duration: '2小时39分', businessSeatLeft: 2, firstSeatLeft: 18, secondSeatLeft: 306, secondSeatPrice: 314 },
  { trainNo: 'G6112', fromStation: '广州南', toStation: '长沙南', departTime: '11:02', arriveTime: '13:44', duration: '2小时42分', businessSeatLeft: 13, firstSeatLeft: 70, secondSeatLeft: 752, secondSeatPrice: 314 },
  { trainNo: 'G1566', fromStation: '广州南', toStation: '长沙南', departTime: '11:35', arriveTime: '14:18', duration: '2小时43分', businessSeatLeft: 6, firstSeatLeft: 41, secondSeatLeft: 489, secondSeatPrice: 314 },
  { trainNo: 'G6114', fromStation: '广州南', toStation: '长沙南', departTime: '12:06', arriveTime: '14:47', duration: '2小时41分', businessSeatLeft: 8, firstSeatLeft: 49, secondSeatLeft: 561, secondSeatPrice: 314 },
  { trainNo: 'G1568', fromStation: '广州南', toStation: '长沙南', departTime: '12:40', arriveTime: '15:22', duration: '2小时42分', businessSeatLeft: 5, firstSeatLeft: 29, secondSeatLeft: 384, secondSeatPrice: 314 },
  { trainNo: 'G6116', fromStation: '广州南', toStation: '长沙南', departTime: '13:12', arriveTime: '15:55', duration: '2小时43分', businessSeatLeft: 10, firstSeatLeft: 52, secondSeatLeft: 607, secondSeatPrice: 314 }
]

const pad2 = (n: number): string => String(n).padStart(2, '0')
const fmtTime = (mins: number): string => `${pad2(Math.floor(mins / 60) % 24)}:${pad2(mins % 60)}`
const fmtDuration = (mins: number): string => `${Math.floor(mins / 60)}小时${pad2(mins % 60)}分`

/** 追加 104 条确定性生成的车次，凑满 120 条，放大复用 / 不复用的数据量差异 */
const EXTRA_TRAINS: TrainTicket[] = Array.from({ length: 104 }, (_, i) => {
  const departMin = 378 + (i + 16) * 8
  const durMin = 150 + (i % 6) * 5
  const trainNo = i % 2 === 0 ? `G${1570 + (i / 2) * 2}` : `G${6118 + ((i - 1) / 2) * 2}`
  return {
    trainNo,
    fromStation: '广州南',
    toStation: '长沙南',
    departTime: fmtTime(departMin),
    arriveTime: fmtTime(departMin + durMin),
    duration: fmtDuration(durMin),
    businessSeatLeft: (i * 7) % 15,
    firstSeatLeft: (i * 13) % 80,
    secondSeatLeft: 200 + ((i * 37) % 600),
    secondSeatPrice: [314, 301, 328][i % 3]
  }
})

const MOCK_TRAINS: TrainTicket[] = [...BASE_TRAINS, ...EXTRA_TRAINS]

function createMockMcpServer(): McpServer {
  const server = new McpServer({ name: 'scene-mock-mcp', version: '1.0.0' })

  server.registerTool(
    MOCK_TOOL_NAME,
    {
      title: '车票查询',
      description:
        '查询指定日期从出发站到到达站的高铁车次、时刻与余票信息，返回 JSON 数据（演示环境固定返回广州南→长沙南的 mock 数据）。',
      inputSchema: {
        from: z.string().describe('出发站，例如：广州南'),
        to: z.string().describe('到达站，例如：长沙南'),
        date: z.string().describe('查询日期，格式 YYYY-MM-DD')
      }
    },
    async ({ from, to, date }) => {
      const result = {
        query: { from, to, date },
        total: MOCK_TRAINS.length,
        remark: '演示环境固定 mock 数据，购票前请以 12306 为准',
        trains: MOCK_TRAINS
      }
      return {
        content: [{ type: 'text', text: JSON.stringify(result) }]
      }
    }
  )

  return server
}

async function readJsonBody(req: IncomingMessage): Promise<unknown> {
  const chunks: Buffer[] = []
  for await (const chunk of req) {
    chunks.push(chunk as Buffer)
  }
  const raw = Buffer.concat(chunks as unknown as Uint8Array[]).toString('utf-8')
  return raw ? JSON.parse(raw) : undefined
}

async function handleMcpRequest(req: IncomingMessage, res: ServerResponse): Promise<void> {
  if (req.method !== 'POST') {
    res.writeHead(405, { 'Content-Type': 'application/json' }).end(
      JSON.stringify({ jsonrpc: '2.0', error: { code: -32000, message: 'Method not allowed.' }, id: null })
    )
    return
  }

  const server = createMockMcpServer()
  const transport = new StreamableHTTPServerTransport({
    sessionIdGenerator: undefined,
    enableJsonResponse: true
  })

  res.on('close', () => {
    void transport.close()
    void server.close()
  })

  try {
    const body = await readJsonBody(req)
    await server.connect(transport)
    await transport.handleRequest(req, res, body)
  } catch (error) {
    console.error('[scene-mock-mcp] handle request failed:', error)
    if (!res.headersSent) {
      res.writeHead(500, { 'Content-Type': 'application/json' }).end(
        JSON.stringify({ jsonrpc: '2.0', error: { code: -32603, message: 'Internal server error' }, id: null })
      )
    }
  }
}

function mcpMiddleware(req: IncomingMessage, res: ServerResponse, next: (err?: unknown) => void): void {
  const pathname = (req.url ?? '').split('?')[0]
  if (pathname !== '/mcp') {
    next()
    return
  }
  void handleMcpRequest(req, res)
}

export function mockMcpPlugin(): Plugin {
  return {
    name: 'scene-mock-mcp',
    configureServer(server: ViteDevServer) {
      server.middlewares.use(mcpMiddleware)
    },
    configurePreviewServer(server: PreviewServer) {
      server.middlewares.use(mcpMiddleware)
    }
  }
}