// 界面翻译的测试。
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { localize, tr } from '../src/client/i18n.js'

const setLang = (lang) => { Object.defineProperty(globalThis, 'navigator', { value: { languages: [lang], language: lang }, configurable: true }) }

test('中文环境原样返回', () => {
  setLang('zh-CN')
  assert.equal(tr('自动查找'), '自动查找')
})

test('英文环境：固定文案、带数字的文案都翻译；用户内容原样', () => {
  setLang('en-US')
  assert.equal(tr('自动查找'), 'Find automatically')
  assert.equal(tr('9 篇里有 7 篇像你写的，已选中'), '7 of 9 read like you and are selected')
  assert.equal(tr('导入 7 篇'), 'Import 7')
  assert.equal(tr('学到 1 条写法'), 'Learned 1 rule')
  assert.equal(tr('将加入「我的语言风格」'), 'Goes to “My writing style”')
  assert.equal(tr('今天把周报工具又砍了一半功能'), '今天把周报工具又砍了一半功能')
})

test('包装 createElement：翻译字符串子节点和文字属性，不动别的', () => {
  setLang('en-US')
  const h = localize((type, props, ...children) => ({ type, props, children }))
  const el = h('button', { 'aria-label': '关闭', className: 'x' }, '保存', ['取消', 3], null)
  assert.deepEqual(el, { type: 'button', props: { 'aria-label': 'Close', className: 'x' }, children: ['Save', ['Cancel', 3], null] })
})

test('界面源码里的每一句中文文案都有英文', () => {
  setLang('en-US')
  const src = readFileSync(new URL('../src/client/index.jsx', import.meta.url), 'utf8')
  const literals = [...src.matchAll(/'([^'\n]*[一-鿿][^'\n]*)'/g)].map(m => m[1].replace(/\\n/g, '\n'))
    // 注册失败时写进控制台的标签、路径分隔之类不是界面文案
    .filter(t => !/注册失败|`|\$\{/.test(t) && !t.startsWith('[style-card]') && !['样式', '改稿图标按钮', '改稿文字按钮', '编辑框', '切卡入口', '风格卡页面', '侧栏入口', '右侧改稿面板', '右侧改稿面板类型', '右侧改稿面板正文'].includes(t))
  const missing = [...new Set(literals)].filter(t => tr(t) === t)
  assert.deepEqual(missing, [])
})

test('打包好的界面文件里写着当前版本号（页面靠它判断后台是不是旧的）', () => {
  const { version } = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'))
  const built = readFileSync(new URL('../lib/client.js', import.meta.url), 'utf8')
  assert.ok(built.includes(JSON.stringify(version)), 'lib/client.js 需要重新打包')
})
