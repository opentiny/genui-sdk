import { MatTabLink } from '@angular/material/tabs';

/**
 * 原因：动态渲染宿主不是 `<a>`，href 不能导航。
 * 官方选择器是 `[mat-tab-link], [matTabLink]`，没有元素名。
 * `createComponent` 在 `selectors[0][0]` 为空时用 `div`。
 * adoptStandaloneType 之后把本子类 ɵcmp 选择器改成 `a[mat-tab-link]`，
 * 并把官方 MatTabLink token 别到本类，MatTabNav 的查询才找得到。
 * 不改 MatTabLink.prototype / 官方 ɵcmp。
 */
export class SchemaMatTabLink extends MatTabLink {}
