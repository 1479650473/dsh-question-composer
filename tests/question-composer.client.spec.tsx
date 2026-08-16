// @vitest-environment jsdom
/** Enhanced QuestionComposer behavior: batch tabs, number-key answers, the
 * confirm summary, the single-question path, and plan-review routing. */
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import type {
  ConversationSnapshot, SessionId, SessionListState, WorkspaceListState,
} from '@deepseek-ai/dsh-client-runtime/client'
import { PendingWait } from '@deepseek-ai/dsh-client-runtime/client'
import type { RpcReceipt } from '@deepseek-ai/dsh-api-remotes/client'
import { RpcId } from '@deepseek-ai/dsh-client-connection/client'
import type { SnapshotSelectorHook } from '@deepseek-ai/dsh-client-ui-slots'
import { makeTranslate } from './fixtures/translate.ts'
import { zh as commonZh } from './fixtures/common-zh.ts'
import { PendingQuestion, type QuestionComposerProps } from '../src/client/contract/slots.ts'
import { QuestionComposer, parseRecommendedLabel } from '../src/client/QuestionComposer.tsx'
import { zh } from '../src/client/locales.ts'

afterEach(cleanup)

const SID = 's1' as SessionId

/** Framework standard-kit stubs: the composer consumes only the locale seat. */
const kit = {
  session: undefined,
  sessionId: SID,
  useSession: (() => { throw new Error('unused') }) as unknown as SnapshotSelectorHook<ConversationSnapshot>,
  useSessions: (() => { throw new Error('unused') }) as unknown as SnapshotSelectorHook<SessionListState>,
  useWorkspaces: (() => { throw new Error('unused') }) as unknown as SnapshotSelectorHook<WorkspaceListState>,
  useProjection: (() => undefined) as never,
  useInput: (() => { throw new Error('unused') }) as never,
  inputActions: { setDraft: () => { throw new Error('unused') }, submit: () => { throw new Error('unused') } } as never,
  t: makeTranslate(zh, commonZh),
}

const QUESTIONS = [
  {
    id: 'profile', header: '偏好', question: '选择候选人类型',
    detail: '按当前空缺岗位的优先级选择。',
    options: [
      { label: '工程落地型 (Recommended)', description: '优先工程交付。' },
      { label: '研究潜力型', description: '优先研究能力。' },
    ],
  },
  {
    id: 'detail', question: '补充你的要求',
  },
  {
    id: 'signals', question: '选择重要信号（可多选）', multiSelect: true,
    options: [{ label: '系统设计' }, { label: '代码质量' }, { label: '产品判断' }],
  },
]

/** Carrier fixture: a real PendingWait over a scripted respond carrier. */
function wait(rpcId = 'question-1', respond = vi.fn(() => Promise.resolve<RpcReceipt>({ accepted: true }))) {
  const carrier = new PendingWait(
    'question', RpcId(rpcId), SID, { questions: QUESTIONS }, respond)
  return { carrier, respond }
}

/** The client-response envelope respond must have received for an answer batch. */
function answeredEnvelope(rpcId: string, answers: object[]) {
  return {
    type: 'client-response', rpcId: RpcId(rpcId),
    result: { ok: true, value: { sessionId: SID, answer: { answers } } },
  }
}

describe('QuestionComposer', () => {
  it('collects single, custom, and multi-select answers before one batch submit', () => {
    const { carrier, respond } = wait()
    render(<QuestionComposer matched={carrier} interactions={[carrier]} {...kit} />)

    // Batch chrome: tab strip (question tabs + Confirm) and progress.
    expect(screen.getAllByText('偏好')).toHaveLength(2)
    expect(screen.getByText('1 / 4')).toBeTruthy()
    expect(screen.getByRole('tab', { name: '偏好' })).toBeTruthy()
    expect(screen.getByRole('tab', { name: '确认' })).toBeTruthy()
    expect(screen.getByText('推荐')).toBeTruthy()

    // Single-select click advances to the next question.
    fireEvent.click(screen.getByRole('radio', { name: /工程落地型/ }))
    expect(screen.getByText('2 / 4')).toBeTruthy()

    // Custom answer: Enter continues the flow.
    const custom = screen.getByPlaceholderText('输入你的答案')
    fireEvent.change(custom, { target: { value: '要能独立排查线上问题' } })
    fireEvent.keyDown(custom, { key: 'Enter' })

    expect(screen.getByText('3 / 4')).toBeTruthy()
    fireEvent.click(screen.getByRole('checkbox', { name: '系统设计' }))
    fireEvent.click(screen.getByRole('checkbox', { name: '代码质量' }))

    // The Confirm tab reviews the whole batch before submitting.
    fireEvent.click(screen.getByRole('tab', { name: '确认' }))
    expect(screen.getByText('确认答案')).toBeTruthy()
    expect(screen.getByText('要能独立排查线上问题')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: '提交' }))

    expect(respond).toHaveBeenCalledWith(answeredEnvelope('question-1', [
      { id: 'profile', selected: ['工程落地型 (Recommended)'] },
      { id: 'detail', selected: [], custom: '要能独立排查线上问题' },
      { id: 'signals', selected: ['系统设计', '代码质量'] },
    ]))
  })

  it('number keys pick the Nth option of the visible question', () => {
    const { carrier } = wait()
    render(<QuestionComposer matched={carrier} interactions={[carrier]} {...kit} />)
    fireEvent.keyDown(screen.getByRole('radiogroup'), { key: '2' })
    expect(screen.getByText('2 / 4')).toBeTruthy()
  })

  it('tab clicks jump to any question; answered tabs carry a check', () => {
    const { carrier } = wait()
    render(<QuestionComposer matched={carrier} interactions={[carrier]} {...kit} />)
    fireEvent.click(screen.getByRole('radio', { name: /工程落地型/ }))
    expect(screen.getByRole('tab', { name: /偏好/ }).textContent).toContain('✓')
    fireEvent.click(screen.getByRole('tab', { name: '第 2 题' }))
    expect(screen.getByText('2 / 4')).toBeTruthy()
  })

  it('an incomplete batch blocks the confirm submit and jumps to the gap', () => {
    const { carrier, respond } = wait()
    render(<QuestionComposer matched={carrier} interactions={[carrier]} {...kit} />)
    fireEvent.click(screen.getByRole('tab', { name: '确认' }))
    fireEvent.click(screen.getByRole('button', { name: '提交' }))
    expect(respond).not.toHaveBeenCalled()
    expect(screen.getByText('请先完成这道问题。')).toBeTruthy()
    expect(screen.getByText('1 / 4')).toBeTruthy()
  })

  it('single-question requests skip the tab strip', () => {
    const respond = vi.fn(() => Promise.resolve<RpcReceipt>({ accepted: true }))
    const carrier = new PendingWait('question', RpcId('q'), SID, {
      questions: [{
        id: 'one', question: '只用一句话回答',
        options: [{ label: 'A' }, { label: 'B' }],
      }],
    }, respond)
    render(<QuestionComposer matched={carrier} interactions={[carrier]} {...kit} />)
    expect(screen.queryByRole('tab')).toBeNull()
    expect(screen.getByText('只用一句话回答')).toBeTruthy()
  })

  it('a plan-review intent renders the decision card instead of the question flow', () => {
    const respond = vi.fn(() => Promise.resolve<RpcReceipt>({ accepted: true }))
    const carrier = new PendingWait('question', RpcId('plan'), SID, {
      questions: [{
        id: 'plan', question: '批准这份计划？',
        detail: '# 计划\n步骤一',
        intent: { kind: 'plan-review', approve: '批准' },
        options: [{ label: '批准' }, { label: '再想想' }],
      }],
    }, respond)
    render(<QuestionComposer matched={carrier} interactions={[carrier]} {...kit} />)
    expect(screen.getByText('计划待审')).toBeTruthy()
    expect(screen.getByText('步骤一')).toBeTruthy()
    expect(screen.queryByRole('tab')).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: '确认执行' }))
    expect(respond).toHaveBeenCalledWith(answeredEnvelope('plan', [
      { id: 'plan', selected: ['批准'] },
    ]))
  })

  it('parseRecommendedLabel strips the conventional recommendation suffix', () => {
    expect(parseRecommendedLabel('工程落地型 (Recommended)'))
      .toEqual({ label: '工程落地型', recommended: true })
    expect(parseRecommendedLabel('工程落地型（推荐）'))
      .toEqual({ label: '工程落地型', recommended: true })
    expect(parseRecommendedLabel('工程落地型')).toEqual({ label: '工程落地型', recommended: false })
  })
})
