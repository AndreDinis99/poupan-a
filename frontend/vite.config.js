import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      // Em desenvolvimento, os pedidos a /api vão para o backend ASP.NET Core.
      '/api': 'http://localhost:5112',
    },
  },
})
