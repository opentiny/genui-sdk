export interface ScenarioTable {
  columns: string[]
  rows: string[][]
}

export interface PaneStats {
  input: string
  output: string
  duration: string
}

export interface ScenarioPane {
  /** 对话栏标题：数据复用对话 / 无数据复用对话 */
  label: string
  /** 代码栏标题：复用工具调用Json / 无复用工具调用Json */
  codeTitle: string
  tone: 'green' | 'red'
  stats: PaneStats
  statsAccent: 'green' | 'dark'
  code: string[]
}

export interface Scenario {
  id: string
  title: string
  navDesc: string
  cardTitle: string
  cardDesc: string
  intro: string
  tech: string
  comparePoint: string
  query: string
  tool: { status: string; name: string; suffix: string }
  toolParams: string
  thinking: string
  result: { title: string; paragraph: string; table: ScenarioTable }
  panes: [ScenarioPane, ScenarioPane]
}

const JAVA_REUSE: string[] = [
  'private static void testPool() {',
  '  String pwd = System.getenv("EXAMPLE_PASSWORD_ENV");',
  '    JedisPool pool = new JedisPool(new GenericObjectPoolConfig(), "172.xx.xx.xx", 6379,"172.xx.xx.xx",',
  '  6379, "172.xx.xx.xx", 6379, 2000, "172.xx.xx...',
  'private static void testPool() {',
  '  String pwd = System.getenv("EXAMPLE_PASSWORD_ENV");',
  '    JedisPool pool = new JedisPool(new GenericObjectPoolConfig(), "172.xx.xx.xx", 6379,"172.xx.xx.xx",'
]

const JAVA_NO_REUSE: string[] = [
  ...JAVA_REUSE,
  '6379, "172.xx.xx.xx", 6379, 2000, "172.xx.xx...',
  '  Jedis jedis = pool.getResource();',
  '  try {',
  '    System.out.println(jedis.hgetAll("676296"));',
  '    System.out.println(jedis.set("key1", "value1"));',
  '    private static void testPool() {',
  '      String pwd = System.getenv("EXAMPLE_PASSWORD_ENV");',
  '      JedisPool pool = new JedisPool(new GenericObjectPoolConfig(), "172.xx.xx.xx", 6379,"172.xx.xx.xx",',
  '  6379, "172.xx.xx.xx", 6379, 2000, "172.xx.xx...',
  '  private static void testPool() {'
]

export const cases: Scenario[] = [
  {
    id: 'tool-call-reuse',
    title: '复用工具调用结果',
    navDesc: '同一份数据在多轮对话里被反复请求时，复用已拿到的工具结果，省掉重复请求与重复推理。',
    cardTitle: '复用工具调用结果',
    cardDesc: '复用已获取的工具调用结果，把重复请求与重复推理一起省掉，看清楚 Token 与耗时的真实差距。',
    intro:
      '同一会话里连续追问同一份数据时，模型往往会把相同的工具再调用一遍：一次网络请求、一次结果解析、一次上下文注入。把首次调用的结构化结果缓存下来直接复用，可以同时压缩输入 Token 与端到端耗时，同时保持多轮对话的连贯性。',
    tech:
      '在工具调用层拦截参数完全相同的重复调用，命中缓存后把上一次的 return 结果直接注入当前轮次的上下文，并在消息元数据里写入 dataReused 标记，前端据此展示“数据复用”标识。',
    comparePoint:
      '左侧从第二轮起不再重复请求工具，重复调用、重复解析与重复推理都被省去，输入 Token 明显低于右侧；两侧答案质量保持一致，差异只在于“是否重复获取同一份数据”。',
    query: '查询明天广州到长沙的高铁票',
    tool: { status: '已调用', name: '车票查询', suffix: '工具' },
    toolParams: '{ "from": "广州", "to": "长沙", "date": "2026-10-29" }',
    thinking:
      '用户问的是“明天”的车票，先按 2026-10-29 解析日期；查询只取前 16 趟，按出发时间升序返回，并把 12306 的实时余票口径写进回答。',
    result: {
      title: '广州→ 长沙 高铁余票查询',
      paragraph:
        '查询日期：2026-10-28（星期三） 车型：高铁G 字头共 153 趟符合条件的车次（下列为按出发时间排序的前16 趟)余票数据获取于北京时间 09:53:38， 购票前请以 12306 为准。',
      table: {
        columns: ['序号', '车次', '出发站', '到达站', '出发时间', '到达时间'],
        rows: [
          ['1', 'G1554', '广州南', '长沙南', '06:18', '09:03'],
          ['2', 'G6102', '广州南', '长沙南', '06:42', '09:21'],
          ['3', 'G1556', '广州南', '长沙南', '07:05', '09:48'],
          ['4', 'G6104', '广州南', '长沙南', '07:32', '10:12'],
          ['5', 'G1558', '广州南', '长沙南', '08:01', '10:36'],
          ['6', 'G6106', '广州南', '长沙南', '08:24', '11:02']
        ]
      }
    },
    panes: [
      {
        label: '数据复用对话',
        codeTitle: '复用工具调用Json',
        tone: 'green',
        stats: { input: '1,845', output: '1,320', duration: '6.42' },
        statsAccent: 'green',
        code: JAVA_REUSE
      },
      {
        label: '无数据复用对话',
        codeTitle: '无复用工具调用Json',
        tone: 'red',
        stats: { input: '3,690', output: '2,640', duration: '12.84' },
        statsAccent: 'dark',
        code: JAVA_NO_REUSE
      }
    ]
  },
  {
    id: 'ui-fragment',
    title: 'UI片段复用',
    navDesc: '把高频出现的卡片、表格、行程条沉淀成 UI 片段，模型只负责填充数据与装配。',
    cardTitle: 'UI片段复用',
    cardDesc: '回答里反复出现的卡片结构沉淀为片段，模型只输出片段名与数据，结构更稳、首字更快。',
    intro:
      '对话里大量回答其实是同一类卡片的重复拼装：订单行、商品卡、行程条。把这些高频结构沉淀成可复用的 UI 片段，模型只需要输出“片段名 + 数据”，渲染层负责装配，既避免结构漂移，也换来更稳的视觉一致性与更低的 Token 消耗。',
    tech:
      '片段以 schema 形式注册进物料库，模型输出 { component: "OrderRow", props: {...} } 即可命中片段；渲染器负责 props 校验、默认值补全与事件回填，片段内部的布局、间距与主题跟随宿主页面。',
    comparePoint:
      '左侧由片段装配，字段顺序与样式稳定、首字延迟更低；右侧让模型逐字段生成结构，样式与字段顺序会随上下文漂移，Token 也更高。',
    query: '帮我看看这个订单现在到哪了',
    tool: { status: '已调用', name: '订单查询', suffix: '工具' },
    toolParams: '{ "orderId": "SF2039847561" }',
    thinking:
      '用户只给了订单号，先按订单号查物流轨迹；轨迹较长，只返回最近 6 条，并把预计送达时间单独抽出来放在结论里。',
    result: {
      title: '订单 SF2039847561 物流进度',
      paragraph:
        '运单于 2026-10-26 20:14 由广州仓发出，当前在武汉转运中心完成分拣，预计 10-29 18:00 前送达。以下为最近 6 条轨迹，时间均为北京时间。',
      table: {
        columns: ['序号', '时间', '节点', '地点', '状态'],
        rows: [
          ['1', '10-26 20:14', '已揽收', '广州仓', '已发出'],
          ['2', '10-27 02:31', '运输中', '广州 → 武汉', '在途'],
          ['3', '10-27 18:02', '到达转运中心', '武汉转运中心', '在途'],
          ['4', '10-28 06:45', '分拣完成', '武汉转运中心', '在途'],
          ['5', '10-28 09:20', '派送中', '长沙雨花站', '派送'],
          ['6', '10-28 14:05', '待签收', '长沙雨花站', '派送']
        ]
      }
    },
    panes: [
      {
        label: '片段复用对话',
        codeTitle: '复用UI片段Json',
        tone: 'green',
        stats: { input: '1,624', output: '1,102', duration: '6.32' },
        statsAccent: 'green',
        code: [
          '{',
          '  "component": "OrderRow",',
          '  "source": "fragment://order-row@1.4",',
          '  "props": { "orderId": "SF2039847561", "status": "运输中" },',
          '  "reused": true',
          '}'
        ]
      },
      {
        label: '无片段复用对话',
        codeTitle: '逐字段生成Json',
        tone: 'red',
        stats: { input: '2,480', output: '1,845', duration: '9.14' },
        statsAccent: 'dark',
        code: [
          '{',
          '  "component": "OrderRow",',
          '  "props": {',
          '    "orderId": "SF2039847561",',
          '    "status": "运输中",',
          '    "timeline": [ 6 items ],',
          '    "style": { "gap": 12, "radius": 12 },',
          '    "empty": "暂无轨迹"',
          '  },',
          '  "reused": false',
          '}'
        ]
      }
    ]
  },
  {
    id: 'block-app',
    title: '区块应用',
    navDesc: '整块区域（指标 + 图表 + 结论）作为单元交付，直接落位到业务页面的既有区块。',
    cardTitle: '区块应用',
    cardDesc: '对话直接落位到业务页面已有的区块里，口径与视觉沿用页面，无需为新场景改造布局。',
    intro:
      '当回答需要嵌进已有业务页面时，逐个字段拼 UI 的成本很高，口径、样式、响应式规则都要重新对齐。区块级复用把“指标 + 图表 + 结论”作为单元交付，模型只决定用哪个区块、喂什么数据，页面无需为新场景改造布局。',
    tech:
      '区块以“布局容器 + 数据契约”描述，模型输出区块 id 与数据载荷；宿主按契约注入数据，复用既有的图表、指标卡等业务组件，样式与响应式规则完全沿用页面。',
    comparePoint:
      '左侧复用既有区块，指标口径与视觉风格与页面一致；右侧从零生成，需要额外的口径对齐与样式对齐成本，跨端表现也不稳定。',
    query: '看下上周华东区的销售情况',
    tool: { status: '已调用', name: '销售看板', suffix: '工具' },
    toolParams: '{ "region": "华东", "period": "2026-W42" }',
    thinking:
      '“上周”按自然周对齐到 2026-10-19 至 10-25；口径取含税成交额并剔除退货与取消订单，环比与上上周对齐。',
    result: {
      title: '华东区 上周销售概览',
      paragraph:
        '统计周期 2026-10-19 至 2026-10-25，口径为含税成交额，已剔除退货与取消订单；环比按自然周对齐，数据更新于 2026-10-26 08:12。',
      table: {
        columns: ['区域', '成交额', '环比', '订单量', '客单价'],
        rows: [
          ['上海', '¥1,284万', '+6.2%', '8,214', '¥1,563'],
          ['江苏', '¥986万', '+3.4%', '6,732', '¥1,465'],
          ['浙江', '¥874万', '-1.8%', '5,981', '¥1,461'],
          ['安徽', '¥412万', '+9.6%', '3,204', '¥1,286'],
          ['福建', '¥368万', '+2.1%', '2,876', '¥1,280'],
          ['华东合计', '¥3,924万', '+4.5%', '27,007', '¥1,453']
        ]
      }
    },
    panes: [
      {
        label: '区块复用对话',
        codeTitle: '复用区块Json',
        tone: 'green',
        stats: { input: '2,146', output: '1,530', duration: '7.18' },
        statsAccent: 'green',
        code: [
          '{',
          '  "block": "sales-overview@2.0",',
          '  "layout": "dashboard/2-col",',
          '  "data": { "region": "华东", "period": "2026-W42" },',
          '  "reused": true',
          '}'
        ]
      },
      {
        label: '无区块复用对话',
        codeTitle: '从零生成Json',
        tone: 'red',
        stats: { input: '3,982', output: '2,410', duration: '11.42' },
        statsAccent: 'dark',
        code: [
          '{',
          '  "type": "generated-page",',
          '  "children": [',
          '    { "type": "metric-group", "items": 3 },',
          '    { "type": "bar-chart", "series": "weekly" },',
          '    { "type": "table", "columns": 5 },',
          '    { "type": "summary", "tone": "brand" }',
          '  ],',
          '  "theme": { "brand": "#1476FF" },',
          '  "responsive": "manual"',
          '}'
        ]
      }
    ]
  },
  {
    id: 'a2ui-protocol',
    title: 'A2UI协议转换',
    navDesc: '把 A2UI 协议描述翻译成可渲染的 schema，协议与视图解耦，一套协议供多端复用。',
    cardTitle: 'A2UI协议转换',
    cardDesc: '服务端用 A2UI 描述界面意图，转换层翻译成可渲染 schema，改协议不再牵动视图代码。',
    intro:
      '后端服务按 A2UI 协议描述界面意图，前端不感知具体实现。协议转换层把 a2ui 描述翻译成渲染器可执行的 schema，一套协议可以同时供给 Web、移动端与桌面端，协议调整也不再牵动视图代码。',
    tech:
      '协议层定义组件、数据绑定、交互事件三类原语；转换器负责 schema 映射、事件回填与数据源绑定，渲染器只关心最终 schema，协议新增字段时补齐默认映射即可。',
    comparePoint:
      '左侧经由协议转换，服务端改字段时前端无需改动；右侧直接生成视图，协议一调整往往要同步修改渲染逻辑。',
    query: '用 A2UI 生成一个员工信息表单',
    tool: { status: '已调用', name: '表单协议', suffix: '工具' },
    toolParams: '{ "protocol": "a2ui/2.1", "form": "employee.create" }',
    thinking:
      '表单类需求优先走协议转换：先取协议里的字段定义与校验规则，再映射成渲染器 schema；提交动作回填成 employee.create 事件。',
    result: {
      title: '员工信息表单（A2UI 2.1）',
      paragraph:
        '协议版本 a2ui/2.1，包含 4 个字段与 1 个提交动作；校验规则由协议侧下发，提交后回传 employee.create 事件，前端不持有业务校验逻辑。',
      table: {
        columns: ['字段', '类型', '必填', '校验规则', '默认值'],
        rows: [
          ['员工姓名', 'input', '是', '2-20 个字符', '空'],
          ['工号', 'input', '是', '^[A-Z]{2}\\d{6}$', '空'],
          ['所属部门', 'select', '是', '取自组织树', '当前部门'],
          ['入职日期', 'date', '是', '不晚于今天', '今天'],
          ['提交动作', 'action', '是', '—', 'employee.create']
        ]
      }
    },
    panes: [
      {
        label: '协议转换对话',
        codeTitle: 'A2UI 转换后Json',
        tone: 'green',
        stats: { input: '1,932', output: '1,268', duration: '5.84' },
        statsAccent: 'green',
        code: [
          '{',
          '  "protocol": "a2ui/2.1",',
          '  "kind": "form",',
          '  "fields": ["name", "employeeNo", "dept", "joinDate"],',
          '  "bindings": { "dept": "org.tree()" },',
          '  "actions": [{ "id": "submit", "event": "employee.create" }],',
          '  "converted": true',
          '}'
        ]
      },
      {
        label: '直出视图对话',
        codeTitle: '直出 Schema Json',
        tone: 'red',
        stats: { input: '3,410', output: '2,536', duration: '10.27' },
        statsAccent: 'dark',
        code: [
          '{',
          '  "type": "form",',
          '  "schema": {',
          '    "fields": [',
          '      { "name": "name", "rule": "min:2,max:20" },',
          '      { "name": "employeeNo", "rule": "pattern:^[A-Z]{2}\\d{6}$" },',
          '      { "name": "dept", "rule": "org.tree()" },',
          '      { "name": "joinDate", "rule": "<=today" }',
          '    ],',
          '    "submit": { "event": "employee.create" }',
          '  },',
          '  "converted": false',
          '}'
        ]
      }
    ]
  }
]

export function findCase(id?: string): Scenario {
  return cases.find((item) => item.id === id) || cases[0]
}
