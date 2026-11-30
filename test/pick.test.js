// 自动查找里“分散取样”和“排短名单”的测试。
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { looksGenerated, shortlist, spread } from '../src/shared/pick.js'

const range = n => Array.from({ length: n }, (_, i) => i)

test('分散取样：不够就全给；够的话一半取最近的，一半在其余里均匀取', () => {
  assert.deepEqual(spread(range(5), 10), range(5))
  const picked = spread(range(100), 10)
  assert.equal(picked.length, 10)
  assert.equal(new Set(picked).size, 10, '不重复')
  assert.deepEqual(picked.slice(0, 5), [0, 1, 2, 3, 4], '前一半是最近的')
  assert.ok(picked[9] >= 80, '后一半一直取到很早以前的')
  assert.deepEqual([...picked].sort((a, b) => a - b), picked, '仍按从新到旧排')
})

test('分散取样：换一批时取到的大多是没看过的', () => {
  const first = new Set(spread(range(200), 20, 0))
  const second = spread(range(200), 20, 1)
  assert.equal(second.length, 20)
  assert.ok(second.filter(x => first.has(x)).length <= 2)
  // 候选很少时换多少批都不出错
  for (let r = 0; r < 8; r++) assert.equal(new Set(spread(range(13), 10, r)).size, 10)
})

test('短名单：只收像本人写的；各来源轮流出，分数高的先出；不超过上限', () => {
  const item = (id, source, recommend, score) => ({ id, source, recommend, score })
  const items = [
    item('n1', '备忘录', true, 3), item('n2', '备忘录', true, 5), item('n3', '备忘录', false, 5),
    item('o1', 'Obsidian', true, 4), item('o2', 'Obsidian', true, 2),
    item('d1', '文档和桌面', true, 1),
  ]
  assert.deepEqual([...shortlist(items, 4)], ['n2', 'o1', 'd1', 'n1'])
  assert.equal(shortlist(items, 18).has('n3'), false, '模型说不像的不进短名单')
  assert.equal(shortlist(items, 18).size, 5)
  assert.equal(shortlist([], 18).size, 0)
})

test('短名单：一个来源条数很多时不会占满名额', () => {
  const many = Array.from({ length: 50 }, (_, i) => ({ id: `d${i}`, source: '文档和桌面', recommend: true, score: 5 }))
  const few = Array.from({ length: 3 }, (_, i) => ({ id: `n${i}`, source: '备忘录', recommend: true, score: 2 }))
  const picked = shortlist([...many, ...few], 18)
  assert.equal(picked.size, 18)
  assert.equal(few.filter(x => picked.has(x.id)).length, 3)
})

test('短名单：同一个系列最多两篇，名额让给别的', () => {
  const item = (id, title, score) => ({ id, title, source: '桌面', recommend: true, score })
  const items = [
    item('w1', '周报-2026-03-01', 5), item('w2', '周报-2026-03-08', 5), item('w3', '周报-2026-03-15', 5), item('w4', '周报-2026-03-22', 5),
    item('a', '删功能这件事', 3), item('b', '入群自我介绍', 2),
  ]
  assert.deepEqual([...shortlist(items, 4)], ['w1', 'w2', 'a', 'b'])
  // 标题不同的不算一个系列
  assert.equal(shortlist([item('x', '周报', 5), item('y', '日记', 5), item('z', '随笔', 5)], 18).size, 3)
})

test('不用模型就能看出不是随手写的：通篇标题列表、第三人称写「用户」、通篇加粗小标题', () => {
  const report = ['# 周复盘', '## 结论', '- 训练 2 次', '- 睡眠 4 晚有记录', '## 问题', '1. 饮食记录缺失', '2. 体重只有 1 个数', '- 下周提醒'].join('\n')
  assert.equal(looksGenerated(report), '通篇是标题和列表')
  assert.equal(looksGenerated('本次运行检查了最近一周的记录。用户表示这周在赶上线。用户提到周三睡得很晚。'), '用第三人称写「用户」')
  assert.equal(looksGenerated('**结论**：选 B。**方案 A**：快。**方案 B**：稳。**方案 C**：免费。'), '通篇是加粗的小标题')
  // 本人随手写的：分行、口语、偶尔有一两条列表，都不算
  assert.equal(looksGenerated('今天把周报工具又砍了一半功能\n说实话 之前做得太贪了\n啥都想塞进去\n结果自己都懒得打开'), '')
  assert.equal(looksGenerated('做产品最容易骗自己的一句话，就是用户会喜欢的。你问过吗？\n\n我上周拿原型给 6 个人看，4 个人连入口都没找到。'), '')
  assert.equal(looksGenerated('这周三件事：\n- 登录页上线\n- 导出修好了\n剩下的下周再说，先睡觉。'), '')
  assert.equal(looksGenerated(''), '')
})
