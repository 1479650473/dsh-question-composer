/**
 * Node half of the question-composer plugin. This package is browser-only:
 * the plugin contributes the composer takeover entirely on the client half.
 * The empty apply keeps the package loadable as a plain cordis plugin row.
 */
export const name = 'dsh-question-composer'

/**
 * No host-side behavior; the browser half registers the composer entry.
 */
export function apply(): void {}
