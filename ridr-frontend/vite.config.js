import path from "path"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"
import { fileURLToPath } from "url" // 🟢 Essential utility to decode file URLs into file paths

// 🟢 Safely reconstruct __dirname to satisfy ESLint in ES Module projects
const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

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