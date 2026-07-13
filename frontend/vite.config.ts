import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'node:path'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      // '@/' apunta a 'src/' — evita rutas relativas largas como '../../../'
      '@': resolve(__dirname, 'src'),
    },
  },
})
