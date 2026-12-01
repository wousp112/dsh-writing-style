// 存储层测试。全部用虚构样本，写在系统临时目录里。
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync, existsSync, readdirSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { StyleCardStore, editRatio } from '../src/host/store.js'

const fresh = () => new StyleCardStore(mkdtempSync(join(tmpdir(), 'style-card-test-')))
const candidate = (rule, conflicts = []) => ({ rule, before: '初稿句子', after: '终稿句子', conflicts })

test('首次使用自动建一张默认卡', () => {
  const store = fresh()
  const cards = store.listCards()
  assert.equal(cards.length, 1)
  assert.equal(cards[0].id, 'default')
  assert.equal(cards[0].isDefault, true)
  assert.ok(existsSync(store.file('default', 'card.md')))
})

test('改动量：相同为 0，全改为 1，按较长一方归一', () => {
  assert.equal(editRatio('', ''), 0)
  assert.equal(editRatio('今天下雨', '今天下雨'), 0)
  assert.equal(editRatio('甲乙丙丁', '戊己庚辛'), 1)
  assert.equal(editRatio('今天下雨', '今天下雪'), 0.25)
  assert.equal(editRatio('好', '好的呀啊'), 0.75)
})

test('候选不确认就不进卡；忽略后也不进卡', () => {
  const store = fresh()
  const edit = store.appendEdit('default', { sessionId: 's', messageId: 'm', draft: '初稿', final: '终稿' })
  const [first, second] = store.addPending('default', edit.id, [candidate('短句'), candidate('少用感叹号')])
  assert.equal(store.rules('default').length, 0)
  assert.equal(store.pending('default').length, 2)
  assert.equal(store.resolvePending('default', second.id, 'ignore'), null)
  assert.equal(store.rules('default').length, 0)
  const rule = store.resolvePending('default', first.id, 'accept')
  assert.equal(rule.status, 'active')
  assert.deepEqual(rule.source, { type: 'edit', edit_id: edit.id })
  assert.equal(store.pending('default').length, 0)
  assert.throws(() => store.resolvePending('default', first.id, 'accept'), /已处理/)
})

test('冲突治理：新规则入卡，旧规则标停用并注明被谁替代，原文一字不动，可恢复', () => {
  const store = fresh()
  const edit = store.appendEdit('default', { draft: 'a', final: 'b' })
  const [p1, p2] = store.addPending('default', edit.id, [candidate('结尾用反问'), candidate('句子要短')])
  const old = store.resolvePending('default', p1.id, 'accept')
  const untouched = store.resolvePending('default', p2.id, 'accept')
  const [p3] = store.addPending('default', edit.id, [candidate('结尾直接说感受', [{ rule_id: old.id, why: '方向相反' }])])
  const next = store.resolvePending('default', p3.id, 'accept')

  const rules = store.rules('default')
  const oldNow = rules.find(r => r.id === old.id)
  assert.equal(oldNow.status, 'superseded')
  assert.equal(oldNow.superseded_by, next.id)
  assert.equal(oldNow.rule, '结尾用反问')
  assert.deepEqual(rules.find(r => r.id === untouched.id), untouched)
  assert.match(readFileSync(store.file('default', 'card.md'), 'utf8'), /~~\[r_0001\] 结尾用反问~~（被 r_0003 替代：方向相反）/)

  store.setRuleStatus('default', old.id, 'active')
  const restored = store.rules('default').find(r => r.id === old.id)
  assert.equal(restored.status, 'active')
  assert.equal(restored.superseded_by, null)
})

test('用户可以改一条写法的文字；原句不动；空文字被拒绝', () => {
  const store = fresh()
  const edit = store.appendEdit('default', { draft: 'a', final: 'b' })
  const [p] = store.addPending('default', edit.id, [candidate('句子要短')])
  const rule = store.resolvePending('default', p.id, 'accept')
  store.updateRule('default', rule.id, '  每句不超过二十个字 ')
  const after = store.rules('default')[0]
  assert.equal(after.rule, '每句不超过二十个字')
  assert.equal(after.before, rule.before)
  assert.ok(after.edited_at)
  assert.throws(() => store.updateRule('default', rule.id, '   '), /不能为空/)
  assert.throws(() => store.updateRule('default', 'r_9999', '随便'), /不存在/)
})

test('卡目录被清空后自己恢复出默认卡', async () => {
  const store = fresh()
  const { rmSync } = await import('node:fs')
  rmSync(store.indexPath)
  assert.equal(store.listCards()[0].id, 'default')
})

test('卡目录文件被手改坏时不覆盖它', async () => {
  const store = fresh()
  store.createCard({ name: '英文邮件' })
  const { writeFileSync } = await import('node:fs')
  const broken = readFileSync(store.indexPath, 'utf8').replace('"cards"', '"cards",')
  writeFileSync(store.indexPath, broken)
  assert.deepEqual(store.listCards(), [])
  assert.equal(readFileSync(store.indexPath, 'utf8'), broken)
})

test('删除规则是软删除，可恢复；不设条数上限', () => {
  const store = fresh()
  const edit = store.appendEdit('default', { draft: 'a', final: 'b' })
  const pending = store.addPending('default', edit.id, Array.from({ length: 40 }, (_, i) => candidate(`规则 ${i}`)))
  for (const p of pending) store.resolvePending('default', p.id, 'accept')
  assert.equal(store.listCards()[0].activeRules, 40)
  store.setRuleStatus('default', 'r_0007', 'deleted')
  assert.equal(store.rules('default').length, 40)
  assert.equal(store.listCards()[0].activeRules, 39)
  store.setRuleStatus('default', 'r_0007', 'active')
  assert.equal(store.listCards()[0].activeRules, 40)
  assert.throws(() => store.setRuleStatus('default', 'r_0007', 'superseded'), /状态/)
})

test('样本：导入、移除', () => {
  const store = fresh()
  assert.equal(store.addSamples('default', ['第一篇', '第二篇'], 'paste'), 2)
  const [a] = store.samples('default')
  store.removeSample('default', a.id)
  assert.deepEqual(store.samples('default').map(s => s.text), ['第二篇'])
})

test('多卡：新建、改名、设默认、删除进回收目录、至少留一张', () => {
  const store = fresh()
  const id = store.createCard({ name: '英文邮件' })
  store.addSamples(id, ['Hi team,'], 'paste')
  store.updateCard(id, { name: '英文职场邮件', whenToUse: '给同事写英文邮件' })
  assert.equal(store.listCards().find(c => c.id === id).name, '英文职场邮件')
  assert.throws(() => store.updateCard(id, { name: '  ' }), /名称/)
  assert.equal(store.resolveCardId('英文职场邮件'), id, '模型传名称也能找到卡')
  assert.equal(store.resolveCardId('不存在'), 'default')

  store.setDefaultCard(id)
  assert.equal(store.resolveCardId(undefined), id)
  store.deleteCard(id)
  assert.equal(store.resolveCardId(undefined), 'default')
  assert.equal(readdirSync(join(store.root, 'trash')).length, 1, '删除的卡挪进 trash/，不真删')
  assert.throws(() => store.deleteCard('default'), /至少保留/)
})

test('会话选卡存盘；卡被删后选择自动失效', () => {
  const store = fresh()
  const id = store.createCard({ name: '文档' })
  store.setSelection('session-1', id)
  assert.equal(new StyleCardStore(store.root).selectionOf('session-1'), id)
  store.deleteCard(id)
  assert.equal(store.selectionOf('session-1'), undefined)
  store.setSelection('session-1', null)
  assert.deepEqual(store.selections(), {})
})

test('规则记到会话最近一次读过的卡，重启后也能回查', () => {
  const store = fresh()
  const mail = store.createCard({ name: '英文邮件' })
  store.appendEvent('default', { type: 'retrieve', sessionId: 's1' })
  store.appendEvent(mail, { type: 'retrieve', sessionId: 's2' })
  const reopened = new StyleCardStore(store.root)
  assert.equal(reopened.lastRetrievedCard('s1'), 'default')
  assert.equal(reopened.lastRetrievedCard('s2'), mail)
  assert.equal(reopened.lastRetrievedCard('没读过'), undefined)
})

test('不合法的卡 id 被拒绝（防路径穿越）；手改坏的行被跳过', async () => {
  const store = fresh()
  assert.throws(() => store.rules('../x'), /不合法/)
  const { appendFileSync } = await import('node:fs')
  store.addSamples('default', ['好的一行'], 'paste')
  appendFileSync(store.file('default', 'samples.jsonl'), '{坏掉的一行\n')
  assert.equal(store.samples('default').length, 1)
})

test('改动量序列只算真的改过字的改稿', () => {
  const store = fresh()
  store.appendEdit('default', { draft: '一样', final: '一样' })
  store.appendEdit('default', { draft: '今天下雨', final: '今天下雪' })
  assert.deepEqual(store.editRatios('default').map(e => e.ratio), [0.25])
})

test('范文带着标题和来源存下来；早先没记来源的能补上', () => {
  const store = fresh()
  store.addSamples('default', ['早先导入的一篇，没记来源'], 'scan')
  store.addSamples('default', [{ text: '新导入的一篇', title: '周报', where: '桌面' }], 'scan')
  store.addSamples('default', ['手动贴的一段'], 'paste')
  let rows = store.samples('default')
  assert.deepEqual(rows.map(r => [r.title, r.where]), [[undefined, undefined], ['周报', '桌面'], [undefined, undefined]])
  // 一次查找读到了第一篇所在的文件：补上；没读到的不动；已经有来源的不改
  const known = new Map([
    ['早先导入的一篇，没记来源', { title: '旧笔记', where: 'Obsidian · 我的笔记' }],
    ['新导入的一篇', { title: '别的名字', where: '文档' }],
  ])
  assert.equal(store.fillSampleSources('default', known), 1)
  rows = store.samples('default')
  assert.deepEqual(rows.map(r => [r.title, r.where]), [['旧笔记', 'Obsidian · 我的笔记'], ['周报', '桌面'], [undefined, undefined]])
  assert.equal(store.fillSampleSources('default', known), 0)
})

test('同一份改稿重新提炼不重复记；整体上的写法带依据入卡，改前改后留空', () => {
  const store = fresh()
  const first = store.appendEdit('default', { sessionId: 's', messageId: 'm1', draft: '初稿', final: '终稿' })
  assert.equal(store.appendEdit('default', { sessionId: 's', messageId: 'm1', draft: '初稿', final: '终稿' }).id, first.id)
  assert.equal(store.edits('default').length, 1)
  assert.notEqual(store.appendEdit('default', { sessionId: 's', messageId: 'm1', draft: '初稿', final: '又改了' }).id, first.id)
  const [whole, many] = store.addPending('default', first.id, [
    { rule: '一句一行', before: '', after: '', count: 0, evidence: '初稿一行 4 句，终稿一行 1 句', conflicts: [] },
    { rule: '不用因此', before: '因此很好。', after: '所以挺好', count: 3, evidence: '', conflicts: [] },
  ])
  assert.equal(whole.evidence, '初稿一行 4 句，终稿一行 1 句')
  assert.equal(many.count, 3)
  assert.equal('count' in whole, false)
  const rule = store.resolvePending('default', whole.id, 'accept')
  assert.equal(rule.evidence, '初稿一行 4 句，终稿一行 1 句')
  assert.match(readFileSync(store.file('default', 'card.md'), 'utf8'), /一句一行\n\n- 依据：初稿一行 4 句，终稿一行 1 句/)
})

test('又出现一次：不新增，只在原来那条上记次数、存这次的改前改后，文字不动', () => {
  const store = fresh()
  const edit = store.appendEdit('default', { sessionId: 's', messageId: 'm', draft: '初稿', final: '终稿' })
  const [p] = store.addPending('default', edit.id, [candidate('不过写但')])
  assert.equal(store.noteRepeat('default', p.id, { before: '不过还行', after: '但还行', editId: 'e_x' }), true)
  const rule = store.resolvePending('default', p.id, 'accept')
  assert.equal(rule.count, 2)
  assert.equal(rule.examples.length, 1)
  assert.equal(store.noteRepeat('default', rule.id, { before: '不过可以', after: '但可以', editId: 'e_y' }), true)
  const [saved] = store.rules('default')
  assert.equal(saved.rule, '不过写但')
  assert.equal(saved.before, '初稿句子')
  assert.equal(saved.count, 3)
  assert.deepEqual(saved.examples.map(x => x.after), ['但还行', '但可以'])
  assert.match(readFileSync(store.file('default', 'card.md'), 'utf8'), /不过写但（出现 3 次）/)
  assert.equal(store.noteRepeat('default', 'r_9999', {}), false)
})

test('同一份改稿学第二遍不算又出现', () => {
  const store = fresh()
  const edit = store.appendEdit('default', { sessionId: 's', messageId: 'm', draft: '初稿', final: '终稿' })
  const [p] = store.addPending('default', edit.id, [candidate('句子要短')])
  assert.equal(store.noteRepeat('default', p.id, { before: 'a', after: 'b', editId: edit.id }), false)
  assert.equal(store.noteRepeat('default', p.id, { before: 'a', after: 'b', editId: 'e_2' }), true)
  assert.equal(store.noteRepeat('default', p.id, { before: 'a', after: 'b', editId: 'e_2' }), false)
  const rule = store.resolvePending('default', p.id, 'accept')
  assert.equal(store.noteRepeat('default', rule.id, { editId: edit.id }), false)
  assert.equal(store.noteRepeat('default', rule.id, { editId: 'e_2' }), false)
  assert.equal(store.noteRepeat('default', rule.id, { editId: 'e_3' }), true)
  assert.equal(store.rules('default')[0].count, 3)
})
