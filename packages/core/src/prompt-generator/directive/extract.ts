import type { IAngularDirectiveMeta, IDirective, IMaterialsProtocol } from '../../material/materials-protocol';

function getI18n(desc: any) {
  const { zh_CN, text } = desc || {};
  return text?.zh_CN || zh_CN;
}

function getUsefulPropInfo(propsGroup: any) {
  if (!propsGroup?.length) {
    return [];
  }
  const allProps = propsGroup.reduce((acc: any, curr: any) => {
    acc.push(...(curr.content ?? []));
    return acc;
  }, []);
  return allProps.map((propInfo: any) => {
    const { property, description, label, required, type, defaultValue } = propInfo;
    return {
      property,
      description: getI18n(description) || getI18n(label),
      type,
      required,
      defaultValue,
    };
  });
}

function getUsefulEventInfo(events: any) {
  if (!events) {
    return [];
  }
  return Object.entries(events).map(([eventName, eventInfo]: [string, any]) => {
    const { label, description, functionInfo } = eventInfo || {};
    return {
      event: eventName,
      functionInfo,
      description: getI18n(description) || getI18n(label),
    };
  });
}

function getAngularInfo(angular?: IAngularDirectiveMeta) {
  if (!angular) {
    return undefined;
  }
  const info: IAngularDirectiveMeta = {};
  if (angular.kind) {
    info.kind = angular.kind;
  }
  if (angular.selector) {
    info.selector = angular.selector;
  }
  if (angular.exportAs) {
    info.exportAs = angular.exportAs;
  }
  if (angular.autoApply === true) {
    info.autoApply = true;
  }
  return Object.keys(info).length > 0 ? info : undefined;
}

function getUsefulDirectiveInfo(directive: IDirective) {
  const schema = directive.schema ?? {};
  const angular = getAngularInfo(directive.angular);
  return {
    directive: directive.directive,
    name: getI18n(directive.name),
    description: directive.description,
    ...(directive.hosts !== undefined ? { hosts: directive.hosts } : {}),
    ...(directive.builtin === true ? { builtin: true } : {}),
    ...(angular ? { angular } : {}),
    schema: {
      properties: getUsefulPropInfo(schema.properties),
      events: getUsefulEventInfo(schema.events),
    },
  };
}

export function getDirectivesInfo(materials: IMaterialsProtocol[]) {
  return materials
    .map((material) => material.data.materials.directives)
    .filter((directives): directives is IDirective[] => Array.isArray(directives))
    .flat()
    .map(getUsefulDirectiveInfo);
}
