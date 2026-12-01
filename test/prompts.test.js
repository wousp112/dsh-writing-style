// 给模型看的文本的测试。全部用虚构样本。
import { test } from 'node:test'
import { markChanges, textStats } from '../src/shared/changes.js'
import assert from 'node:assert/strict'
import {
  TRIGGER_GUIDE, cardDirectory, extractMorePrompt, extractPrompt, readExtraction, renderKnown, renderStats, denoisePrompt, parseJson, pickEdits, pickPrompt, pickSamples, renderLoadResult, renderRules,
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
  // 整体上的写法没有原句对照：不打空的改前改后，有依据就写依据。
  assert.equal(renderRules([{ id: 'r_0009', rule: '一句一行', before: '', after: '', evidence: '初稿一行 4 句', status: 'active' }]), '[r_0009] 一句一行\n  依据：初稿一行 4 句')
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

const pair = (draft, final) => ({ marked: markChanges(draft, final), stats: { draft: textStats(draft), final: textStats(final) } })

test('提炼提示词：逐句交代、不设条数上限、带上已有写法和整体对比', () => {
  const text = extractPrompt({ known: '[r_0001] 句子要短', ...pair('大家好！今天说个事。\n第二行没动。', '说个事\n第二行没动') })
  assert.match(text, /每个 D、每个 F 都必须出现在某一处里/)
  assert.match(text, /没有条数上限/)
  assert.doesNotMatch(text, /最多 2 条/)
  assert.match(text, /大白话/)
  assert.match(text, /<已有写法>\n\[r_0001\] 句子要短/)
  assert.match(text, /<初稿>\n【D1】大家好！【D2】今天说个事。\n第二行没动。\n<\/初稿>/)
  assert.match(text, /<终稿>\n【F1】说个事\n第二行没动\n<\/终稿>/)
  assert.match(text, /感叹号：初稿 1 个，终稿 0 个/)
  assert.match(extractPrompt(pair('a', 'b')), /（暂无）/)
  assert.doesNotMatch(text, /用户的批注/)
  assert.match(extractPrompt({ ...pair('甲', '甲'), comments: [{ quote: '甲', note: '太正式' }] }), /针对「甲」：太正式/)
})

test('整体对比只列差别明显的，不给篇幅', () => {
  const same = pair('第一句。第二句。', '第一句。第三句。')
  assert.equal(renderStats(same.stats), '')
  const lines = renderStats(pair('第一句。第二句。第三句。第四句。', '第一句\n第二句\n第三句\n第四句').stats)
  assert.match(lines, /平均一行写几句：初稿 4，终稿 1/)
  assert.match(lines, /行末带句号、问号、叹号的行：初稿 1 行里有 1 行，终稿 4 行里有 0 行/)
  assert.doesNotMatch(lines, /字数/)
  // 两稿都是一整段：一行几句的变化只是句子多了少了，不列。
  assert.doesNotMatch(renderStats(pair('甲。乙。丙。', '甲。乙。丙。丁。').stats), /平均一行/)
})

test('已有写法：生效的和待确认的都列出来，停用的不列', () => {
  const text = renderKnown([{ id: 'r_0001', rule: '句子要短', status: 'active' }, { id: 'r_0002', rule: '旧的', status: 'superseded' }], [{ id: 'p_ab', rule: '不用感叹号' }])
  assert.equal(text, '[r_0001] 句子要短\n[p_ab] 不用感叹号（待确认）')
})

test('补问提示词：只问漏掉的句子，带上已经归纳出的写法', () => {
  const text = extractMorePrompt({ marked: markChanges('甲句。乙句。', '子句。丑句。'), missing: ['D2', 'F2'], rules: ['句子要短'] })
  assert.match(text, /请只看这几句：D2、F2/)
  assert.match(text, /<已经归纳出的写法>\n- 句子要短/)
})

test('读模型的回答：编号写法不规范也认，不存在的编号丢掉，没有 rules 就算读不出来', () => {
  const marked = markChanges('甲句。乙句。', '子句。')
  assert.equal(readExtraction(null, marked), null)
  assert.equal(readExtraction({ changes: [] }, marked), null)
  const got = readExtraction({
    changes: [{ id: 1, d: ['d1', 'D9'], f: [1], kind: 'style', what: '换了说法' }, { id: 2, d: 'D2', kind: 'content' }, { id: 3, d: ['D7'] }],
    rules: [{ rule: ' 句子要短 ', from: [1, '2'], same_as: '[r_0001]', conflicts: [{ rule_id: '[r_0002]', why: '相反' }] }, { rule: '' }, { nope: 1 }],
  }, marked)
  assert.deepEqual(got.changes, [{ id: 1, d: ['D1'], f: ['F1'], kind: 'style', what: '换了说法' }, { id: 2, d: ['D2'], f: [], kind: 'content', what: '' }])
  assert.deepEqual(got.rules, [{ rule: '句子要短', from: [1, 2], evidence: '', sameAs: 'r_0001', conflicts: [{ rule_id: 'r_0002', why: '相反' }] }])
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

test('写稿时给模型的写法带上出现过几次', () => {
  assert.match(renderRules([{ id: 'r_0001', rule: '句子要短', status: 'active', count: 3 }]), /\[r_0001\] 句子要短（改稿里出现过 3 次）/)
  assert.doesNotMatch(renderRules([{ id: 'r_0001', rule: '句子要短', status: 'active' }]), /出现过/)
})
