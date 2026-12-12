import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  // GitHub Pages sirve este proyecto dentro de /diafanne/.
  base: '/diafanne/',
  plugins: [react()],
})
