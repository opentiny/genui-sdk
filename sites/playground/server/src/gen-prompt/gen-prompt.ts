import {
  genPrompt,
  type IGenPromptCustomConfig,
  type IGenPromptOptions,
  type IMaterialsMeta,
} from '@opentiny/genui-sdk-core';
import { materialsMeta, miniMaterialsMeta, plusMaterialsMeta } from '@opentiny/genui-sdk-materials-vue-opentiny-vue/meta';
import { materialsMeta as epMaterialsMeta } from '@opentiny/genui-sdk-materials-vue-element-plus/meta';
import { materialsMeta as ngMaterialsMeta } from '@opentiny/genui-sdk-materials-angular-opentiny-ng/meta';
import {
  materialsMeta as matMaterialsMeta,
  proMaterialsMeta as matProMaterialsMeta,
} from '@opentiny/genui-sdk-materials-angular-angular-material/meta';
import { materialsMeta as reactMaterialsMeta } from '@opentiny/genui-sdk-materials-react-antd/meta';
import type { IMaterialsMetaVariantKey, IFrameworkKey } from '../types/playground-config.js';

type IComponentLibKey = 'TinyVue' | 'ElementPlus' | 'TinyNg' | 'AngularMaterial' | 'Antd';
type IVariantMap<T> = Partial<Record<IMaterialsMetaVariantKey, T>>;
type ILibMap<T> = Partial<Record<IComponentLibKey, IVariantMap<T>>>;

type IMetaMap = Partial<Record<IFrameworkKey, ILibMap<IMaterialsMeta>>>;
type IOptionsMap = Partial<Record<IFrameworkKey, IVariantMap<IGenPromptOptions>>>;

interface IPlaygroundMaterialConfig {
  promptVariant: IMaterialsMetaVariantKey | undefined;
  componentLib?: IComponentLibKey | string;
}

const metaMap: IMetaMap = {
  Vue: {
    TinyVue: {
      mini: miniMaterialsMeta,
      standard: materialsMeta,
      plus: plusMaterialsMeta,
    },
    ElementPlus: {
      mini: epMaterialsMeta,
      standard: epMaterialsMeta,
    },
  },
  Angular: {
    TinyNg: {
      mini: ngMaterialsMeta,
      standard: ngMaterialsMeta,
    },
    AngularMaterial: {
      mini: matMaterialsMeta,
      standard: matProMaterialsMeta,
    },
  },
  React: {
    Antd: {
      mini: reactMaterialsMeta,
      standard: reactMaterialsMeta,
    },
  },
};

const optionsMap: IOptionsMap = {
  Vue: {
    mini: { includeJsonSchema: false, includeSnippets: false },
  }
};

export function genPlaygroundPrompt(
  framework: IFrameworkKey,
  materialConfig: IPlaygroundMaterialConfig,
  tgCustomConfig?: IGenPromptCustomConfig,
  options?: IGenPromptOptions,
) {
  const { promptVariant, componentLib } = materialConfig;
  const variant = promptVariant || 'standard';
  const libKey = componentLib as IComponentLibKey;
  const meta = metaMap[framework]?.[libKey]?.[variant] ?? metaMap[framework]?.[libKey]?.standard;
  const variantOptions = optionsMap[framework]?.[variant] ?? {};

  return genPrompt(
    framework,
    meta ?? materialsMeta,
    tgCustomConfig,
    {
      ...variantOptions,
      ...options,
      builder: {
        ...variantOptions.builder,
        ...options?.builder,
      },
      rules: [...(variantOptions.rules ?? []), ...(options?.rules ?? [])],
    },
  );
}
