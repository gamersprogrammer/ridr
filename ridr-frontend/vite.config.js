import path from "path"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    proxy: {
      // 🟢 Intercept frontend /api calls and route them to FastAPI
      '/api': {
        target: 'http://localhost:8000', // 🧠 MANDATORY: Must match your Uvicorn port exactly!
        changeOrigin: true,
        secure: false,
      }
    }
  }
})
