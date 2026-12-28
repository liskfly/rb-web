import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueJsx from '@vitejs/plugin-vue-jsx'

// 后端服务地址（修改代理 IP 只需改这里）
const API_TARGET = 'http://192.168.1.42:12024'

// 需要代理的接口前缀
const API_PREFIXES = ['/controlApi', '/smtApi', '/dipApi', '/scrApi', '/asyApi', '/reportApi']

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [vue(), vueJsx()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    }
  },
  server: {
    port: 5175,
    proxy: Object.fromEntries(
      API_PREFIXES.map((prefix) => [
        prefix,
        {
          target: API_TARGET,
          changeOrigin: true,
          rewrite: (path: string) => path.replace(new RegExp(`^${prefix}`), '')
        }
      ])
    )
  }
})
