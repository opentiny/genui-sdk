import { Type } from '@angular/core';
import { MatChipAvatar, MatChipInput, MatChipRemove } from '@angular/material/chips';
import { MatSort } from '@angular/material/sort';
import { MatTreeNodeDef, MatTreeNodePadding, MatTreeNodeToggle } from '@angular/material/tree';
import { SchemaMatTreeNode } from '../../schema-adapt/dynamic-timing/schema-mat-tree-node';
import type { AutoApplyDirectivePattern } from '../types';

/** pro：碎片 / 排序 / 树节点（Table 结构指令在 base `table-directives`） */
export const dataDirectives: Record<string, Type<any>> = {
  matChipRemove: MatChipRemove,
  matChipAvatar: MatChipAvatar,
  matChipInputFor: MatChipInput,
  matSort: MatSort,
  matTreeNode: SchemaMatTreeNode,
  matTreeNodeDef: MatTreeNodeDef,
  matTreeNodePadding: MatTreeNodePadding,
  matTreeNodeToggle: MatTreeNodeToggle,
};

(MatChipRemove['ɵdir'] as any).standalone = true;
(MatChipAvatar['ɵdir'] as any).standalone = true;
(SchemaMatTreeNode['ɵdir'] as any).standalone = true;
(MatTreeNodeDef['ɵdir'] as any).standalone = true;
(MatTreeNodePadding['ɵdir'] as any).standalone = true;
(MatTreeNodeToggle['ɵdir'] as any).standalone = true;

export const dataAutoApplyDirectives: AutoApplyDirectivePattern = {
  matChipRemove: (schema: any) => schema?.props?.matChipRemove === true,
  matChipAvatar: (schema: any) => schema?.props?.matChipAvatar === true,
  matChipInputFor: (schema: any) =>
    schema?.props?.matChipInputFor !== undefined && schema?.props?.matChipInputFor !== false,
  matSort: (schema: any) => schema?.props?.matSort === true,
  matTreeNode: (schema: any) =>
    schema?.componentName === 'MatTreeNode' || schema?.componentName === 'mat-tree-node',
  // 层级缩进由这条指令写 padding。模型经常只写节点，不写 matTreeNodePadding，子节点就会和父节点左对齐。
  matTreeNodePadding: (schema: any) =>
    schema?.componentName === 'MatTreeNode' || schema?.componentName === 'mat-tree-node',
};
