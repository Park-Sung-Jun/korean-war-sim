import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'

const __dirname = dirname(fileURLToPath(import.meta.url))

export default defineConfig({
  plugins: [react()],
  base: '/korean-war-sim/imperial-history/',
  build: {
    outDir: resolve(__dirname, '../imperial-history'),
    emptyOutDir: true,
    assetsDir: 'assets',
    sourcemap: false,
  },
})
