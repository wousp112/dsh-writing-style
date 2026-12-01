// 逐句对比初稿和终稿，把改过的句子编上号。
// 提炼写法之前先由程序把改动数清楚：模型要逐句交代，程序再核对有没有漏掉的编号，不让它挑着看。
// 界面和测试都用，不依赖任何运行环境。

const CLOSERS = '"\'”’』」）)\\]'
/** 行首的列表记号（- 或 1. 这类），切句时要跟后面的话连在一起。 */
const LIST_MARK = /^\s*(?:[-*•·]|\d+[.、)）])\s+/
/** 一句话在哪里断：中文句末标点后面直接断；英文的要后面跟着空白和大写字母才断，免得切开 2.0 这样的数字。 */
const SENTENCE_BREAK = new RegExp(`(?<=[。！？；…][${CLOSERS}]*)(?![。！？；…${CLOSERS}])|(?<=[.!?][${CLOSERS}]*)\\s+(?=[A-Z"“'‘(\\[])`)
const ENDS_WITH_PUNCT = new RegExp(`[。.！!？?…][${CLOSERS}]*$`)

/** 一行切成句子。 */
function splitLine(line) {
  const mark = line.match(LIST_MARK)?.[0] ?? ''
  const body = line.slice(mark.length)
  const out = []
  for (const p of body.split(SENTENCE_BREAK).map(s => s.trim()).filter(Boolean)) {
    // 只有表情或标点的碎片，并回前一句。
    if (out.length > 0 && !/[\p{L}\p{N}]/u.test(p)) out[out.length - 1] += ` ${p}`
    else out.push(p)
  }
  if (out.length === 0) return body.trim() === '' ? [] : [line.trim()]
  out[0] = mark.trimStart() + out[0]
  return out
}

/** 全文切成句子，记下每句在第几行。空行不算句子，但行号照算，用来还原分段。 */
export function splitUnits(text) {
  const units = []
  String(text ?? '').replace(/\r\n/g, '\n').split('\n').forEach((line, row) => {
    if (line.trim() === '') return
    for (const part of splitLine(line.trim())) units.push({ text: part, row })
  })
  return units
}

const squash = s => s.replace(/\s+/g, '')
/** 比较两句是不是同一句：不计空白和句末标点。只改了句末标点的不算改了这句话，标点习惯由整体数字去看。 */
const sameKey = s => squash(s).replace(/[。.！!？?…，,；;：:、~～]+$/u, '')

/** 两串句子里一字不差（不计空白）的最长公共部分，返回各自被保留的下标。 */
function keptIndexes(a, b) {
  const n = a.length, m = b.length
  const table = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1))
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      table[i][j] = a[i] === b[j] ? table[i + 1][j + 1] + 1 : Math.max(table[i + 1][j], table[i][j + 1])
    }
  }
  const keptA = new Set(), keptB = new Set()
  let i = 0, j = 0
  while (i < n && j < m) {
    if (a[i] === b[j]) { keptA.add(i); keptB.add(j); i++; j++ } else if (table[i + 1][j] >= table[i][j + 1]) i++
    else j++
  }
  return [keptA, keptB]
}

/** 把带记号的句子按原来的行和空行拼回全文。 */
function retag(text, units, tags) {
  const rows = String(text ?? '').replace(/\r\n/g, '\n').split('\n')
  const byRow = new Map()
  units.forEach((u, k) => {
    const piece = tags.has(k) ? `【${tags.get(k)}】${u.text}` : u.text
    const prev = byRow.get(u.row)
    // 同一行的句子拼回去：英文之间补空格，中文之间不补。
    byRow.set(u.row, prev === undefined ? piece : `${prev}${/[\x21-\x7e]$/.test(prev) ? ' ' : ''}${piece}`)
  })
  return rows.map((_, row) => byRow.get(row) ?? '').join('\n').replace(/\n{3,}/g, '\n\n').trim()
}

/** 句子太多时逐句对比太慢，也超出一次调用看得过来的量。 */
export const MAX_UNITS = 400

/**
 * 找出改过的句子并编号。
 * removed：初稿里被改掉或删掉的句子，编号 D1、D2…；added：终稿里改出来或新加的句子，编号 F1、F2…。
 * draftTagged / finalTagged：全文，改过的句子前面带【D1】【F1】这样的记号，没动的不带。
 */
export function markChanges(draft, final) {
  const a = splitUnits(draft).slice(0, MAX_UNITS)
  const b = splitUnits(final).slice(0, MAX_UNITS)
  const [keptA, keptB] = keptIndexes(a.map(u => sameKey(u.text)), b.map(u => sameKey(u.text)))
  const removed = [], added = []
  const tagsA = new Map(), tagsB = new Map()
  a.forEach((u, k) => { if (!keptA.has(k)) { const id = `D${removed.length + 1}`; removed.push({ id, text: u.text, row: u.row }); tagsA.set(k, id) } })
  b.forEach((u, k) => { if (!keptB.has(k)) { const id = `F${added.length + 1}`; added.push({ id, text: u.text, row: u.row }); tagsB.set(k, id) } })
  return { removed, added, draftTagged: retag(draft, a, tagsA), finalTagged: retag(final, b, tagsB) }
}

/** 几句拼回原文的样子：同一行的接着写（英文之间补空格），不同行的换行。存改前改后的原句用，保证和稿子一致。 */
export function joinUnits(units) {
  let out = ''
  units.forEach((u, k) => {
    if (k === 0) out = u.text
    else if (u.row !== units[k - 1].row) out += `\n${u.text}`
    else out += `${/[\x21-\x7e]$/.test(out) ? ' ' : ''}${u.text}`
  })
  return out
}

const EMOJI = /\p{Extended_Pictographic}/gu
const count = (text, re) => (text.match(re) ?? []).length

/** 逐句对比看不出来的排版和标点习惯：断行、行末标点、感叹号、表情、列表、引号。 */
export function textStats(text) {
  const t = String(text ?? '').replace(/\r\n/g, '\n').trim()
  const lines = t.split('\n').map(s => s.trim()).filter(Boolean)
  const units = splitUnits(t)
  return {
    lines: lines.length,
    // 平均一行写几句：一句一行的人接近 1，成段写的人明显大于 1。
    sentencesPerLine: lines.length === 0 ? 0 : Math.round((units.length / lines.length) * 10) / 10,
    linesEndingWithPunct: lines.filter(l => ENDS_WITH_PUNCT.test(l)).length,
    exclamations: count(t, /[！!]/g),
    questions: count(t, /[？?]/g),
    emoji: count(t, EMOJI),
    listItems: lines.filter(l => LIST_MARK.test(l)).length,
    quotes: count(t, /[“”"「」『』]/g),
    bold: count(t, /\*\*[^*]+\*\*/g),
    hashtags: count(t, /(^|\s)#[^\s#]+/g),
  }
}

/** 模型有时把 D1 写成 1、"d1"、"【D1】"。认得出来的都认。prefix 用于只给了数字的情况。 */
export function normalizeId(id, prefix = '') {
  const m = String(id ?? '').toUpperCase().match(/([DF])?\s*(\d+)/)
  if (!m) return ''
  return `${m[1] ?? prefix}${Number(m[2])}`
}

/**
 * 核对模型交代的改动有没有漏句子。
 * changes 是模型给的 [{ d: ['D1'], f: ['F2'] }]；返回没被任何一处提到的编号。
 */
export function missingIds(marked, changes) {
  const seen = new Set()
  for (const c of Array.isArray(changes) ? changes : []) {
    for (const id of Array.isArray(c?.d) ? c.d : []) seen.add(normalizeId(id, 'D'))
    for (const id of Array.isArray(c?.f) ? c.f : []) seen.add(normalizeId(id, 'F'))
  }
  return [...marked.removed, ...marked.added].map(u => u.id).filter(id => !seen.has(id))
}
