import path from 'node:path'
import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, type Plugin } from 'vite'

// 展台保留原 Three.js 版本，不升级软物质实验的冻结依赖。
const galleryThree: Plugin = {
  name: 'three-gallery-isolation',
  enforce: 'pre',
  resolveId(source, importer) {
    if (source === 'three' && importer?.includes('/node_modules/three-gallery/')) {
      return this.resolve('three-gallery', importer, { skipSelf: true })
    }
  },
}

export default defineConfig({
  base: './',
  plugins: [galleryThree, tailwindcss(), react()],
  server: { port: 3000 },
  resolve: { alias: { '@': path.resolve(path.dirname(fileURLToPath(import.meta.url)), 'soft-matter/src') } },
  build: {
    license: { fileName: 'third-party-licenses.txt' },
    rollupOptions: {
      input: {
        hub: fileURLToPath(new URL('./index.html', import.meta.url)),
        softMatter: fileURLToPath(new URL('./soft-matter/index.html', import.meta.url)),
        liquidReality: fileURLToPath(new URL('./liquid-reality/index.html', import.meta.url)),
        prompt: fileURLToPath(new URL('./prompt/index.html', import.meta.url)),
        gallery3d: fileURLToPath(new URL('./3d-gallery/index.html', import.meta.url)),
      },
    },
  },
})
