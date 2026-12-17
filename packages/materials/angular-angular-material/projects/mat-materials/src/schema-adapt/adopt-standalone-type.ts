import { Type, ɵɵProvidersFeature } from '@angular/core';

/**
 * Clone Ivy `ɵcmp` / `ɵdir` onto a schema subclass so `createComponent` constructs
 * `sub` while reusing the official template. Does not mutate the official type.
 *
 * Ivy registers `providers` via `providersResolver`, not the `providers` array.
 * Official defs still `useExisting: MatXxx`; the live instance is `SchemaMatXxx`,
 * so the official class token must be aliased onto the subclass.
 *
 * `Object.create` still reads `factory` from the official def. After that class has
 * been constructed once, the cached factory builds the official type and skips
 * `sub.ɵfac`. Own `factory` calls the wrapped `sub.ɵfac()`, which passes `sub`.
 */
export function adoptStandaloneType<T>(sub: Type<T>, base: Type<unknown>): Type<T> {
  const baseAny = base as { ɵfac?: (t?: Type<unknown>) => T; ɵcmp?: any; ɵdir?: any };
  const subAny = sub as {
    ɵfac?: (t?: Type<unknown>) => T;
    ɵcmp?: any;
    ɵdir?: any;
  };
  if (baseAny.ɵfac) {
    subAny.ɵfac = (t?: Type<unknown>) => baseAny.ɵfac!(t || sub);
  }
  const createSubclass = subAny.ɵfac ? () => subAny.ɵfac!() : undefined;
  if (baseAny.ɵcmp) {
    subAny.ɵcmp = cloneIvyDef(baseAny.ɵcmp, sub, base, createSubclass);
  }
  if (baseAny.ɵdir) {
    subAny.ɵdir = cloneIvyDef(baseAny.ɵdir, sub, base, createSubclass);
  }
  return sub;
}

function cloneIvyDef(
  baseDef: object,
  sub: Type<unknown>,
  base: Type<unknown>,
  createSubclass?: () => unknown,
): object {
  const def = Object.create(baseDef);
  aliasOfficialToken(def, sub, base);
  if (createSubclass) {
    def.factory = () => createSubclass();
  }
  return def;
}

function aliasOfficialToken(def: { type?: unknown; providersResolver?: (d: unknown, fn?: unknown) => void }, sub: Type<unknown>, base: Type<unknown>): void {
  def.type = sub;
  const parentResolver = def.providersResolver;
  ɵɵProvidersFeature([{ provide: base, useExisting: sub }])(def as never);
  const extraResolver = def.providersResolver;
  def.providersResolver = (d, fn) => {
    extraResolver?.(d, fn);
    parentResolver?.(d, fn);
  };
}
