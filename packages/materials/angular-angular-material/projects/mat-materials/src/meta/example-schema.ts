import type { IExample } from '@opentiny/genui-sdk-core';
import formSchema from './examples/form.json';
import dateRangeSchema from './examples/date-range.json';
import infoCardSchema from './examples/info.json';
import infoBaseSchema from './examples/info-base.json';
import gridSchema from './examples/grid.json';
import tabsSchema from './examples/tabs.json';
import paginationSchema from './examples/pagination.json';
import pageSchema from './examples/page.json';
import treeSchema from './examples/tree.json';
import tableSchema from './examples/table.json';

export const examples = [
  { id: 'form', name: '双向绑定的表单', schema: formSchema },
  { id: 'date-range', name: '日期范围', schema: dateRangeSchema },
  { id: 'info', name: '信息展示卡片', schema: infoCardSchema },
  { id: 'info-base', name: '信息展示卡片', schema: infoBaseSchema },
  { id: 'grid', name: '表格卡片', schema: gridSchema },
  { id: 'tabs', name: 'Tabs卡片', schema: tabsSchema },
  { id: 'pagination', name: '分页列表', schema: paginationSchema },
  { id: 'page', name: '综合页面', schema: pageSchema },
  { id: 'tree', name: '树', schema: treeSchema },
  { id: 'table', name: '文本列取值函数', schema: tableSchema },
] as IExample[];
