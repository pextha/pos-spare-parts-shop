import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  assetsInclude: ['**/*.PNG'],
  server: {
    proxy: {
      '/api': {
        target: 'https://backend.semasingha.motors.teamdynamo.lk',
        // target: 'http://localhost:5001',
        changeOrigin: true
      }
    }
  }
})
