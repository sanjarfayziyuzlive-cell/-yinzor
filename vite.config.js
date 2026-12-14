import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  base: '/-yinzor/',
  server: {
    host: '0.0.0.0',
    allowedHosts: true
  }
})
