import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// During development, send /api calls to the Express server on port 5000
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: { '/api': 'http://localhost:5000' },
  },
})
