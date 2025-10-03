import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:33800',
        changeOrigin: true,
      }
    }
  },
  build: {
    // Build directly into backend's www folder
    outDir: '../backend/www',
    emptyOutDir: true,
  }
})
