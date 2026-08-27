import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

/**
 * Browsers refuse to load `<script type="module">` over the file:// protocol
 * (the document origin is `null`, so the module fetch fails CORS). The build
 * below therefore emits a single classic IIFE bundle and this plugin strips the
 * module attributes Vite would otherwise write into index.html. Together with
 * `base: './'` that makes dist/index.html openable by double-click.
 */
function classicScriptForFileProtocol() {
  return {
    name: 'classic-script-for-file-protocol',
    apply: 'build',
    enforce: 'post',
    transformIndexHtml(html) {
      return html
        // `defer` is not cosmetic: module scripts defer by default, classic
        // scripts do not. Without it the bundle runs before #root exists.
        .replace(/\s+type="module"/g, ' defer')
        .replace(/\s+crossorigin(?==|\s|>)/g, '')
    },
  }
}

export default defineConfig({
  base: './',
  plugins: [react(), classicScriptForFileProtocol()],
  build: {
    outDir: 'dist',
    modulePreload: false,
    cssCodeSplit: false,
    assetsInlineLimit: 0,
    rollupOptions: {
      output: {
        format: 'iife',
        inlineDynamicImports: true,
        entryFileNames: 'assets/[name]-[hash].js',
        chunkFileNames: 'assets/[name]-[hash].js',
        assetFileNames: 'assets/[name]-[hash][extname]',
      },
    },
  },
})
