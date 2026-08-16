import { createRequire } from 'node:module'

/** Official dsh client artifacts are __ModuleLoader__ CJS bundles; drive the
 * loader from the test process so node_modules resolution works unchanged. */
const require = createRequire(import.meta.url)

/** Bundles may import CSS assets (katex, css modules); no-op them. */
require.extensions['.css'] = (module: NodeModule) => {
  module.exports = {}
}

interface ModuleLoaderEntry {
  id: string
  factory: (require: NodeRequire) => unknown
}

/** Exports of every __ModuleLoader__ bundle loaded during a test run, keyed by
 * bundle id (the bundle shadows Node's `module` variable, so require's return
 * value is empty; the loader's own return is discarded by the bundle). */
export const loadedModules = new Map<string, unknown>()

;(globalThis as unknown as Record<string, unknown>).__ModuleLoader__ = {
  load(entry: ModuleLoaderEntry): unknown {
    const module = { exports: {} as Record<string, unknown> }
    const result = entry.factory.call(module, require)
    loadedModules.set(entry.id, result ?? module.exports)
    return result ?? module.exports
  },
}