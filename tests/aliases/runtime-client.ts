import { createRequire } from 'node:module'

import { loadedModules } from '../setup.ts'

/** Official client artifacts are __ModuleLoader__ CJS bundles; load them
 * through the test harness loader (which records the bundle exports) and
 * re-export the value surface the tests consume. */
createRequire(import.meta.url)('../../node_modules/@deepseek-ai/dsh-client-runtime/lib/client.js')
const mod = loadedModules.get('@deepseek-ai/dsh-client-runtime') as Record<string, unknown>

export const ConversationEventRegistry = mod.ConversationEventRegistry
export const ConversationViewRegistry = mod.ConversationViewRegistry
export const EMPTY_CHAT_SNAPSHOT = mod.EMPTY_CHAT_SNAPSHOT
export const EMPTY_CONVERSATION_VIEWS = mod.EMPTY_CONVERSATION_VIEWS
export const SessionProvideChannel = mod.SessionProvideChannel
export const SlotRegistry = mod.SlotRegistry
export const createScope = mod.createScope
export const createSnapshotStore = mod.createSnapshotStore
export const scopeOf = mod.scopeOf
export const PendingWait = mod.PendingWait