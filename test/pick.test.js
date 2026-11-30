// 自动查找里“分散取样”和“排短名单”的测试。
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { shortlist, spread } from '../src/shared/pick.js'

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
