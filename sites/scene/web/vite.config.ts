import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { nodePolyfills } from 'vite-plugin-node-polyfills'
import path from 'path'
import { mockMcpPlugin } from './mock/mcp-plugin'

function _resolve(dir: string) {
  return path.resolve(__dirname, dir)
}

/** 演练场 server 地址（零改动复用其 /chat-genui、/get-models 接口） */
const PLAYGROUND_SERVER_URL = process.env.PLAYGROUND_SERVER_URL || 'http://localhost:3008'

export default defineConfig(({ command }) => {
  const plugins = [vue(), mockMcpPlugin()]

  if (command === 'serve') {
    // tiny-schema-renderer 依赖 babel，间接依赖 process.env 等 node 全局
    plugins.push(nodePolyfills())
  }

  return {
    base: './',
    plugins,
    resolve: {
      alias: {
        '@': _resolve('src')
      },
      dedupe: ['vue']
    },
    server: {
      port: 5180,
      host: true,
      // 本环境下 fsevents 偶发不触发，改用轮询保证 HMR 可靠
      watch: { usePolling: true, interval: 300 },
      proxy: {
        '/chat-genui': { target: PLAYGROUND_SERVER_URL, changeOrigin: true },
        '/get-models': { target: PLAYGROUND_SERVER_URL, changeOrigin: true }
      }
    },
    preview: {
      port: 5180,
      host: true,
      proxy: {
        '/chat-genui': { target: PLAYGROUND_SERVER_URL, changeOrigin: true },
        '/get-models': { target: PLAYGROUND_SERVER_URL, changeOrigin: true }
      }
    },
    build: {
      outDir: _resolve('dist'),
      emptyOutDir: true,
      sourcemap: false,
      assetsInlineLimit: 0
    }
  }
})