import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      // Optional: proxy API calls during development if needed
      // '/api': {
      //   target: 'http://localhost:5000',
      //   changeOrigin: true,
      // },
    },
  },
})
