/**
 * Web question-composer plugin, browser half: the enhanced QuestionComposer
 * registered as a selector-routed entry of the conversation-declared composer
 * chain, plus its own `question-composer` dictionaries. The selector narrows
 * the owner's currency to the question carrier (matched prop), and the whole
 * behavior surface rides the carrier (domain encoding in contract/slots.ts
 * PendingQuestion); copy rides the standard locale seat.
 *
 * This plugin REPLACES the stock `@deepseek-ai/dsh-client-ui-user-questions`
 * composer: the composer chain renders the first entry whose selector matches,
 * so mounting this package (and dropping the stock one) hands the question
 * seat to the enhanced flow. A request that declares the `plan-review`
 * presentation intent renders that intent's own surface; every other request
 * takes the generic flow (batch tabs, number-key answers, confirm summary).
 */
import type { ClientContext } from '@deepseek-ai/dsh-client-runtime/client'
import type { ComposerChainProps } from '@deepseek-ai/dsh-client-ui-conversation/client'
// Type-only: pulls the locale plugin's Context merge (ctx.locale).
import type {} from '@deepseek-ai/dsh-client-locale/client'
import type { QuestionWait } from './contract/slots.ts'
import { QuestionComposer } from './QuestionComposer.tsx'
import { en, zh, type QuestionKey } from './locales.ts'

export { PendingQuestion } from './contract/slots.ts'
export type {
  PlanReview, QuestionAnswer, QuestionComposerProps, QuestionWait,
} from './contract/slots.ts'
export type { QuestionKey } from './locales.ts'

declare module '@deepseek-ai/dsh-client-ui-slots' {
  interface LocaleNamespaceMap {
    /** The enhanced question composer's copy. */
    'question-composer': QuestionKey
  }
}

/** Dictionary namespace owned by this plugin (kept apart from the stock `question` namespace). */
const NS = 'question-composer'

/** Required services: the slot registry and the question composer's copy. */
export const inject = ['slots', 'locale']

/** Chain routing: claim the composer while a question wait is pending (pure — owner props only). */
function selectQuestion({ interactions }: ComposerChainProps): QuestionWait | null {
  return interactions.find((i): i is QuestionWait => i.kind === 'question') ?? null
}

/**
 * Client plugin body: register the `question-composer` dictionaries and the
 * enhanced composer into the composer chain. Zero business face — data and
 * verbs live on the matched carrier; t rides the standard locale seat.
 * @param ctx - client root context.
 */
export function apply(ctx: ClientContext): void {
  ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'question-composer: dictionaries')

  ctx.slots.inject('conversation.composer', () => ctx.slots.register(
    { name: 'conversation.composer', select: selectQuestion, locale: NS },
    QuestionComposer,
  ))
}
