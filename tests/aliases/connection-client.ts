import { createRequire } from 'node:module'

import { loadedModules } from '../setup.ts'

createRequire(import.meta.url)('../../node_modules/@deepseek-ai/dsh-client-connection/lib/client.js')
const mod = loadedModules.get('@deepseek-ai/dsh-client-connection') as Record<string, unknown>

export const RpcId = mod.RpcId