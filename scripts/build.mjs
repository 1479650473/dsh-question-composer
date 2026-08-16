import { readFileSync } from 'node:fs'
import { basename, dirname, resolve as resolvePath } from 'node:path'
import { build } from 'esbuild'
import { transform } from 'lightningcss'

const ID = 'dsh-question-composer'

/** Shared browser platform modules: the application shell provides them from
 * its frozen module table, and a second copy would duplicate runtime identity
 * (React hooks, slot registry state, cordis contexts). */
const PLATFORM_MODULES = [
  'react', 'react/jsx-runtime', 'react-dom', 'react-dom/client', '@deepseek-ai/cordis',
  '@deepseek-ai/dsh-client-ui-slots',
  '@deepseek-ai/dsh-client-web-react',
  '@deepseek-ai/dsh-client-ui-primitives',
  '@deepseek-ai/dsh-client-runtime/client',
  '@deepseek-ai/dsh-api-remotes/client',
  '@deepseek-ai/dsh-client-connection/client',
  '@deepseek-ai/dsh-client-locale/client',
  '@deepseek-ai/dsh-client-ui-conversation/client',
  '@deepseek-ai/dsh-client-ui-user-questions',
]

/** CSS Modules compiled to a runtime style tag plus an exported class map. */
const cssPlugin = {
  name: 'dsh-css-modules-inline',
  setup(api) {
    api.onResolve({ filter: /\.module\.css$/ }, (args) => ({
      path: resolvePath(dirname(args.importer), args.path).replaceAll('\\', '/'),
      namespace: 'dsh-css',
    }))
    api.onLoad({ filter: /.*/, namespace: 'dsh-css' }, (args) => {
      const { code, exports: cssExports } = transform({
        filename: args.path,
        code: readFileSync(args.path),
        cssModules: { pattern: '[hash]_[local]' },
        minify: true,
      })
      const classMap = {}
      for (const [local, exp] of Object.entries(cssExports ?? {})) classMap[local] = exp.name
      const tagId = `${ID}/${basename(args.path)}`
      const contents = [
        `const css = ${JSON.stringify(code.toString())};`,
        `const tagId = ${JSON.stringify(tagId)};`,
        'if (typeof document !== \'undefined\' && document.querySelector(\'style[data-plugin-css="\' + tagId + \'"]\') === null) {',
        '  const tag = document.createElement(\'style\');',
        `  tag.dataset.plugin = ${JSON.stringify(ID)};`,
        '  tag.dataset.pluginCss = tagId;',
        '  tag.textContent = css;',
        '  document.head.appendChild(tag);',
        '}',
        `export default ${JSON.stringify(classMap)};`,
      ].join('\n')
      return { contents, loader: 'js' }
    })
  },
}

await build({
  entryPoints: ['src/client/index.ts'],
  outfile: 'lib/client.js',
  bundle: true,
  format: 'cjs',
  platform: 'browser',
  sourcemap: true,
  external: PLATFORM_MODULES,
  define: {
    'process.env.NODE_ENV': JSON.stringify(process.env.NODE_ENV ?? 'production'),
    'import.meta.env.MODE': JSON.stringify(process.env.NODE_ENV ?? 'production'),
  },
  banner: { js: `window.__ModuleLoader__.load({ id: ${JSON.stringify(ID)}, factory: (require) => {` },
  footer: { js: 'return module.exports; } });' },
  plugins: [cssPlugin],
})

await build({
  entryPoints: ['src/index.ts'],
  outfile: 'lib/index.js',
  bundle: true,
  format: 'cjs',
  platform: 'node',
  sourcemap: true,
  external: ['@deepseek-ai/cordis'],
})