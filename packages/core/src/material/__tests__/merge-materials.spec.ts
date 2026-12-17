import { describe, expect, it } from 'vitest';
import type { MaterialsRuntimeFactory, MergedMaterials } from '../index';
import { mergeMaterials } from '../merge-materials';

function createRuntimeFactory(): MaterialsRuntimeFactory {
  return () => ({
    apply: () => ({}),
  });
}

describe('mergeMaterials', () => {
  it('keeps one runtime factory for each UI library', () => {
    const tinyFactory = createRuntimeFactory();
    const elementPlusFactory = createRuntimeFactory();

    const merged = mergeMaterials(
      { runtimeFactory: tinyFactory },
      { runtimeFactory: elementPlusFactory },
      { runtimeFactory: tinyFactory },
    );

    expect(merged.runtimeFactory).toEqual([tinyFactory, elementPlusFactory]);
  });

  it('flattens runtime factories from previously merged materials', () => {
    const tinyFactory = createRuntimeFactory();
    const elementPlusFactory = createRuntimeFactory();
    const previouslyMerged: MergedMaterials = {
      runtimeFactory: [tinyFactory, elementPlusFactory],
    };

    const merged = mergeMaterials(previouslyMerged);

    expect(merged.runtimeFactory).toEqual([tinyFactory, elementPlusFactory]);
  });

  it('preserves existing material merge behavior', () => {
    const merged = mergeMaterials(
      {
        components: { Button: 'first' },
        requiredCompleteFieldSelectors: ['first', 'shared'],
        defaultPropsMap: { Button: { type: 'primary' } },
      },
      {
        components: { Button: 'second', Input: 'input' },
        requiredCompleteFieldSelectors: ['shared', 'second'],
        defaultPropsMap: { Input: { clearable: true } },
      },
    );

    expect(merged.components).toEqual({ Button: 'second', Input: 'input' });
    expect(merged.requiredCompleteFieldSelectors).toEqual(['first', 'shared', 'second']);
    expect(merged.defaultPropsMap).toEqual({
      Button: { type: 'primary' },
      Input: { clearable: true },
    });
  });

  it('按名字合并 modules，空表不能盖掉已有的 NgModule', () => {
    const tiTableModule = { name: 'TiTableModule' };
    const merged = mergeMaterials(
      {
        components: { TiTable: { name: 'TiTable' }, TiCard: { name: 'TiCard' } },
        modules: { TiTable: tiTableModule, TiCard: { name: 'TiCardModule' } },
        directives: { tiCol: { name: 'tiCol' } },
      },
      {
        components: { MatButton: { name: 'MatButton' } },
        modules: {},
        directives: { matInput: { name: 'matInput' } },
        autoApplyDirectives: { matInput: () => true },
      },
    );

    expect(merged['components']).toMatchObject({
      TiTable: { name: 'TiTable' },
      TiCard: { name: 'TiCard' },
      MatButton: { name: 'MatButton' },
    });
    expect(merged['modules']).toEqual({
      TiTable: tiTableModule,
      TiCard: { name: 'TiCardModule' },
    });
    expect(merged['directives']).toEqual({
      tiCol: { name: 'tiCol' },
      matInput: { name: 'matInput' },
    });
    expect(Object.keys(merged['autoApplyDirectives'] as object)).toEqual(['matInput']);
  });

  it('同名 module 以后面的为准', () => {
    const first = { name: 'first' };
    const second = { name: 'second' };
    const merged = mergeMaterials(
      { modules: { Shared: first } },
      { modules: { Shared: second } },
    );
    expect(merged['modules']).toEqual({ Shared: second });
  });
});
