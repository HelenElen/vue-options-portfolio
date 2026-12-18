import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { resolve } from 'node:path'

export default defineConfig({
  plugins: [vue()],
  server: {
    proxy: {
      '/api': 'http://127.0.0.1:3005',
      '/socket.io': { target: 'http://127.0.0.1:3005', ws: true }
    }
  },
  preview: {
    proxy: {
      '/api': 'http://127.0.0.1:3005',
      '/socket.io': { target: 'http://127.0.0.1:3005', ws: true }
    }
  },
  build: {
    rollupOptions: {
      input: {
        index: resolve('index.html'),
        marketplace: resolve('projects/marketplace/index.html'),
        events: resolve('projects/events/index.html'),
        social: resolve('projects/social/index.html'),
        chat: resolve('projects/chat/index.html')
      }
    }
  }
})
