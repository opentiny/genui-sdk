import { Directive } from '@angular/core';
import { MatButtonToggleGroup } from '@angular/material/button-toggle';

/**
 * 原因：动态渲染不抛错但行为错（CVA / QueryList 错拍）。
 * 官方 `value` setter / writeValue → `_setSelectionByValue` 每次先 `_clearSelection()`。
 * `_syncButtonToggle(..., false)`（checked setter、ngOnDestroy）会把还该选中的项摘掉。
 * 勾选 UI 读 `_isSelected`，CSS 对 `.mat-button-toggle-checked` 做 width 动画，所以会闪。
 *
 * 用户点击只补 `valueChange`（官方 `_emitChangeEvent` 不发它，`[(value)]` 不更新）。
 * `_onTouched` 留给 `_onButtonClick`，这里再调会一次点击触发两次。
 * `undefined` 表示模型还没写过；toggle 已在场时 `null` / `''` 表示清空。
 * 值还是 `null` / `undefined` / `''` 的 toggle 先不摘勾，具体值对不上模型时再摘。
 *
 * DI：adoptStandaloneType 把官方 token alias 到本类。
 * @Directive 仅满足 NG2007；selector/providers 由 adoptStandaloneType 换成官方 ɵdir。
 */
@Directive({
  selector: '[schemaMatButtonToggleGroup]',
  standalone: true,
})
export class SchemaMatButtonToggleGroup extends MatButtonToggleGroup {
  override writeValue(value: any): void {
    if (sameToggleValue(getMatButtonToggleRawValue(this), value) && selectionAlreadyMatches(this, value)) {
      return;
    }
    (this as any)._rawValue = value;
    applyMatButtonToggleSelection(this, value);
  }

  override ngAfterContentInit(): void {
    super.ngAfterContentInit();
    const list = (this as any)._buttonToggles;
    list?.changes?.subscribe(() => applyMatButtonToggleSelection(this, getMatButtonToggleRawValue(this)));
    applyMatButtonToggleSelection(this, getMatButtonToggleRawValue(this));
  }
}

const officialValue = Object.getOwnPropertyDescriptor(MatButtonToggleGroup.prototype, 'value');
Object.defineProperty(SchemaMatButtonToggleGroup.prototype, 'value', {
  get: officialValue?.get,
  set: function (this: MatButtonToggleGroup, newValue: unknown) {
    if (sameToggleValue(getMatButtonToggleRawValue(this), newValue) && selectionAlreadyMatches(this, newValue)) {
      return;
    }
    (this as any)._setSelectionByValue(newValue);
  },
  enumerable: true,
  configurable: true,
});

(SchemaMatButtonToggleGroup.prototype as any)._setSelectionByValue = function (this: MatButtonToggleGroup, value: unknown) {
  if (sameToggleValue(getMatButtonToggleRawValue(this), value) && selectionAlreadyMatches(this, value)) {
    return;
  }
  (this as any)._rawValue = value;
  if (!(this as any)._buttonToggles?.length) {
    return;
  }
  applyMatButtonToggleSelection(this, value);
};

(SchemaMatButtonToggleGroup.prototype as any)._syncButtonToggle = function (
  this: MatButtonToggleGroup,
  toggle: any,
  select: boolean,
  isUserInput = false,
) {
  if (!isUserInput && !select && shouldKeepToggleSelected(this as any, toggle)) {
    toggle._checked = true;
    const model = (this as any)._selectionModel;
    if (model && !model.isSelected(toggle)) {
      model.select(toggle);
    }
    return;
  }
  const model = (this as any)._selectionModel;
  const selected = !!model?.isSelected?.(toggle);
  if (!!select === selected && !!toggle._checked === !!select) {
    if (isUserInput) {
      emitUserToggleChange(this, toggle);
    }
    return;
  }
  if (!this.multiple && select && this.selected && this.selected !== toggle) {
    const prev: any = this.selected;
    prev._checked = false;
    model?.deselect?.(prev);
    prev._changeDetectorRef?.markForCheck?.();
  }
  toggle._checked = !!select;
  if (model) {
    if (select) {
      model.select(toggle);
    } else {
      model.deselect(toggle);
    }
  }
  toggle._changeDetectorRef?.markForCheck?.();
  if (isUserInput) {
    emitUserToggleChange(this, toggle);
  }
  if (!this.multiple) {
    syncRovingTabIndex(this);
  }
};

function emitUserToggleChange(group: any, toggle: any): void {
  group._emitChangeEvent?.(toggle);
  const next = group.value;
  group.__genuiAppliedRaw = snapshotRaw(next);
  group.valueChange?.emit?.(next);
}

function shouldKeepToggleSelected(group: any, toggle: { value?: unknown }): boolean {
  const raw = getMatButtonToggleRawValue(group);
  if (raw === undefined || raw === null || raw === '') {
    return false;
  }
  if (group.multiple) {
    return Array.isArray(raw) && raw.some((item: unknown) => Object.is(item, toggle.value));
  }
  return Object.is(raw, toggle.value);
}

function sameToggleValue(a: unknown, b: unknown): boolean {
  if (Array.isArray(a) && Array.isArray(b)) {
    return a.length === b.length && a.every((item, i) => Object.is(item, b[i]));
  }
  return Object.is(a, b);
}

function snapshotRaw(raw: unknown): unknown {
  return Array.isArray(raw) ? raw.slice() : raw;
}

function getMatButtonToggleRawValue(group: any): unknown {
  if (group._rawValue !== undefined) {
    return group._rawValue;
  }
  if (group._value !== undefined) {
    return group._value;
  }
  return group.value;
}

/** Re-run selection after a child toggle receives a concrete value. */
export function reapplyMatButtonToggleSelection(group: MatButtonToggleGroup): void {
  applyMatButtonToggleSelection(group, getMatButtonToggleRawValue(group));
}

/** `undefined` means the model has not been written. `null` and `''` clear once toggles exist. */
function wantedValues(group: any, raw: unknown): Set<unknown> | null {
  if (raw === undefined) {
    return null;
  }
  if (raw === null || raw === '') {
    return new Set();
  }
  if (group.multiple) {
    return new Set(Array.isArray(raw) ? raw : []);
  }
  return new Set([raw]);
}

function valueStillStreaming(value: unknown): boolean {
  return value === undefined || value === null || value === '';
}

function eachToggle(list: any, fn: (toggle: any) => void): void {
  if (typeof list.forEach === 'function') {
    list.forEach(fn);
    return;
  }
  Array.from(list).forEach(fn);
}

/** Single-select roving tabindex: the selected enabled toggle is 0, otherwise the first enabled one. */
function syncRovingTabIndex(group: any): void {
  if (group.multiple) {
    return;
  }
  const list = group?._buttonToggles;
  if (!list?.length) {
    return;
  }
  let selectedEnabled: any = null;
  let firstEnabled: any = null;
  eachToggle(list, (toggle) => {
    if (toggle.disabled) {
      return;
    }
    if (!firstEnabled) {
      firstEnabled = toggle;
    }
    if (group._selectionModel?.isSelected?.(toggle)) {
      selectedEnabled = toggle;
    }
  });
  const focusable = selectedEnabled ?? firstEnabled;
  eachToggle(list, (toggle) => {
    const next = toggle === focusable ? 0 : -1;
    if (toggle.tabIndex !== next) {
      toggle.tabIndex = next;
    }
  });
}

/** Patch selection in place. Never clear-all — the checkmark binds to `_isSelected`. */
function applyMatButtonToggleSelection(group: any, raw: unknown): void {
  const list = group?._buttonToggles;
  if (!list?.length) {
    return;
  }
  const wanted = wantedValues(group, raw);
  // `undefined` means the model has not been written. Still leave exactly one toggle tabbable.
  if (!wanted) {
    syncRovingTabIndex(group);
    return;
  }
  if (selectionAlreadyMatches(group, raw)) {
    group.__genuiAppliedRaw = snapshotRaw(raw);
    syncRovingTabIndex(group);
    return;
  }
  const model = group._selectionModel;
  const seen = new Set<unknown>();
  eachToggle(list, (toggle) => {
    if (leaveStreamingToggle(wanted, toggle)) {
      return;
    }
    const next = isDesiredToggle(group, wanted, toggle, seen);
    const selected = !!model?.isSelected?.(toggle);
    if (next) {
      if (toggle._checked === true && selected) {
        return;
      }
      toggle._checked = true;
      if (model && !selected) {
        model.select(toggle);
      }
      toggle._changeDetectorRef?.markForCheck?.();
      return;
    }
    if (toggle._checked === false && !selected) {
      return;
    }
    toggle._checked = false;
    model?.deselect?.(toggle);
    toggle._changeDetectorRef?.markForCheck?.();
  });
  group.__genuiAppliedRaw = snapshotRaw(raw);
  syncRovingTabIndex(group);
}

/** Model wants a concrete value, but this toggle's own value has not arrived yet. */
function leaveStreamingToggle(wanted: Set<unknown>, toggle: any): boolean {
  return wanted.size > 0 && valueStillStreaming(toggle.value) && !wanted.has(toggle.value);
}

/** Single mode keeps the first toggle for a value. Later duplicates are cleared. */
function isDesiredToggle(group: any, wanted: Set<unknown>, toggle: any, seen: Set<unknown>): boolean {
  if (!wanted.has(toggle.value)) {
    return false;
  }
  if (group.multiple || !seen.has(toggle.value)) {
    seen.add(toggle.value);
    return true;
  }
  return false;
}

function selectionAlreadyMatches(group: any, raw: unknown): boolean {
  const list = group?._buttonToggles;
  const wanted = wantedValues(group, raw);
  if (!list?.length || !wanted) {
    return false;
  }
  const model = group._selectionModel;
  const seen = new Set<unknown>();
  let matches = true;
  eachToggle(list, (toggle) => {
    if (leaveStreamingToggle(wanted, toggle)) {
      return;
    }
    const next = isDesiredToggle(group, wanted, toggle, seen);
    const selected = !!model?.isSelected?.(toggle);
    if (!!toggle._checked !== next || selected !== next) {
      matches = false;
    }
  });
  return matches;
}
