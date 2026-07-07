import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base: './' usa rutas relativas para los assets del build, así el sitio
// funciona en GitHub Pages sin importar el nombre del repo (project page)
// ni si se sirve desde una subcarpeta.
export default defineConfig({
  base: './',
  plugins: [react()],
})
