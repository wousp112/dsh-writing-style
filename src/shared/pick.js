// 自动查找里两步“挑”的纯函数。Host 和界面都用，不依赖任何运行环境。

/**
 * 从按时间从新到旧排好的条目里分散取 n 个：一半取最近的，一半在其余里均匀取。
 * 只看最近的会漏掉早些时候写的东西；写法样本要新旧都有。
 * round 从 0 起，每加 1 换一批：最近那一半往后挪一个窗口，均匀取的那一半错开位置。
 */
export function spread(items, n, round = 0) {
  if (items.length <= n) return [...items]
  const half = Math.ceil(n / 2)
  const picked = new Set()
  const start = (round * half) % items.length
  for (let i = 0; i < half; i++) picked.add((start + i) % items.length)
  const rest = []
  for (let i = 0; i < items.length; i++) if (!picked.has(i)) rest.push(i)
  const want = n - half
  const step = rest.length / want
  for (let i = 0; i < want && rest.length > 0; i++) {
    let at = Math.floor(i * step + (round % 3) * step / 3) % rest.length
    // 落在已经取过的位置上就往后找一个空位。
    for (let tries = 0; tries < rest.length && picked.has(rest[at]); tries++) at = (at + 1) % rest.length
    picked.add(rest[at])
  }
  return [...picked].sort((a, b) => a - b).map(i => items[i])
}

/**
 * 从模型判断过的候选里排出短名单，返回入选的 id 集合。
 * 只收模型认为像本人写的；各来源轮流出一篇，每个来源里分数高的先出；最多 cap 篇。
 * 写稿时一次能读进去的样本大约就是这个量，多导入的用不上。
 */
export function shortlist(items, cap = 18) {
  const groups = new Map()
  for (const item of items) {
    if (item.recommend !== true) continue
    if (!groups.has(item.source)) groups.set(item.source, [])
    groups.get(item.source).push(item)
  }
  const queues = [...groups.values()].map(g => g.map((item, i) => ({ item, i })).sort((a, b) => (b.item.score ?? 0) - (a.item.score ?? 0) || a.i - b.i).map(x => x.item))
  const out = new Set()
  for (let i = 0; out.size < cap && queues.some(q => i < q.length); i++) {
    for (const q of queues) if (i < q.length && out.size < cap) out.add(q[i].id)
  }
  return out
}
