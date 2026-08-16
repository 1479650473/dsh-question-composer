import type { ReactNode } from 'react'

/** Test doubles for @deepseek-ai/dsh-client-ui-primitives: the official ESM
 * artifact imports katex CSS and css-module virtual ids that only its own
 * build pipeline resolves, so specs exercise our logic against minimal
 * renderers. */
export function Button(props: {
  children?: ReactNode
  onClick?: () => void
  type?: 'button' | 'submit'
  className?: string
  disabled?: boolean
  ['data-testid']?: string
}): ReactNode {
  const { children, ...rest } = props
  return <button {...rest}>{children}</button>
}

function Icon(props: { className?: string }): ReactNode {
  return <span data-icon={props.className ?? 'icon'} className={props.className} />
}

export const IconCheckOutline14 = Icon
export const IconChevronLeftOutline14 = Icon
export const IconChevronRightOutline14 = Icon
export const IconCloseOutline16 = Icon
export const IconEditOutline16 = Icon

export function MarkdownText(props: { text?: string; source?: string }): ReactNode {
  const markdown = props.text ?? props.source ?? ''
  return (
    <>
      {markdown.split('\n').map((line, index) => (
        <p key={index}>{line.replace(/^#{1,6}\s*/, '')}</p>
      ))}
    </>
  )
}