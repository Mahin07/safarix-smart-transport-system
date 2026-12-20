import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { assertProductionApiBaseUrl } from './src/utils/apiBaseUrlGuard.js'

const rootDir = path.dirname(fileURLToPath(import.meta.url))
import autoprefixer from 'autoprefixer'

export default defineConfig(({ command, mode }) => {
  const envDir = process.env.SAFARIX_SAFE_ENV_DIR || process.cwd()
  assertProductionApiBaseUrl({
    command,
    mode,
    value: loadEnv(mode, envDir, 'VITE_').VITE_API_BASE_URL,
  })

  return {
    envDir,
    // Admin routes are deep SPA paths, so built assets must stay rooted at /assets.
    base: '/',
    build: {
      outDir: 'build',
    },
    css: {
      postcss: {
        plugins: [
          autoprefixer({}), // add options if needed
        ],
      },
    },
    plugins: [react()],
    resolve: {
      alias: [
        {
          find: 'src/',
          replacement: `${path.resolve(rootDir, 'src')}/`,
        },
      ],
      extensions: ['.mjs', '.js', '.ts', '.jsx', '.tsx', '.json', '.scss'],
    },
    server: {
      port: 5174,
      strictPort: true,
      proxy: {
        // https://vitejs.dev/config/server-options.html
      },
    },
  }
})
