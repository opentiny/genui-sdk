import { CdkCellOutlet } from '@angular/cdk/table';
import { ɵgetDirectives, type EmbeddedViewRef, type ViewContainerRef } from '@angular/core';
import {
  MatFooterRow,
  MatHeaderRow,
  MatRow,
  MatTable,
} from '@angular/material/table';

/**
 * 原因 B：动态渲染不抛错但行为错。
 * 官方假设：首次 `_render` 时 row/column def 已在；row view `rootNodes[0]` 是行宿主；
 * 单元格 stamp 用 process-wide `CdkCellOutlet.mostRecentCellOutlet`。
 * schema 时序：子节点晚到，首帧 defs 为空；NgTemplate 根是 comment；多表会串 outlet。
 *
 * 原因 F：流式时 `rowDef.columns` 仍含未注册列名，官方 `_addStickyColumnStyles`
 * `columnDefs.map(d => d.sticky)` 在 prod（不抛 unknown column）读到 undefined 崩掉。
 * 缺列时跳过本帧 sticky，且不得写回 `rowDef.columns`（否则会滤空列导致表不渲染）。
 *
 * 私有方法只挂在本子类 prototype 上，不改 MatTable.prototype。
 *
 * 原因 E：原生 table 布局。preferNativeHtmlTableHost 只改这些子类的 ɵcmp 副本。
 */
type CellOutletHost = { _viewContainer: ViewContainerRef };

type ColumnDefLike = {
  headerCell?: { template?: unknown };
  cell?: { template?: unknown };
  footerCell?: { template?: unknown };
};

type RowKind = 'header' | 'data' | 'footer';

type MatTableRenderHost = {
  _render: () => void;
  _cacheRowDefs: () => void;
  _cacheColumnDefs: () => void;
  _columnDefsByName?: {
    forEach: (fn: (col: ColumnDefLike, id: string) => void) => void;
    get: (id: string) => ColumnDefLike | undefined;
  };
  _headerRowDefs: unknown[];
  _footerRowDefs: unknown[];
  _rowDefs: unknown[];
  _headerRowDefChanged?: boolean;
  _footerRowDefChanged?: boolean;
  _getCellTemplates: (rowDef: unknown) => unknown[];
  _headerRowOutlet?: { viewContainer: ViewContainerRef };
  _footerRowOutlet?: { viewContainer: ViewContainerRef };
  _rowOutlet?: { viewContainer: ViewContainerRef };
  _changeDetectorRef: { markForCheck: () => void };
  _addStickyColumnStyles?: (rows: HTMLElement[], rowDef: unknown) => void;
  updateStickyColumnStyles?: () => void;
  updateStickyHeaderRowStyles?: () => void;
  updateStickyFooterRowStyles?: () => void;
};

type RowDefDifferHost = {
  columns?: unknown;
};

/** Caller-owned columns value. In-place push/splice must stay visible on the next sync. */
const SOURCE_COLUMNS = Symbol('genuiSourceColumns');
/** Filtered array last assigned to `columns` for rendering. Not the caller's array. */
const LAST_WRITTEN_COLUMNS = Symbol('genuiLastWrittenColumns');
const READY_COLUMNS_KEY = Symbol('genuiReadyColumnsKey');
const STAMPED_TEMPLATES = Symbol('genuiStampedTemplates');
/** Child counts last seen when deciding whether sticky must run again. */
const STICKY_SHAPE = Symbol('genuiStickyShape');
/** Missing outlet or an empty cell view container may retry, then stop. Never refilled while the miss continues. */
const STAMP_RETRY_BUDGET = 8;

const ROW_DEF_BY_VIEW = new WeakMap<object, unknown>();
const MISSING_OUTLET_RETRY = new WeakMap<object, number>();
const EMPTY_VC_RETRY = new WeakMap<object, number>();
const ROW_HOST_SELECTOR = [
  'tr[mat-header-row]',
  'tr[mat-row]',
  'tr[mat-footer-row]',
  'mat-header-row',
  'mat-row',
  'mat-footer-row',
  'tr.mat-mdc-header-row',
  'tr.mat-mdc-row',
  'tr.mat-mdc-footer-row',
].join(',');

function isRowHostElement(node: Node | null | undefined): node is HTMLElement {
  return !!node && node.nodeType === Node.ELEMENT_NODE && (node as HTMLElement).matches(ROW_HOST_SELECTOR);
}

function findRenderedRowElement(viewRef: EmbeddedViewRef<object>): HTMLElement | null {
  // Sibling rows share the outlet parent. The first row host under that parent
  // belongs to another view, so a restamp would paint every row onto the first one.
  for (const node of viewRef.rootNodes) {
    if (isRowHostElement(node)) {
      return node;
    }
    if (node?.nodeType === Node.ELEMENT_NODE) {
      const nested = (node as HTMLElement).querySelector(ROW_HOST_SELECTOR);
      if (nested) {
        return nested as HTMLElement;
      }
    }
  }
  return null;
}

function coerceColumnList(value: unknown): unknown[] {
  if (Array.isArray(value)) {
    return value;
  }
  if (value == null || value === '') {
    return [];
  }
  if (typeof value === 'string') {
    return value.split(/[\s,]+/).filter(Boolean);
  }
  return [];
}

function readyColumnIds(table: MatTableRenderHost, kind: RowKind): string[] {
  const ids: string[] = [];
  table._columnDefsByName?.forEach((col, id) => {
    const slot = kind === 'header' ? col?.headerCell : kind === 'footer' ? col?.footerCell : col?.cell;
    if (slot?.template) {
      ids.push(String(id));
    }
  });
  return ids;
}

function syncRowDefColumns(rowDef: unknown, readyIds: string[]): void {
  const def = rowDef as RowDefDifferHost & {
    [SOURCE_COLUMNS]?: unknown;
    [LAST_WRITTEN_COLUMNS]?: unknown;
  };
  // A different reference is a new binding, even when the names match.
  // The filtered array written below is not that binding: keep the caller's array
  // so a later push/splice is read on the next sync.
  if (def.columns !== def[LAST_WRITTEN_COLUMNS]) {
    def[SOURCE_COLUMNS] = def.columns;
  }
  const readySet = new Set(readyIds);
  const next = coerceColumnList(def[SOURCE_COLUMNS])
    .map(String)
    .filter((id) => readySet.has(id));
  const previous = coerceColumnList(def[LAST_WRITTEN_COLUMNS]).map(String);
  const sameRenderedColumns =
    !!def[LAST_WRITTEN_COLUMNS] &&
    previous.length === next.length &&
    previous.every((id, index) => id === next[index]);
  if (sameRenderedColumns) {
    if (def.columns !== def[LAST_WRITTEN_COLUMNS]) {
      def.columns = def[LAST_WRITTEN_COLUMNS];
    }
    return;
  }
  def.columns = next;
  def[LAST_WRITTEN_COLUMNS] = next;
}

function findCdkCellOutletOnNode(node: Node | null | undefined): CdkCellOutlet | null {
  if (!node) {
    return null;
  }
  try {
    for (const dir of ɵgetDirectives(node as Element) ?? []) {
      if (dir instanceof CdkCellOutlet) {
        return dir;
      }
    }
  } catch {
    // Comment / text nodes throw.
  }
  return null;
}

function cellOutletForRowView(view: EmbeddedViewRef<object> | null | undefined): CellOutletHost | null {
  if (!view) {
    return null;
  }
  const rowEl = findRenderedRowElement(view);
  const fromRow = findCdkCellOutletOnNode(rowEl)
    ?? (rowEl
      ? Array.from(rowEl.childNodes)
          .map((node) => findCdkCellOutletOnNode(node))
          .find((dir): dir is CdkCellOutlet => !!dir)
      : null);
  if (fromRow) {
    return fromRow as unknown as CellOutletHost;
  }
  for (const node of view.rootNodes) {
    const fromRoot = findCdkCellOutletOnNode(node);
    if (fromRoot) {
      return fromRoot as unknown as CellOutletHost;
    }
  }
  return null;
}

function stampedTemplatesMatch(
  cellOutlet: CellOutletHost & { [STAMPED_TEMPLATES]?: unknown[] },
  templates: unknown[],
): boolean {
  const prev = cellOutlet[STAMPED_TEMPLATES];
  if (!prev || prev.length !== templates.length) {
    return false;
  }
  for (let i = 0; i < templates.length; i++) {
    if (prev[i] !== templates[i]) {
      return false;
    }
  }
  return true;
}

/** @returns true while this miss may still be retried. The counter is not refilled. */
function allowCappedRetry(bucket: WeakMap<object, number>, rowView: object): boolean {
  const left = bucket.get(rowView);
  if (left === undefined) {
    bucket.set(rowView, STAMP_RETRY_BUDGET - 1);
    return true;
  }
  if (left <= 0) {
    return false;
  }
  bucket.set(rowView, left - 1);
  return true;
}

/** @returns true when cell views were cleared and created again. */
function stampCellsIntoOutlet(
  table: MatTableRenderHost,
  rowDef: unknown,
  context: object,
  cellOutlet: CellOutletHost | null,
  rowView: object,
): boolean {
  if (!cellOutlet) {
    return false;
  }
  let templates: unknown[];
  try {
    templates = table._getCellTemplates(rowDef) ?? [];
  } catch {
    return false;
  }
  const outlet = cellOutlet as CellOutletHost & { [STAMPED_TEMPLATES]?: unknown[] };
  const vc = outlet._viewContainer;
  // Descendant elements (chip, streamed schema children, text) update through the
  // cell view's own change detection. Remounting on that count never converges:
  // the fresh view is smaller, the next pass grows it, and markForCheck loops.
  if (stampedTemplatesMatch(outlet, templates) && vc.length === templates.length) {
    return false;
  }
  if (vc.length === 0 && templates.length > 0 && !allowCappedRetry(EMPTY_VC_RETRY, rowView)) {
    return false;
  }
  vc.clear();
  for (const cellTemplate of templates) {
    const cellView = vc.createEmbeddedView(cellTemplate as never, context);
    cellView.detectChanges();
  }
  outlet[STAMPED_TEMPLATES] = templates;
  if (vc.length > 0) {
    EMPTY_VC_RETRY.delete(rowView);
  }
  table._changeDetectorRef.markForCheck();
  return true;
}

/** @returns true when any row's cells were remounted. */
function restampOutletRows(
  table: MatTableRenderHost,
  outlet: { viewContainer: ViewContainerRef } | undefined,
): boolean {
  const vc = outlet?.viewContainer;
  if (!vc) {
    return false;
  }
  let stamped = false;
  for (let i = 0; i < vc.length; i++) {
    const view = vc.get(i) as EmbeddedViewRef<object> | null;
    if (!view) {
      continue;
    }
    const rowDef = ROW_DEF_BY_VIEW.get(view);
    if (!rowDef) {
      continue;
    }
    const cellOutlet = cellOutletForRowView(view);
    if (!cellOutlet) {
      allowCappedRetry(MISSING_OUTLET_RETRY, view);
      continue;
    }
    stamped = stampCellsIntoOutlet(table, rowDef, view.context as object, cellOutlet, view) || stamped;
  }
  return stamped;
}

function findRowViewByContext(
  vc: ViewContainerRef | undefined,
  context: object,
): EmbeddedViewRef<object> | null {
  if (!vc) {
    return null;
  }
  for (let i = 0; i < vc.length; i++) {
    const view = vc.get(i) as EmbeddedViewRef<object> | null;
    if (view && view.context === context) {
      return view;
    }
  }
  return null;
}

type SchemaMatTableHost = MatTableRenderHost & {
  [READY_COLUMNS_KEY]?: string;
};

type StickyShapeHost = SchemaMatTableHost & {
  [STICKY_SHAPE]?: string;
  _getRenderedRows?: (outlet: { viewContainer: ViewContainerRef }) => HTMLElement[];
};

/**
 * Official sticky walks `row.children.length` captured at call time.
 * While streaming, the header cell for a new column is often already in the row
 * and the data cell is not, so stickyEnd lands on the header and the body cell
 * is inserted afterwards. Run sticky again once that cell is actually a child.
 */
function stickyRowShape(table: StickyShapeHost): string {
  const read = table._getRenderedRows;
  if (!read) {
    return '';
  }
  const parts: string[] = [];
  for (const outlet of [table._headerRowOutlet, table._rowOutlet, table._footerRowOutlet]) {
    if (!outlet) {
      parts.push('');
      continue;
    }
    parts.push(read.call(table, outlet).map((row) => row.children.length).join(','));
  }
  return parts.join('|');
}

function schemaMatTableDoCheck(table: StickyShapeHost): void {
  const stamped =
    restampOutletRows(table, table._rowOutlet) ||
    restampOutletRows(table, table._headerRowOutlet) ||
    restampOutletRows(table, table._footerRowOutlet);
  const shape = stickyRowShape(table);
  const shapeChanged = table[STICKY_SHAPE] !== undefined && table[STICKY_SHAPE] !== shape;
  table[STICKY_SHAPE] = shape;
  if (stamped || shapeChanged) {
    table.updateStickyColumnStyles?.();
  }
}

export class SchemaMatTable<T = unknown> extends MatTable<T> {}

const tableProto = SchemaMatTable.prototype as any;
const officialTable = MatTable.prototype as any;

// Hook AfterContentChecked (MatTable already has it) so settle remounts run every CD
// even when nested schema under TemplateRef does not dirty ContentChildren / `_render`.
const officialAfterContentChecked = officialTable.ngAfterContentChecked as
  | ((this: unknown) => void)
  | undefined;
tableProto.ngAfterContentChecked = function (this: StickyShapeHost): void {
  officialAfterContentChecked?.call(this);
  schemaMatTableDoCheck(this);
};

tableProto._render = function (this: SchemaMatTableHost): void {
  this._cacheRowDefs();
  this._cacheColumnDefs();
  const headerReady = readyColumnIds(this, 'header');
  const dataReady = readyColumnIds(this, 'data');
  const footerReady = readyColumnIds(this, 'footer');
  const readyKey = `${headerReady.join('\0')}\n${dataReady.join('\0')}\n${footerReady.join('\0')}`;
  const columnsGrew = !!this[READY_COLUMNS_KEY] && this[READY_COLUMNS_KEY] !== readyKey;
  this[READY_COLUMNS_KEY] = readyKey;
  const headerDefs = this._headerRowDefs ?? [];
  const rowDefs = this._rowDefs ?? [];
  const footerDefs = this._footerRowDefs ?? [];
  let renderedColumnsChanged = false;
  const syncDefs = (defs: unknown[], readyIds: string[]): void => {
    for (const def of defs) {
      const before = coerceColumnList((def as RowDefDifferHost).columns).join('\0');
      syncRowDefColumns(def, readyIds);
      const after = coerceColumnList((def as RowDefDifferHost).columns).join('\0');
      if (before !== after) {
        renderedColumnsChanged = true;
      }
    }
  };
  syncDefs(headerDefs, headerReady);
  syncDefs(rowDefs, dataReady);
  syncDefs(footerDefs, footerReady);
  if (!headerDefs.length && !rowDefs.length && !footerDefs.length) {
    return;
  }
  restampOutletRows(this, this._rowOutlet);
  restampOutletRows(this, this._headerRowOutlet);
  restampOutletRows(this, this._footerRowOutlet);
  const headerVc = this._headerRowOutlet?.viewContainer;
  const headerMissing = headerReady.length > 0 && headerDefs.length > 0 && !headerVc?.length;
  // Force official header/footer rebuild whenever columns grow or were empty —
  // not only when the outlet is vacant (empty first paint already consumed
  // `_headerRowDefChanged` and can leave native `<thead>` at display:none).
  if (columnsGrew || renderedColumnsChanged || headerMissing) {
    if (headerDefs.length > 0) {
      this._headerRowDefChanged = true;
    }
    if (footerDefs.length > 0) {
      this._footerRowDefChanged = true;
    }
  }
  officialTable._render.call(this);
  if (headerReady.length > 0 && headerDefs.length > 0) {
    this.updateStickyHeaderRowStyles?.();
  }
  if (footerReady.length > 0 && footerDefs.length > 0) {
    this.updateStickyFooterRowStyles?.();
  }
};

tableProto._renderRow = function (
  this: unknown,
  outlet: { viewContainer: ViewContainerRef },
  rowDef: { template: unknown },
  index: number,
  context: object = {},
): EmbeddedViewRef<object> {
  const view = outlet.viewContainer.createEmbeddedView(rowDef.template as never, context, index);
  ROW_DEF_BY_VIEW.set(view, rowDef);
  view.detectChanges();
  stampCellsIntoOutlet(
    this as MatTableRenderHost,
    rowDef,
    context,
    cellOutletForRowView(view),
    view,
  );
  return view;
};

tableProto._renderCellTemplateForItem = function (this: MatTableRenderHost, rowDef: unknown, context: object): void {
  const view = findRowViewByContext(this._rowOutlet?.viewContainer, context)
    ?? findRowViewByContext(this._headerRowOutlet?.viewContainer, context)
    ?? findRowViewByContext(this._footerRowOutlet?.viewContainer, context);
  if (!view) {
    return;
  }
  ROW_DEF_BY_VIEW.set(view, rowDef);
  view.detectChanges();
  stampCellsIntoOutlet(this, rowDef, context, cellOutletForRowView(view), view);
};

tableProto._getRenderedRows = function (
  this: unknown,
  rowOutlet: { viewContainer: ViewContainerRef },
): HTMLElement[] {
  const renderedRows: HTMLElement[] = [];
  const vc = rowOutlet.viewContainer;
  for (let i = 0; i < vc.length; i++) {
    const viewRef = vc.get(i) as EmbeddedViewRef<object> | null;
    const rowEl = viewRef && findRenderedRowElement(viewRef);
    if (rowEl) {
      renderedRows.push(rowEl);
    }
  }
  return renderedRows;
};

tableProto._addStickyColumnStyles = function (
  this: MatTableRenderHost,
  rows: HTMLElement[],
  rowDef: unknown,
): void {
  const map = this._columnDefsByName;
  const names = coerceColumnList((rowDef as RowDefDifferHost | undefined)?.columns);
  // Incomplete column set → skip sticky this frame only. Do not mutate rowDef.columns.
  if (!map || names.some((id) => !map.get(String(id)))) {
    return;
  }
  officialTable._addStickyColumnStyles.call(this, rows, rowDef);
};

export class SchemaMatHeaderRow extends MatHeaderRow {}
export class SchemaMatRow extends MatRow {}
export class SchemaMatFooterRow extends MatFooterRow {}
