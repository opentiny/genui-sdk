import type { IMaterialsProtocol } from '../material/materials-protocol';
import angularBuiltinJson from '@opentiny/tiny-schema-renderer-ng/builtin.json';

const angularBuiltin = angularBuiltinJson as IMaterialsProtocol;

function hasBuiltinDirectives(materials: IMaterialsProtocol[]) {
  return materials.some((material) =>
    material.data.materials.directives?.some((directive) => directive.builtin === true),
  );
}

/** Angular 内置指令由渲染器提供，物料包不必引入。生成 prompt 时再合并。 */
export function withAngularBuiltinMaterials(
  materials: IMaterialsProtocol[],
  framework?: string,
): IMaterialsProtocol[] {
  if (framework?.toLowerCase() !== 'angular') {
    return materials;
  }
  if (hasBuiltinDirectives(materials)) {
    return materials;
  }
  return [...materials, angularBuiltin];
}
