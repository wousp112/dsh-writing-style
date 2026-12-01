// 逐句对比的测试。全部是虚构内容。
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { joinUnits, markChanges, missingIds, normalizeId, splitUnits, textStats } from '../src/shared/changes.js'

const texts = units => units.map(u => u.text)

test('切句：中文句末标点、换行都断；列表记号跟后面的话连在一起；英文不切开数字', () => {
  assert.deepEqual(texts(splitUnits('第一句。第二句！第三句？\n\n另起一行')), ['第一句。', '第二句！', '第三句？', '另起一行'])
  assert.deepEqual(texts(splitUnits('1. 上一版的修改意见；\n- 预算说明')), ['1. 上一版的修改意见；', '- 预算说明'])
  assert.deepEqual(texts(splitUnits('We shipped version 2.0 of the app. It works offline now.')), ['We shipped version 2.0 of the app.', 'It works offline now.'])
  assert.deepEqual(texts(splitUnits('上线了！🚀')), ['上线了！ 🚀'])
  assert.deepEqual(splitUnits(''), [])
})

test('只改了一句：只给这一句编号，没动的不带记号', () => {
  const m = markChanges('第一句没动。第二句要改一下。第三句没动。\n\n第二段没动', '第一句没动。第二句改过了。第三句没动。\n\n第二段没动\n新加一行')
  assert.deepEqual(m.removed, [{ id: 'D1', text: '第二句要改一下。', row: 0 }])
  assert.deepEqual(m.added, [{ id: 'F1', text: '第二句改过了。', row: 0 }, { id: 'F2', text: '新加一行', row: 3 }])
  assert.equal(m.draftTagged, '第一句没动。【D1】第二句要改一下。第三句没动。\n\n第二段没动')
  assert.equal(m.finalTagged, '第一句没动。【F1】第二句改过了。第三句没动。\n\n第二段没动\n【F2】新加一行')
})

test('整篇重写：每一句都编号，分段保留', () => {
  const m = markChanges('大家好，今天分享一个思考。\n\n首先，数据很好。其次，成本很高。', '你们有没有这种感觉\n\n数据不错\n但是贵')
  assert.equal(m.removed.length, 3)
  assert.equal(m.added.length, 3)
  assert.equal(m.finalTagged, '【F1】你们有没有这种感觉\n\n【F2】数据不错\n【F3】但是贵')
})

test('只去掉句末标点、只改了空白：不算改了这句话', () => {
  const m = markChanges('今天上线了。\n明天再说。', '今天上线了\n明天再说')
  assert.deepEqual([m.removed, m.added], [[], []])
  assert.deepEqual(markChanges('一样的话', '一样的话').removed, [])
})

test('整体数字：一行写几句、行末标点、感叹号、表情、列表、引号、话题标签', () => {
  const s = textStats('大家好！今天说“一件事”。\n- 第一点\n- 第二点\n#标签 结束😂')
  assert.equal(s.lines, 4)
  assert.equal(s.sentencesPerLine, 1.3)
  assert.equal(s.linesEndingWithPunct, 1)
  assert.deepEqual([s.exclamations, s.emoji, s.listItems, s.quotes, s.hashtags], [1, 1, 2, 2, 1])
  assert.equal(textStats('').lines, 0)
})

test('核对漏项：模型没提到的编号都找得出来，写法不规范的编号也认', () => {
  const m = markChanges('甲句。乙句。丙句。', '子句。丑句。')
  assert.deepEqual(missingIds(m, [{ d: ['D1', 'd2'], f: ['【F1】'] }]), ['D3', 'F2'])
  assert.deepEqual(missingIds(m, [{ d: [1, 2, 3], f: [1, 2] }]), [])
  assert.deepEqual(missingIds(m, null), ['D1', 'D2', 'D3', 'F1', 'F2'])
  assert.equal(normalizeId('f 12'), 'F12')
  assert.equal(normalizeId(3, 'D'), 'D3')
  assert.equal(normalizeId('没有数字'), '')
})

test('几句拼回原文：同一行接着写，不同行换行，英文之间补空格', () => {
  const m = markChanges('甲。乙。', '但山顶那一下，值了。下次还去。\n另起一行')
  assert.equal(joinUnits(m.added), '但山顶那一下，值了。下次还去。\n另起一行')
  assert.equal(joinUnits(markChanges('a.', 'It works. Ship it.').added), 'It works. Ship it.')
  assert.equal(joinUnits([]), '')
})
