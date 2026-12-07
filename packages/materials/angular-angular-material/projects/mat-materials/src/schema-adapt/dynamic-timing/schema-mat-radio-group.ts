import { Directive } from '@angular/core';
import { MatRadioGroup } from '@angular/material/radio';

/**
 * 原因：动态渲染不抛错但行为错（CVA / QueryList 错拍）。
 * 官方 writeValue → value setter 只在 `_value` 变化时更新；schema 时序常在
 * QueryList 为空时 writeValue，子到齐后不再按 `_value` 勾选。
 *
 * 回填：`_updateSelectedRadioFromValue` 走 `radio.checked = ...` setter；
 * 反选时若 `group.value === radio.value` 会 `selected = null`，进而
 * `value = null` 把刚 writeValue 进去的值清掉，state 仍是 green UI 却空着。
 * 改为直接写 `_checked`，并在 QueryList.changes / hostBindings 时按 `_value` 补差。
 * 同值的 radio 只留一个存活实例：`_checked` 与 `_selected` 都指向它，其余写 false。
 * 再点另一个同值项时，调度器会让旧项 `selected = null`。这时另一个同值项已经勾上，
 * 只把 `_selected` 指过去，不清 `_value`。指到的仍是当前选中项时，这是显式清空，交给官方 setter。
 * 显式 `writeValue(null)` 不走这个 setter，仍然清空。
 *
 * DI：adoptStandaloneType 把官方 token alias 到本类。
 * DoCheck 不会跑（ɵdir 来自官方，无 DoCheck flag），改挂 hostBindings。
 */
@Directive({
  selector: '[schemaMatRadioGroup]',
  standalone: true,
})
export class SchemaMatRadioGroup extends MatRadioGroup {
  override writeValue(value: any): void {
    (this as any)._value = value;
    applyMatRadioSelection(this);
    (this as any)._changeDetector?.markForCheck?.();
  }

  override ngAfterContentInit(): void {
    super.ngAfterContentInit();
    const list = (this as any)._radios;
    list?.changes?.subscribe(() => applyMatRadioSelection(this));
    applyMatRadioSelection(this);
  }
}

const officialValue = Object.getOwnPropertyDescriptor(MatRadioGroup.prototype, 'value');
Object.defineProperty(SchemaMatRadioGroup.prototype, 'value', {
  get: officialValue?.get,
  set: function (this: MatRadioGroup, newValue: unknown) {
    if ((this as any)._value === newValue && radioSelectionMatches(this)) {
      return;
    }
    (this as any)._value = newValue;
    applyMatRadioSelection(this);
  },
  enumerable: true,
  configurable: true,
});

const officialSelected = Object.getOwnPropertyDescriptor(MatRadioGroup.prototype, 'selected');
Object.defineProperty(SchemaMatRadioGroup.prototype, 'selected', {
  get: officialSelected?.get,
  set: function (this: MatRadioGroup, next: unknown) {
    if (next == null) {
      const replacement = checkedRadioWithValue(this, (this as any)._value);
      if (replacement && replacement !== (this as any)._selected) {
        (this as any)._selected = replacement;
        return;
      }
    }
    officialSelected?.set?.call(this, next);
  },
  enumerable: true,
  configurable: true,
});

/** Call after `adoptStandaloneType` so hostBindings heal runs every CD. */
export function installSchemaMatRadioGroupHostHeal(): void {
  const dir = (SchemaMatRadioGroup as any).ɵdir;
  if (!dir || dir.__genuiHostPatched) {
    return;
  }
  const parentHost = Object.getPrototypeOf(dir)?.hostBindings as ((rf: number, ctx: unknown) => void) | undefined;
  const ownHost = dir.hostBindings as ((rf: number, ctx: unknown) => void) | undefined;
  const baseHost = ownHost ?? parentHost;
  dir.hostBindings = function SchemaMatRadioGroup_HostHeal(rf: number, ctx: unknown) {
    baseHost?.(rf, ctx);
    applyMatRadioSelection(ctx);
  };
  dir.__genuiHostPatched = true;
}

/** Patch selection in place. Never go through `checked` setter (it can null out group.value). */
function applyMatRadioSelection(group: any): void {
  const list = group?._radios;
  if (!list?.length) {
    return;
  }
  if (radioSelectionMatches(group)) {
    return;
  }
  const chosen = desiredRadio(group);
  eachRadio(list, (radio) => {
    // Direct `_checked` only — never `checked` setter / radioDispatcher.notify
    // (both can `selected = null` → wipe `_value` while ngModel state stays).
    const should = radio === chosen;
    if (radio._checked !== should) {
      radio._checked = should;
      radio._changeDetector?.markForCheck?.();
    }
  });
  // Assign field directly — `selected` setter would write `value = null` when clearing.
  group._selected = chosen;
  group._markRadiosForCheck?.();
}

function radioSelectionMatches(group: any): boolean {
  const list = group?._radios;
  if (!list?.length) {
    return false;
  }
  const chosen = desiredRadio(group);
  let matches = true;
  eachRadio(list, (radio) => {
    if (!!radio._checked !== (radio === chosen)) {
      matches = false;
    }
  });
  return matches && group._selected === chosen;
}

/**
 * One live radio for the current value. Duplicate values must not all stay checked.
 * Keep `_selected` when that instance is still in the list so the two checks agree.
 */
function desiredRadio(group: any): any {
  const list = group?._radios;
  const raw = group?._value;
  const current = group?._selected;
  let currentAlive = false;
  let first: any = null;
  eachRadio(list, (radio) => {
    if (radio.value !== raw) {
      return;
    }
    if (radio === current) {
      currentAlive = true;
    }
    if (!first) {
      first = radio;
    }
  });
  return currentAlive ? current : first;
}

/** A same-value radio that is already checked. The dispatcher uncheck is not a real clear. */
function checkedRadioWithValue(group: any, value: unknown): any {
  if (value == null || !group?._radios) {
    return null;
  }
  let found: any = null;
  eachRadio(group._radios, (radio) => {
    if (radio._checked && radio.value === value) {
      found = radio;
    }
  });
  return found;
}

function eachRadio(list: any, fn: (radio: any) => void): void {
  if (typeof list?.forEach === 'function') {
    list.forEach(fn);
    return;
  }
  Array.from(list ?? []).forEach(fn);
}
