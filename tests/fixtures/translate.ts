/** Translate stub mirroring LocaleRuntime's resolution order (first dictionary
 * that owns the key wins) and its `{name}` template interpolation, falling
 * back to the key itself. Replaces the official dsh-client-test-runtime
 * import: that package's ESM entry names imports from __ModuleLoader__ CJS
 * artifacts, which neither vitest's nor Node's interop can lift. */
export function makeTranslate(...dicts: readonly Record<string, string>[]): (key: string, params?: Record<string, unknown>) => string {
  return (key, params) => {
    let template: string | undefined
    for (const dict of dicts) {
      if (Object.prototype.hasOwnProperty.call(dict, key)) {
        template = dict[key]
        break
      }
    }
    if (template === undefined) return key
    if (!params) return template
    return template.replace(/\{(\w+)\}/g, (match, name: string) => String(params[name] ?? match))
  }
}