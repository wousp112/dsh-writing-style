// 给模型看的文本的测试。全部用虚构样本。
import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  TRIGGER_GUIDE, cardDirectory, extractPrompt, denoisePrompt, parseJson, pickEdits, pickPrompt, pickSamples, renderLoadResult, renderRules,
} from '../src/host/prompts.js'

const card = (over = {}) => ({ id: 'default', name: '我的语言风格', whenToUse: '写帖子', notFor: '代码', activeRules: 1, samples: 2, isDefault: true, ...over })
const rule = (id, text, status = 'active') => ({ id, rule: text, before: '改前句', after: '改后句', status })

test('卡目录：空卡不注入；选定的卡单独说明', () => {
  assert.equal(cardDirectory([card({ activeRules: 0, samples: 0 })]), '')
  const text = cardDirectory([card(), card({ id: 'mail', name: '英文邮件', isDefault: false })], 'mail')
  assert.match(text, /default｜我的语言风格/)
  assert.match(text, /用户在本会话选定了风格卡：mail/)
  assert.doesNotMatch(cardDirectory([card()], '不存在'), /选定/)
})

test('触发指引同时说明该调和不该调的场景', () => {
  assert.match(TRIGGER_GUIDE, /必须先调用 style_card_load/)
  assert.match(TRIGGER_GUIDE, /写代码、查资料/)
})

test('只渲染生效规则，带改前改后原句', () => {
  const text = renderRules([rule('r_0001', '句子要短'), rule('r_0002', '旧规则', 'superseded'), rule('r_0003', '删掉的', 'deleted')])
  assert.match(text, /\[r_0001\] 句子要短\n {2}改前：改前句\n {2}改后：改后句/)
  assert.doesNotMatch(text, /旧规则|删掉的/)
})

test('样本：预算内全给；超出时按与任务的字面重合度挑', () => {
  const samples = [{ text: '今天聊聊记账工具的图表功能' }, { text: '周末去爬山 风很大' }, { text: '记账工具又更新了' }]
  assert.equal(pickSamples(samples, '随便', 1000).length, 3)
  const picked = pickSamples(samples, '写一条关于记账工具的帖子', 22)
  assert.deepEqual(picked.map(s => s.text).sort(), ['今天聊聊记账工具的图表功能', '记账工具又更新了'])
})

test('改稿对：从最近的取，跳过没改字的，按时间正序给出', () => {
  const edits = [
    { draft: '很早的初稿', final: '很早的终稿', ratio: 0.2 },
    { draft: '没改', final: '没改', ratio: 0 },
    { draft: '较新初稿', final: '较新终稿', ratio: 0.3 },
    { draft: '最新初稿', final: '最新终稿', ratio: 0.3 },
  ]
  assert.deepEqual(pickEdits(edits, 16).map(e => e.draft), ['较新初稿', '最新初稿'])
  assert.equal(pickEdits(edits, 1000).length, 3)
})

test('工具返回：规则、样本、改稿对齐全；空卡有明确说法', () => {
  const text = renderLoadResult(card(), [rule('r_0001', '句子要短')], [{ text: '样本一' }, { text: '样本二' }], [{ text: '样本一' }],
    [{ draft: '初稿原文', final: '终稿原文', ratio: 0.5 }])
  assert.match(text, /<全部生效规则 共1条>/)
  assert.match(text, /给出1篇，共2篇/)
  assert.match(text, /<AI初稿>\n初稿原文\n<\/AI初稿>\n<用户终稿>\n终稿原文/)
  assert.match(text, /代码块里只放成稿本身/)
  assert.match(renderLoadResult(card(), [], [], []), /这张卡还是空的/)
})

test('抽规则提示词：先丢内容改动，再抽最多 2 条，并带上已有规则', () => {
  const text = extractPrompt('[r_0001] 句子要短', '初稿原文', '终稿原文')
  assert.match(text, /第一步：列出属于内容改动的差异/)
  assert.match(text, /最多 2 条/)
  assert.match(text, /用大白话写/)
  assert.match(text, /<已有规则>\n\[r_0001\] 句子要短/)
  assert.match(extractPrompt('', 'a', 'b'), /（暂无）/)
})

test('去噪提示词给每段编号', () => {
  assert.match(denoisePrompt(['甲', '乙']), /【1】甲\n\n【2】乙/)
})

test('从模型输出里取 JSON：容忍前后废话和代码围栏', () => {
  assert.deepEqual(parseJson('好的：\n```json\n{"candidates": []}\n```'), { candidates: [] })
  assert.deepEqual(parseJson('[{"n":1,"label":"self"}] 以上'), [{ n: 1, label: 'self' }])
  assert.equal(parseJson('没有 JSON'), null)
  assert.equal(parseJson('{坏的'), null)
})

test('挑选提示词：要求判断像不像本人写的，并打 1–5 分', () => {
  const text = pickPrompt([{ title: '周报', snippet: '这周做了三件事' }, { title: '转载', snippet: '来源：某某日报' }])
  assert.match(text, /【1】标题：周报\n这周做了三件事/)
  assert.match(text, /"score": 1 到 5/)
  assert.match(text, /看不出是本人自己写的，就判 false/)
})
