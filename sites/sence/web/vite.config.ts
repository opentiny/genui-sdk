import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import path from 'path'

function _resolve(dir: string) {
  return path.resolve(__dirname, dir)
}

export default defineConfig({
  base: './',
  plugins: [vue()],
  resolve: {
    alias: {
      '@': _resolve('src')
    }
  },
  server: {
    port: 5180,
    host: true
  },
  build: {
    outDir: _resolve('dist'),
    emptyOutDir: true,
    sourcemap: false,
    assetsInlineLimit: 0
  }
})
