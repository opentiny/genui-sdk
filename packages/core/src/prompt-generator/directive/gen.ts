import type { IMaterialsProtocol } from '../../material/materials-protocol';
import { getDirectivesInfo } from './extract';

function getDirectiveUsage(framework?: string) {
  const name = framework?.toLowerCase();
  if (name === 'angular') {
    return '节点用 directives 声明要挂的指令，directiveName 与下面的 directive 一致。绑定写在该节点的 props 里。angular.autoApply 为 true 时，渲染器按同名 pattern 自动挂载，不必显式写出 directiveName。';
  }
  if (name === 'vue') {
    return '节点用 directives 显式声明要挂的指令，directiveName 与下面的 directive 一致。Vue 指令没有自动挂载。';
  }
  return '节点用 directives 声明要挂的指令，directiveName 与下面的 directive 一致。';
}

export function genDirectivesPrompt(materials: IMaterialsProtocol[], framework?: string) {
  const directivesInfo = getDirectivesInfo(materials);
  if (directivesInfo.length === 0) {
    return null;
  }

  return `## 可用指令

指令挂在宿主节点上，作为组件或元素的补充能力，不能单独作为 componentName。
${getDirectiveUsage(framework)}

\`\`\`json
${JSON.stringify(directivesInfo)}
\`\`\`
`;
}
