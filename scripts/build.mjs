// 把界面侧代码打成 DSH 网页端要求的形态：
//   window.__ModuleLoader__.load({ id: <包名>, factory: (require) => module.exports })
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { context } from 'esbuild'

const { name, version } = JSON.parse(await readFile('package.json', 'utf8'))
const wrap = {
  name: 'dsh-wrap',
  setup(build) {
    build.onEnd(async (result) => {
      if (result.errors.length > 0 || result.outputFiles === undefined) return
      const body = result.outputFiles[0].text.replace(/^"use strict";\s*/, '')
      if (/^\s*(import|export)\s/m.test(body)) throw new Error('界面产物里还有 ES module 语法')
      const out = `window.__ModuleLoader__.load({\n  id: ${JSON.stringify(name)},\n  factory: (require) => {\n    var module = { exports: {} };\n    var exports = module.exports;\n${body}\n    return module.exports;\n  },\n});\n`
      await mkdir('lib', { recursive: true })
      await writeFile('lib/client.js', out)
      console.log(`lib/client.js ${out.length} 字节`)
    })
  },
}
const ctx = await context({
  entryPoints: ['src/client/index.jsx'],
  bundle: true,
  platform: 'browser',
  format: 'cjs',
  target: 'es2022',
  charset: 'utf8',
  loader: { '.css': 'text' },
  define: { __STYLE_CARD_VERSION__: JSON.stringify(version) },
  external: ['react', 'react-dom', '@deepseek-ai/dsh-client-ui-primitives'],
  write: false,
  plugins: [wrap],
})
if (process.argv.includes('--watch')) await ctx.watch()
else { await ctx.rebuild(); await ctx.dispose() }
