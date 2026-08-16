import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitest/config'

/** Official client artifacts are __ModuleLoader__ CJS bundles whose nested
 * exports esbuild's interop cannot lift; native-require wrappers re-export the
 * value surface tests consume. */
const ALIASES: Record<string, string> = {
  '@deepseek-ai/dsh-client-runtime/client': 'runtime-client.ts',
  '@deepseek-ai/dsh-client-ui-primitives': '../fixtures/ui-primitives.tsx',
  '@deepseek-ai/dsh-client-connection/client': 'connection-client.ts',
}

export default defineConfig({
  resolve: {
    alias: Object.entries(ALIASES).map(([spec, file]) => ({
      find: new RegExp(`^${spec.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`),
      replacement: fileURLToPath(new URL(`tests/aliases/${file}`, import.meta.url)),
    })),
  },
  server: {
    deps: {
      inline: [/@deepseek-ai\//],
    },
  },
  test: {
    include: ['tests/**/*.client.spec.{ts,tsx}'],
    environment: 'node',
    setupFiles: ['tests/setup.ts'],
  },
})