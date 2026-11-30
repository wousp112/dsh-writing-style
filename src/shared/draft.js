// 从一条回复里取出「成稿」。界面和测试都用，不依赖任何运行环境。

/** 这些标记的代码块是文字，不是代码。没有标记的也当文字。 */
const PROSE = new Set(['', 'text', 'txt', 'plain', 'plaintext', 'markdown', 'md', 'post', 'email', 'mail', 'message', 'tweet', '文本', '正文', '成稿', '帖子', '邮件'])

/**
 * 取出回复里的成稿，可能不止一份（比如给了两个版本）。
 * 改稿时编辑框里只该有成稿本身：开场白、配图建议、要用户确认的事都不属于它。
 * 模型按约定把成稿放在代码块里；回复里没有代码块时，整条回复就是成稿，只去掉「以下是……：」这样的引子。
 */
export function extractDrafts(reply) {
  const text = String(reply ?? '').replace(/\r\n/g, '\n')
  const drafts = []
  const fence = /(?:^|\n)[ \t]*(`{3,}|~{3,})([^\n]*)\n([\s\S]*?)\n[ \t]*\1[ \t]*(?=\n|$)/g
  for (const m of text.matchAll(fence)) {
    const lang = m[2].trim().toLowerCase()
    const body = m[3].replace(/^\n+|\s+$/g, '')
    if (body !== '' && PROSE.has(lang)) drafts.push(body)
  }
  if (drafts.length > 0) return drafts
  const whole = stripLead(text.trim())
  return whole === '' ? [] : [whole]
}

/** 回复里可以当成稿的代码块：{ lang, body }。写了编程语言的不算。 */
function draftBlocks(reply) {
  const text = String(reply ?? '').replace(/\r\n/g, '\n')
  const blocks = []
  for (const m of text.matchAll(/(?:^|\n)[ \t]*(`{3,}|~{3,})([^\n]*)\n([\s\S]*?)\n[ \t]*\1[ \t]*(?=\n|$)/g)) {
    const lang = m[2].trim().toLowerCase()
    if (m[3].trim() !== '' && PROSE.has(lang)) blocks.push({ lang, body: m[3] })
  }
  return blocks
}

/** 没写语言的代码块，看着是命令、代码、配置或日志，而不是一段给人读的话。 */
export function looksLikeCode(body) {
  const lines = String(body ?? '').split('\n').map(l => l.trim()).filter(Boolean)
  if (lines.length === 0) return true
  if (/^[{[<]/.test(lines[0])) return true
  const codey = lines.filter(l => /^(\$|#!|>>>|\/\/|npm |pnpm |yarn |npx |git |cd |ls |cat |curl |sudo |brew |pip3? |python3? |node |docker |dsh |export |echo |import |from |const |let |var |function |def |class |return |if \(|for \(|at )/.test(l)
    || /[;{}]$|=>|<\/|^\[?\d{4}-\d{2}-\d{2}[ T]\d{2}:\d{2}|^\d{2}:\d{2}:\d{2}|^[\w.-]+\s*[:=]\s*\S+$/.test(l)).length
  if (codey / lines.length >= 0.5) return true
  // 给人读的话，总有句读或者成段的中文。
  const text = lines.join('\n')
  const sentences = (text.match(/[。！？!?]|[.,，、；：]\s|[.,，、；：]$/gm) ?? []).length
  const cjk = (text.match(/[\u4e00-\u9fff]/g) ?? []).length
  return sentences === 0 && cjk < 10
}

/**
 * 这条回复是不是在交稿，要不要自动把成稿打开。
 * 必须看得到单独放着的成稿：读了卡却只是在反问、解释的回复不算。
 * loadedNow 是这一轮读了风格卡，模型明摆着在写稿，代码块里就是稿。
 * 否则是读过卡之后的后续回复：没写语言、看着像命令或代码的块不算，免得问个命令也弹出来。
 */
export function isDelivery(reply, { loadedNow = false } = {}) {
  const blocks = draftBlocks(reply)
  if (blocks.length === 0) return false
  if (loadedNow) return true
  return blocks.some(b => b.lang !== '' || !looksLikeCode(b.body))
}

/** 去掉开头那句引子：很短、以冒号结尾、后面还有正文。 */
function stripLead(text) {
  const at = text.indexOf('\n')
  if (at === -1) return text
  const first = text.slice(0, at).trim()
  const rest = text.slice(at + 1).trim()
  if (rest !== '' && first.length <= 40 && /[:：]$/.test(first)) return rest
  return text
}

/**
 * 把批注在正文里的位置找出来，用来高亮。正文被改过之后原句可能已经不在了，找不到的就不标。
 * 返回按位置排好、互不重叠的 [起, 止) 区间。
 */
export function commentRanges(text, comments) {
  const ranges = []
  for (const c of comments) {
    if (!c?.quote) continue
    const at = text.indexOf(c.quote)
    if (at !== -1) ranges.push([at, at + c.quote.length])
  }
  ranges.sort((a, b) => a[0] - b[0])
  const out = []
  for (const r of ranges) {
    const last = out[out.length - 1]
    if (last && r[0] < last[1]) last[1] = Math.max(last[1], r[1])
    else out.push([...r])
  }
  return out
}
