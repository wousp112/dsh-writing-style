// 语言风格卡的本地明文存储。目录结构见 README。
// rules.jsonl 是规则真源：只追加和改状态，不压缩、不提炼、不设条数上限。
import { appendFileSync, existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { randomUUID } from 'node:crypto'

const now = () => new Date().toISOString()
const shortId = prefix => `${prefix}_${randomUUID().slice(0, 8)}`

function readJsonl(path) {
  if (!existsSync(path)) return []
  const rows = []
  for (const line of readFileSync(path, 'utf8').split('\n')) {
    if (line.trim() === '') continue
    try { rows.push(JSON.parse(line)) } catch { /* 用户手改坏的行：跳过，不让整张卡失效 */ }
  }
  return rows
}
function writeAtomic(path, text) {
  const tmp = `${path}.${process.pid}.tmp`
  writeFileSync(tmp, text)
  renameSync(tmp, path)
}
const writeJsonl = (path, rows) => writeAtomic(path, rows.map(r => JSON.stringify(r)).join('\n') + (rows.length > 0 ? '\n' : ''))
const appendJsonl = (path, row) => appendFileSync(path, JSON.stringify(row) + '\n')

/** 改动量：字符级编辑距离 ÷ 较长一方字数。 */
export function editRatio(a, b) {
  const s = [...a], t = [...b]
  const len = Math.max(s.length, t.length)
  if (len === 0) return 0
  let prev = Array.from({ length: t.length + 1 }, (_, i) => i)
  for (let i = 1; i <= s.length; i++) {
    const cur = [i]
    for (let j = 1; j <= t.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (s[i - 1] === t[j - 1] ? 0 : 1))
    }
    prev = cur
  }
  return prev[t.length] / len
}

export class StyleCardStore {
  constructor(root) {
    this.root = root
    this.ensureDefault()
  }

  /** 保证至少有一张卡。目录被用户清空或挪走后也能自己恢复。 */
  ensureDefault() {
    mkdirSync(join(this.root, 'cards'), { recursive: true })
    // 只在目录文件不存在时重建。文件在但读不懂（比如手改坏了）时不碰它，免得把用户的卡目录覆盖掉。
    if (existsSync(this.indexPath)) return
    this.writeIndex({ defaultCardId: 'default', cards: [] })
    this.createCard({ id: 'default', name: '我的语言风格', whenToUse: '以我本人口吻写给别人看的文字', notFor: '代码、技术文档、翻译别人的文字' })
  }

  get indexPath() { return join(this.root, 'index.json') }
  cardDir(id) {
    if (!/^[a-z0-9][a-z0-9_-]{0,40}$/.test(id)) throw new Error(`风格卡 id 不合法：${id}`)
    return join(this.root, 'cards', id)
  }
  file(id, name) { return join(this.cardDir(id), name) }

  readIndex() {
    try { return JSON.parse(readFileSync(this.indexPath, 'utf8')) } catch { return { defaultCardId: 'default', cards: [] } }
  }
  writeIndex(index) { writeAtomic(this.indexPath, JSON.stringify(index, null, 2) + '\n') }

  createCard({ id, name, whenToUse = '', notFor = '', language = '' }) {
    const index = this.readIndex()
    const cardId = id ?? shortId('card').replace('_', '-')
    if (index.cards.some(c => c.id === cardId)) throw new Error(`风格卡已存在：${cardId}`)
    mkdirSync(this.cardDir(cardId), { recursive: true })
    index.cards.push({ id: cardId, name, whenToUse, notFor, language, createdAt: now() })
    this.writeIndex(index)
    this.renderCardMd(cardId)
    return cardId
  }

  /** 改名称、适用场景、不适用场景。id 不变。 */
  updateCard(id, patch) {
    const index = this.readIndex()
    const card = index.cards.find(c => c.id === id)
    if (card === undefined) throw new Error('风格卡不存在')
    for (const key of ['name', 'whenToUse', 'notFor']) {
      if (typeof patch[key] === 'string') card[key] = patch[key].trim()
    }
    if (card.name === '') throw new Error('请填写风格卡名称')
    this.writeIndex(index)
    this.renderCardMd(id)
  }
  setDefaultCard(id) {
    const index = this.readIndex()
    if (!index.cards.some(c => c.id === id)) throw new Error('风格卡不存在')
    index.defaultCardId = id
    this.writeIndex(index)
  }
  /** 删除一张卡：整个目录挪进 trash/，不真删，用户可以手动找回。至少保留一张卡。 */
  deleteCard(id) {
    const index = this.readIndex()
    if (!index.cards.some(c => c.id === id)) throw new Error('风格卡不存在')
    if (index.cards.length <= 1) throw new Error('至少保留一张风格卡')
    const dir = this.cardDir(id)
    mkdirSync(join(this.root, 'trash'), { recursive: true })
    if (existsSync(dir)) renameSync(dir, join(this.root, 'trash', `${id}-${Date.now()}`))
    index.cards = index.cards.filter(c => c.id !== id)
    if (index.defaultCardId === id) index.defaultCardId = index.cards[0].id
    this.writeIndex(index)
  }

  /** 各会话手动选定的卡。存盘，重启 DSH 后仍然有效。 */
  get selectionsPath() { return join(this.root, 'selections.json') }
  selections() {
    try { return JSON.parse(readFileSync(this.selectionsPath, 'utf8')) } catch { return {} }
  }
  selectionOf(sessionId) {
    const id = sessionId ? this.selections()[sessionId] : undefined
    return id && this.readIndex().cards.some(c => c.id === id) ? id : undefined
  }
  setSelection(sessionId, cardId) {
    const all = this.selections()
    if (cardId) all[sessionId] = cardId
    else delete all[sessionId]
    writeAtomic(this.selectionsPath, JSON.stringify(all, null, 2) + '\n')
  }

  rules(id) { return readJsonl(this.file(id, 'rules.jsonl')) }
  edits(id) { return readJsonl(this.file(id, 'edits.jsonl')) }
  /** 北极星指标的原料：每次改稿的改动量，按时间顺序。只算真的改过字的。 */
  editRatios(id) { return this.edits(id).filter(e => e.ratio > 0).map(e => ({ at: e.createdAt, ratio: e.ratio })) }
  samples(id) { return readJsonl(this.file(id, 'samples.jsonl')) }
  pending(id) { return readJsonl(this.file(id, 'pending.jsonl')).filter(p => p.status === 'pending') }

  /** 卡目录，带现算的数量。 */
  listCards() {
    this.ensureDefault()
    const index = this.readIndex()
    return index.cards.map((c) => {
      const rules = this.rules(c.id)
      return {
        ...c, isDefault: c.id === index.defaultCardId,
        activeRules: rules.filter(r => r.status === 'active').length,
        samples: this.samples(c.id).length, pending: this.pending(c.id).length,
      }
    })
  }
  resolveCardId(id) {
    const index = this.readIndex()
    if (id && index.cards.some(c => c.id === id)) return id
    // 模型有时传的是卡的名称而不是 id。
    const byName = id ? index.cards.find(c => c.name === id) : undefined
    if (byName) return byName.id
    return index.cards.some(c => c.id === index.defaultCardId) ? index.defaultCardId : index.cards[0]?.id
  }

  /** items 可以是正文，也可以是 { text, title, where }：标题和具体来源一起存下来，列表里要显示。 */
  addSamples(id, items, source) {
    const rows = items.map((item) => {
      const { text, title, where } = typeof item === 'string' ? { text: item } : item
      return { id: shortId('s'), text, source, ...(title ? { title } : {}), ...(where ? { where } : {}), importedAt: now() }
    })
    for (const row of rows) appendJsonl(this.file(id, 'samples.jsonl'), row)
    this.renderCardMd(id)
    return rows.length
  }
  /**
   * 给早先导入、没记来源的范文补上标题和具体来源。
   * known 是「正文开头 → { title, where }」，来自一次查找读到的文件。返回补了几篇。
   */
  fillSampleSources(id, known) {
    const rows = this.samples(id)
    let filled = 0
    for (const row of rows) {
      if (row.where) continue
      const hit = known.get(row.text.slice(0, 200))
      if (hit === undefined || !hit.where) continue
      row.where = hit.where
      if (!row.title && hit.title) row.title = hit.title
      filled++
    }
    if (filled > 0) writeJsonl(this.file(id, 'samples.jsonl'), rows)
    return filled
  }
  removeSample(id, sampleId) {
    writeJsonl(this.file(id, 'samples.jsonl'), this.samples(id).filter(s => s.id !== sampleId))
    this.renderCardMd(id)
  }

  appendEdit(id, { sessionId, messageId, draft, final }) {
    // 同一份改稿重新提炼（比如上次没成功、点了重试）不重复记。
    const last = this.edits(id).at(-1)
    if (last !== undefined && last.messageId === messageId && last.draft === draft && last.final === final) return last
    const row = { id: shortId('e'), sessionId, messageId, draft, final, ratio: editRatio(draft, final), createdAt: now() }
    appendJsonl(this.file(id, 'edits.jsonl'), row)
    return row
  }
  /** 这个会话里模型最近一次读的是哪张卡。从各卡的事件记录里找，重启后也能找到。 */
  lastRetrievedCard(sessionId) {
    if (!sessionId) return undefined
    let best
    for (const card of this.readIndex().cards) {
      for (const e of readJsonl(this.file(card.id, 'events.jsonl'))) {
        if (e.type === 'retrieve' && e.sessionId === sessionId && (best === undefined || e.ts > best.ts)) best = { ts: e.ts, id: card.id }
      }
    }
    return best?.id
  }
  appendEvent(id, event) { appendJsonl(this.file(id, 'events.jsonl'), { ...event, ts: now() }) }

  addPending(id, editId, candidates) {
    const rows = candidates.map(c => ({
      id: shortId('p'), editId, rule: c.rule, before: c.before, after: c.after,
      // count：这条写法来自几处改动；evidence：没有原句对照时（整体上的写法）的依据。
      ...(c.count > 1 ? { count: c.count } : {}), ...(c.evidence ? { evidence: c.evidence } : {}),
      conflicts: c.conflicts ?? [], status: 'pending', createdAt: now(),
    }))
    for (const row of rows) appendJsonl(this.file(id, 'pending.jsonl'), row)
    return rows
  }

  /**
   * 新学到的写法和已有的一条完全相同：不新增，在那条上记一次「又出现了」，并存下这次的改前改后。
   * 已有的那条可以是生效的写法，也可以是还在待确认的。写法文字和原来的改前改后都不动。
   */
  noteRepeat(id, targetId, { before = '', after = '', editId } = {}) {
    const example = { before, after, edit_id: editId, at: now() }
    // 同一份改稿学第二遍（重试、再打开改过的稿重新学）不算又出现：它本来就来自这份改稿，或者这份改稿已经记过。
    const add = (target, sourceEdit) => {
      if (editId !== undefined && (editId === sourceEdit || (target.repeat_edits ?? []).includes(editId))) return false
      target.count = (target.count ?? 1) + 1
      if (editId !== undefined) target.repeat_edits = [...(target.repeat_edits ?? []), editId]
      if (before || after) target.examples = [...(target.examples ?? []), example]
      return true
    }
    const rules = this.rules(id)
    const rule = rules.find(r => r.id === targetId && r.status === 'active')
    if (rule !== undefined) {
      if (!add(rule, rule.source?.edit_id)) return false
      writeJsonl(this.file(id, 'rules.jsonl'), rules)
      this.renderCardMd(id)
      return true
    }
    const path = this.file(id, 'pending.jsonl')
    const all = readJsonl(path)
    const item = all.find(p => p.id === targetId && p.status === 'pending')
    if (item === undefined || !add(item, item.editId)) return false
    writeJsonl(path, all)
    return true
  }

  /** 用户确认或忽略一条候选。确认时：新规则入卡，冲突的旧规则标停用并注明被谁替代。 */
  resolvePending(id, pendingId, action) {
    const path = this.file(id, 'pending.jsonl')
    const all = readJsonl(path)
    const item = all.find(p => p.id === pendingId && p.status === 'pending')
    if (item === undefined) throw new Error('这条候选不存在或已处理')
    item.status = action === 'accept' ? 'accepted' : 'ignored'
    item.resolvedAt = now()
    let rule = null
    if (action === 'accept') {
      const rules = this.rules(id)
      rule = {
        id: `r_${String(rules.length + 1).padStart(4, '0')}`, rule: item.rule, before: item.before, after: item.after,
        ...(item.evidence ? { evidence: item.evidence } : {}),
        ...(item.count > 1 ? { count: item.count } : {}), ...(item.examples?.length ? { examples: item.examples } : {}), ...(item.repeat_edits?.length ? { repeat_edits: item.repeat_edits } : {}),
        source: { type: 'edit', edit_id: item.editId }, status: 'active',
        superseded_by: null, superseded_reason: null, created_at: now(),
      }
      for (const conflict of item.conflicts) {
        const old = rules.find(r => r.id === conflict.rule_id && r.status === 'active')
        if (old === undefined) continue
        old.status = 'superseded'
        old.superseded_by = rule.id
        old.superseded_reason = conflict.why ?? ''
      }
      rules.push(rule)
      writeJsonl(this.file(id, 'rules.jsonl'), rules)
    }
    writeJsonl(path, all)
    this.appendEvent(id, { type: action === 'accept' ? 'rule_accept' : 'rule_ignore', pendingId })
    this.renderCardMd(id)
    return rule
  }

  /** 删除、停用后恢复。恢复被替代的旧规则不会自动停用新规则，由用户自己决定。 */
  setRuleStatus(id, ruleId, status) {
    if (!['active', 'deleted'].includes(status)) throw new Error('状态只能是 active 或 deleted')
    const rules = this.rules(id)
    const rule = rules.find(r => r.id === ruleId)
    if (rule === undefined) throw new Error('规则不存在')
    rule.status = status
    if (status === 'active') { rule.superseded_by = null; rule.superseded_reason = null }
    writeJsonl(this.file(id, 'rules.jsonl'), rules)
    this.renderCardMd(id)
  }

  /** 用户自己改一条写法的文字。改前改后原句不动，记下改过的时间。 */
  updateRule(id, ruleId, text) {
    const clean = typeof text === 'string' ? text.trim() : ''
    if (clean === '') throw new Error('写法不能为空')
    const rules = this.rules(id)
    const rule = rules.find(r => r.id === ruleId)
    if (rule === undefined) throw new Error('规则不存在')
    if (rule.rule === clean) return
    rule.rule = clean
    rule.edited_at = now()
    writeJsonl(this.file(id, 'rules.jsonl'), rules)
    this.renderCardMd(id)
  }

  /** 给人看的视图。真源是 rules.jsonl / samples.jsonl。 */
  renderCardMd(id) {
    const card = this.readIndex().cards.find(c => c.id === id)
    if (card === undefined) return
    const rules = this.rules(id)
    const lines = [`# ${card.name}`, '', `适用：${card.whenToUse || '（未填）'}`, `不适用：${card.notFor || '（未填）'}`, '',
      '> 本文件由插件生成，只供阅读。要改规则，请在 DSH 的「语言风格卡」页面操作，或直接改同目录的 rules.jsonl。', '', '## 生效规则', '']
    for (const r of rules.filter(x => x.status === 'active')) {
      lines.push(`### [${r.id}] ${r.rule}${r.count > 1 ? `（出现 ${r.count} 次）` : ''}`, '', ...(r.before || r.after ? [`- 改前：${r.before}`, `- 改后：${r.after}`] : r.evidence ? [`- 依据：${r.evidence}`] : []), '')
    }
    const off = rules.filter(x => x.status !== 'active')
    if (off.length > 0) lines.push('## 已停用规则', '')
    for (const r of off) {
      const why = r.status === 'superseded' ? `被 ${r.superseded_by} 替代${r.superseded_reason ? `：${r.superseded_reason}` : ''}` : '已删除'
      lines.push(`### ~~[${r.id}] ${r.rule}~~（${why}）`, '', ...(r.before || r.after ? [`- 改前：${r.before}`, `- 改后：${r.after}`] : r.evidence ? [`- 依据：${r.evidence}`] : []), '')
    }
    lines.push(`## 范文（${this.samples(id).length} 篇，见 samples.jsonl）`, '')
    writeAtomic(this.file(id, 'card.md'), lines.join('\n'))
  }
}
