import path from 'node:path'
import process from 'node:process'
import { defineConfig } from 'vite'
import { createVitePlugins } from './build/vite'
import { exclude, include } from './build/vite/optimize'
import AutoImport from 'unplugin-auto-import/vite'
import { visualizer } from 'rollup-plugin-visualizer'
import postcssPluginCdnResolve from './plugins/postcss-plugin-cdn-resolve'

export default ({ mode }) => {
  // const srcPath = fileURLToPath(new URL('./src', import.meta.url))
  console.log('当前构建模式:', mode)

  // const env = loadEnv(mode, process.cwd())

  return defineConfig({
    mode,
    root: process.cwd(),
    base: '/h5',
    define: {
      'process.env.NODE_ENV': JSON.stringify(mode),
      'process.env.BROWSER': JSON.stringify(true),
    },
    plugins: [
      ...createVitePlugins(mode),
      AutoImport({
        imports: [
          'vue',
          'vue-router',
        ],
        dts: 'src/auto-imports.d.ts',
      }),
      mode === 'analyze' && visualizer({
        open: true,
        filename: 'dist/stats.html',
        gzipSize: true,
        brotliSize: true,
      }),
    ],

    server: {
      host: true,
      port: 3000,
      proxy: mode === 'development'
        ? {
            '/api': {
              target: '',
              ws: false,
              changeOrigin: true,
            },
          }
        : {},
    },

    resolve: {
      alias: {
        '@': path.join(__dirname, './src'),
        '~': path.join(__dirname, './src/assets'),
        '~root': path.join(__dirname, '.'),
      },
    },
    css: {
      postcss: {
        plugins: [
          postcssPluginCdnResolve({
            baseUrl: 'https://cdn-static.chanmama.com/sub-module/static-file',
            debug: false,
          }),
        ],
      },
    },

    build: {
      target: 'es2015',
      cssCodeSplit: true,
      chunkSizeWarningLimit: 2048,
      outDir: 'dist',
      rollupOptions: {
        output: {
          manualChunks: {
            vendor: [
              'vue',
              'vue-router',
              'pinia',
              'vant',
              '@vueuse/core',
            ],
          },
        },
      },
      minify: 'esbuild',
      terserOptions: {
        compress: {
          drop_console: false,
          drop_debugger: true,
        },
      },
      assetsInlineLimit: 4096,
    },

    optimizeDeps: {
      include: [
        ...include,
        'get-browser-fingerprint',
      ],
      exclude: [
        ...exclude,
      ],
    },
  })
}
