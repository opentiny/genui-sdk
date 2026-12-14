<script setup lang="ts">
/**
 * 轻量版 GenuiConfigProvider：
 * 只保留 schema 渲染所需的 materials / config 注入与 TinyVue 主题应用，
 * 不引入 SDK 的 GenuiConfigProvider（其依赖 tiny-robot 0.3.3 的 ThemeProvider）。
 */
import { computed, defineComponent, h, onBeforeUnmount, provide, shallowRef, watch, type Component, type VNode } from 'vue'
import { GENUI_CONFIG, GENUI_MATERIALS } from '@opentiny/genui-sdk-vue/config-provider'
import { materials as tinyMaterials } from '@opentiny/genui-sdk-materials-vue-opentiny-vue/materials'
import type { IMaterials, IThemeApplyResult, MaterialsThemeFactory } from '@opentiny/genui-sdk-core'

const props = withDefaults(defineProps<{ theme?: string; materials?: IMaterials }>(), {
  theme: 'light'
})

const resolvedMaterials = computed<IMaterials>(() => props.materials ?? tinyMaterials)

// 与 SDK ConfigProvider 一致：提供稳定对象引用，内容变化时原地合并
const internalMaterials = {} as IMaterials
watch(
  resolvedMaterials,
  (value) => {
    Object.assign(internalMaterials, value)
  },
  { immediate: true }
)
provide(GENUI_MATERIALS, internalMaterials)

const genuiConfig = computed(() => ({ colorScheme: 'light' as const, id: 'scene-genui-provider' }))
provide(GENUI_CONFIG, genuiConfig)

const ThemeRoots = defineComponent({
  name: 'SceneThemeRoots',
  props: { roots: { type: Array as () => Component[], required: true } },
  setup(themeProps, { slots }) {
    return () => {
      const children = slots.default?.() ?? []
      return themeProps.roots.reduceRight<VNode | VNode[]>(
        (acc, root) => h(root, {}, () => acc),
        children
      )
    }
  }
})

const themeRoots = shallowRef<Component[]>([])
let applied: IThemeApplyResult[] = []
let themeInstance: ReturnType<MaterialsThemeFactory> | null = null
let appliedFactory: MaterialsThemeFactory | null = null

function clearTheme() {
  const pending = applied
  applied = []
  pending.forEach((item) => item.dispose?.())
}

watch(
  () => [resolvedMaterials.value.themeFactory, props.theme] as const,
  ([factory, themeValue]) => {
    clearTheme()
    if (!factory) {
      themeRoots.value = []
      return
    }
    if (appliedFactory !== factory) {
      themeInstance = factory()
      appliedFactory = factory
    }
    const result = themeInstance!.apply(themeValue, { systemColorScheme: 'light' })
    applied.push(result)
    themeRoots.value = result.root ? [result.root as Component] : []
  },
  { immediate: true }
)

onBeforeUnmount(() => {
  clearTheme()
  themeInstance = null
  appliedFactory = null
})
</script>

<template>
  <ThemeRoots :roots="themeRoots">
    <slot />
  </ThemeRoots>
</template>