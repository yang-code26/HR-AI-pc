import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { viteSingleFile } from 'vite-plugin-singlefile'   // [2026-11-14] 合成单个 html
import { fileURLToPath, URL } from 'node:url'   // [补齐] 原文档缺：@ 别名所需
export default defineConfig({
  base: './',                                  // [2026-11-14] 相对路径，file:// 双击可打开
  plugins: [vue(), viteSingleFile()],
  build: {                                     // [2026-11-14] 资源全内联，产物仅一个 html
    assetsInlineLimit: 100000000,
    chunkSizeWarningLimit: 100000000,
    cssCodeSplit: false,
    rollupOptions: {
      output: { inlineDynamicImports: true }
    }
  },
  resolve: {                                   // [补齐] 原文档缺：@ -> src 别名
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    }
  },
  server: {
    host: '0.0.0.0',      // [发布] 监听所有网卡，供反向代理访问
    allowedHosts: true,   // [发布] 允许代理域名，否则会报 Blocked request
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:8000',
        changeOrigin: true
      }
    }
  },
  preview: {              // [发布] 构建产物预览同样放开
    host: '0.0.0.0',
    allowedHosts: true
  }
})
