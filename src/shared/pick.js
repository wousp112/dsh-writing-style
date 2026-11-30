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
 * 不用模型就能看出来的「不是随手写的」：AI 助手生成的记录、复盘、纪要、调研，
 * 通篇是标题、列表和表格，或者用第三人称称呼「用户」。这类文字不发给模型，直接不要。
 * 返回原因；看不出来就返回空串，交给模型判断。
 * 阈值是在带标签的样本上定的：40 篇本人写的帖子里只误伤 1 篇纯清单。
 */
export function looksGenerated(text) {
  const head = String(text ?? '').slice(0, 3000)
  const lines = head.split('\n').map(l => l.trim()).filter(Boolean)
  const structured = lines.filter(l => /^(#{1,6}\s|[-*+]\s|\d+[.)]\s|\|.*\||>\s?)/.test(l)).length
  if (lines.length >= 8 && structured / lines.length >= 0.6) return '通篇是标题和列表'
  const third = head.match(/用户(原话|说|表示|反馈|要求|决定|同意|提到|没有|愿意|转述)|(?:^|[^a-z])the user\b/gi) ?? []
  if (third.length >= 2) return '用第三人称写「用户」'
  const labels = head.match(/\*\*[^*\n]{1,24}\*\*/g) ?? []
  if (labels.length >= 4) return '通篇是加粗的小标题'
  return ''
}

/** 同一个系列的标题：把数字抹掉后相同，比如按日期命名的周报、日记。 */
const seriesOf = item => (item.title ? `${item.source}|${String(item.title).replace(/\d+/g, '#')}` : `id|${item.id}`)
/** 短名单里同一个系列最多收几篇。样本要各有侧重，同一种东西收多了没有用。 */
const SERIES_CAP = 2

/**
 * 从模型判断过的候选里排出短名单，返回入选的 id 集合。
 * 只收模型认为像本人写的；各来源轮流出一篇，每个来源里分数高的先出；同一个系列最多两篇；最多 cap 篇。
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
  const taken = new Map()
  // 各来源轮流出；轮到的来源跳过已经收满的系列，拿下一篇。
  for (let progressed = true; progressed && out.size < cap;) {
    progressed = false
    for (const q of queues) {
      while (q.length > 0 && (taken.get(seriesOf(q[0])) ?? 0) >= SERIES_CAP) q.shift()
      if (q.length === 0 || out.size >= cap) continue
      const item = q.shift()
      taken.set(seriesOf(item), (taken.get(seriesOf(item)) ?? 0) + 1)
      out.add(item.id)
      progressed = true
    }
  }
  return out
}
