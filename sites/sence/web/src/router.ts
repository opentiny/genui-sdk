import { computed, reactive } from 'vue'

export interface Route {
  name: 'home' | 'case'
  id?: string
}

const state = reactive<{ current: Route }>({ current: parse() })

function parse(): Route {
  const hash = window.location.hash.replace(/^#/, '')
  const matched = hash.match(/^\/case\/([\w-]+)/)
  if (matched) {
    return { name: 'case', id: matched[1] }
  }
  return { name: 'home' }
}

window.addEventListener('hashchange', () => {
  state.current = parse()
})

export function useRoute() {
  return computed(() => state.current)
}

export function navigate(path: string) {
  if (window.location.hash === `#${path}`) {
    return
  }
  window.location.hash = path
  window.scrollTo({ top: 0 })
}
