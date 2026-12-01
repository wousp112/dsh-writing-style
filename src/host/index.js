// DSH 语言风格卡插件：Host 侧入口。
// 做四件事：本地存储、style_card_load 工具、系统提示注入、给界面用的 /api/style-card/* 路由。
import { defineTool } from '@deepseek-ai/dsh-tools'
import { readFileSync } from 'node:fs'
import { dshHomePath } from '@deepseek-ai/dsh-home-paths'
import { StyleCardStore } from './store.js'
import { createSources, detectSources, listFolder } from './sources.js'
import {
  DENOISE_SYSTEM, EXTRACT_SYSTEM, PICK_SYSTEM, REVISE_SYSTEM, TRIGGER_GUIDE, pickPrompt, revisePrompt, cardDirectory, denoisePrompt, extractMorePrompt, extractPrompt, readExtraction, renderKnown, renderStats,
  parseJson, pickEdits, pickSamples, renderLoadResult, renderRules,
} from './prompts.js'
import { looksGenerated } from '../shared/pick.js'
import { joinUnits, markChanges, missingIds, textStats } from '../shared/changes.js'

export const name = 'style-card'
export const inject = ['tools', 'systemPrompt']

/** 样本字符预算。超过后按与任务的字面重合度挑选。 */
const SAMPLE_BUDGET_CHARS = 20000
/** 历史改稿对的字符预算。从最近的往回取。 */
const EDIT_BUDGET_CHARS = 8000
const API = '/api/style-card'
/** 一次改稿里，没被模型交代的句子占到这个比例（且不少于 2 句）就补问一次。 */
const FOLLOW_UP_SHARE = 0.1
/** 一次改稿最多交出多少条待确认的写法。只是防止异常输出刷屏，正常改稿到不了。 */
const MAX_CANDIDATES = 40

/** 各来源轮流取最新的一篇，直到取满。条数多的来源不会把名额占满。 */
export function shareSlots(groups, limit) {
  const out = []
  for (let i = 0; out.length < limit && groups.some(g => i < g.length); i++) {
    for (const g of groups) if (i < g.length && out.length < limit) out.push(g[i])
  }
  return out
}

/** 后台代码的版本。页面拿它和自己的版本比，不一致说明插件更新后还没重启。 */
const VERSION = (() => { try { return JSON.parse(readFileSync(new URL('../../package.json', import.meta.url), 'utf8')).version } catch { return '' } })()

const json = (status, body) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8' } })

export function apply(ctx) {
  const store = new StyleCardStore(dshHomePath('style-cards'))
  /** 会话里用户手动选定的风格卡（只在有 ≥2 张卡时界面才提供入口）。 */
  const selected = { get: sessionId => store.selectionOf(sessionId) }
  /** 会话里模型最近一次实际拉取的卡。改稿学到的规则记到这张卡上。内存里没有时回查事件记录。 */
  const loadedCache = new Map()
  const lastLoaded = {
    set: (sessionId, cardId) => loadedCache.set(sessionId, cardId),
    get: (sessionId) => {
      if (!loadedCache.has(sessionId)) loadedCache.set(sessionId, store.lastRetrievedCard(sessionId))
      return loadedCache.get(sessionId)
    },
  }

  // ---- 系统提示：固定的触发指引 + 会变的卡目录 ----
  // 空卡也注入：用户不贴真稿、直接让模型写，也能从第一次改稿开始学。
  const hasContent = () => store.listCards().length > 0
  ctx.systemPrompt.section({
    name: 'style-card:guide', order: 3200, interpolate: false,
    text: () => (hasContent() ? TRIGGER_GUIDE : ''),
  })
  ctx.systemPrompt.context({
    name: 'style-card:directory', order: 4200, interpolate: false,
    text: (context) => {
      const sessionId = context?.agent?.session?.id
      return cardDirectory(store.listCards(), selected.get(sessionId))
    },
  })

  // ---- 工具：一次返回完整规则和样本 ----
  ctx.tools.register(defineTool({
    name: 'style_card_load',
    description: '加载用户的语言风格卡：全部生效规则（含改前/改后原句）和用户真实写过的样本。替用户写以本人口吻对外发出的文字之前调用。',
    parameters: {
      task: { type: 'string', required: true, description: '一句话说明这次要写什么' },
      card: { type: 'string', description: '风格卡 id。有多张卡时按每张卡的适用场景挑一张；不填则用默认卡' },
    },
    output: {
      schema: { type: 'string' },
      render: (_args, value) => [{ type: 'text', text: value }],
    },
    async execute(args, exec) {
      const sessionId = exec?.agent?.session?.id
      // 用户手动指定的卡优先于模型自己挑的。
      const cardId = store.resolveCardId(selected.get(sessionId) ?? args.card)
      if (cardId === undefined) return '用户还没有语言风格卡，按你平常的方式写。'
      const card = store.readIndex().cards.find(c => c.id === cardId)
      const rules = store.rules(cardId)
      const samples = store.samples(cardId)
      const picked = pickSamples(samples, String(args.task ?? ''), SAMPLE_BUDGET_CHARS)
      const edits = pickEdits(store.edits(cardId), EDIT_BUDGET_CHARS)
      if (sessionId) lastLoaded.set(sessionId, cardId)
      store.appendEvent(cardId, { type: 'retrieve', sessionId, samplesGiven: picked.length, editsGiven: edits.length })
      const text = renderLoadResult(card, rules, samples, picked, edits)
      // 用户钉了卡而模型想用另一张：说明原因，免得模型以为拿错了再调一次。
      const pinned = selected.get(sessionId)
      return pinned && args.card && store.resolveCardId(args.card) !== pinned
        ? `用户在本会话指定了这张风格卡，所以没有用你选的那张。不要再次调用本工具。\n\n${text}`
        : text
    },
  }))

  // ---- 用当前会话的模型做一次性调用（抽规则、去噪） ----
  async function routeFor(sessionId) {
    const pick = v => (v?.provider && v?.model ? { provider: v.provider, model: v.model } : undefined)
    if (sessionId) {
      const controller = ctx.get('sessionController')
      const found = typeof controller?.resolveAgent === 'function' ? await controller.resolveAgent(sessionId) : undefined
      const agent = found?.agent
      if (agent !== undefined) {
        const state = ctx.get('sessionProjections')?.stateOf?.(agent.session, 'modelSelection')
        const route = pick(state?.pending) ?? pick(agent.session.requestHeader?.()?.config) ?? pick(state?.lastUsed)
        if (route) return route
      }
    }
    const fallback = pick(ctx.get('agentDefaultModel')?.currentSelection?.())
    if (fallback === undefined) throw new Error('没有可用的模型。请先在 DSH 里选好模型并发过一条消息。')
    return fallback
  }
  /** 用这个模型支持的最低推理强度准备调用；拿不到或不支持就用默认的。 */
  async function prepareFast(llm, route, signal) {
    const base = await llm.prepareCall(route, signal)
    const lowest = base.modelInfo?.reasoning?.efforts?.[0]?.id ?? 'low'
    if (lowest === base.config?.reasoningEffort) return base
    try { return await llm.prepareCall({ ...route, reasoningEffort: lowest }, signal) } catch { return base }
  }
  /** 界面传来的批注：只留有引用原句和意见的，各自截到合理长度。 */
  const cleanComments = comments => (Array.isArray(comments) ? comments : [])
    .map(c => ({ quote: String(c?.quote ?? '').trim().slice(0, 300), note: String(c?.note ?? '').trim().slice(0, 500) }))
    .filter(c => c.note !== '')
    .slice(0, 20)
  /** 一次辅助调用最长等多久。不跟着页面请求的信号走：桌面版里那个信号可能提前中断。 */
  const ASK_TIMEOUT_MS = 120_000
  async function askModel(sessionId, system, text, _signal, { fast = false } = {}) {
    const llm = ctx.get('llm')
    if (llm === undefined) throw new Error('DSH 的模型服务不可用')
    const route = await routeFor(sessionId)
    const run = async (useFast) => {
      const signal = AbortSignal.timeout(useFast ? ASK_TIMEOUT_MS / 2 : ASK_TIMEOUT_MS)
      // 这是辅助调用，不属于主会话的对话轮次，所以不带 sessionId。
      const prepared = useFast ? await prepareFast(llm, route, signal) : await llm.prepareCall(route, signal)
      let out = ''
      for await (const chunk of prepared.stream({
        ...prepared.config, tools: [], system, signal,
        messages: [{ role: 'user', content: [{ type: 'text', text }] }],
      })) {
        if (chunk.type === 'text-delta') out += chunk.text ?? ''
        if (chunk.type === 'finish' && chunk.reason?.kind !== 'stop') {
          const f = chunk.reason?.failure
          const detail = [f?.code, f?.status, f?.message].filter(x => x !== undefined && x !== '').join(' ')
          throw new Error(`模型没有正常结束（${chunk.reason?.kind ?? '未知'}${detail ? `：${detail.slice(0, 300)}` : ''}）`)
        }
      }
      return out
    }
    if (!fast) return run(false)
    // 最低强度的调用不成功时，用默认配置再试一次；超时不重试，免得让人等两遍。
    try { return await run(true) } catch (first) {
      if (first?.name === 'TimeoutError' || first?.name === 'AbortError') throw new Error('模型太久没有回应')
      try { return await run(false) } catch (second) {
        const a = String(first?.message ?? first), b = String(second?.message ?? second)
        throw new Error(a === b ? b : `${b}（最低强度时：${a}）`)
      }
    }
  }

  // ---- 路由 ----
  const handlers = {
    /** 界面读取全部状态。 */
    async state() {
      const cards = store.listCards()
      return {
        cards, root: store.root, version: VERSION,
        detail: Object.fromEntries(cards.map(c => [c.id, {
          rules: store.rules(c.id), samples: store.samples(c.id), pending: store.pending(c.id), editRatios: store.editRatios(c.id),
        }])),
      }
    },
    async 'card/create'({ name, whenToUse, notFor }) {
      if (typeof name !== 'string' || name.trim() === '') throw new Error('请填写风格卡名称')
      return { id: store.createCard({ name: name.trim(), whenToUse: whenToUse ?? '', notFor: notFor ?? '' }) }
    },
    async 'card/update'({ cardId, name, whenToUse, notFor }) {
      store.updateCard(cardId, { name, whenToUse, notFor })
      return {}
    },
    async 'card/default'({ cardId }) {
      store.setDefaultCard(cardId)
      return {}
    },
    async 'card/delete'({ cardId }) {
      store.deleteCard(cardId)
      for (const [k, v] of loadedCache) if (v === cardId) loadedCache.delete(k)
      return {}
    },
    /** 界面问：这个会话当前选的是哪张卡。 */
    async selection({ sessionId }) {
      return { cardId: selected.get(sessionId) ?? null }
    },
    async select({ sessionId, cardId }) {
      if (typeof sessionId !== 'string' || sessionId === '') throw new Error('缺少会话')
      store.setSelection(sessionId, cardId ? store.resolveCardId(cardId) : null)
      return { cardId: selected.get(sessionId) ?? null }
    },
    async event({ cardId, type, sessionId }) {
      if (!['edit_open'].includes(type)) throw new Error('未知事件')
      store.appendEvent(store.resolveCardId(cardId ?? lastLoaded.get(sessionId) ?? selected.get(sessionId)), { type, sessionId })
      return {}
    },
    /** 按批注改稿：把稿子和批注交给模型，在原地改，返回改好的全文。不写进对话。 */
    async revise({ sessionId, text, comments, cardId }, signal) {
      const notes = cleanComments(comments)
      if (typeof text !== 'string' || text.trim() === '') throw new Error('没有可修改的稿子')
      if (notes.length === 0) throw new Error('还没有批注')
      const id = store.resolveCardId(cardId ?? lastLoaded.get(sessionId) ?? selected.get(sessionId))
      const rules = renderRules(store.rules(id))
      const raw = await askModel(sessionId, REVISE_SYSTEM, revisePrompt(text, notes, rules), signal)
      // 模型偶尔还是会包一层代码块，去掉。
      const revised = raw.trim().replace(/^(`{3,}|~{3,})[^\n]*\n([\s\S]*?)\n\1\s*$/, '$2').trim()
      if (revised === '') throw new Error('无法按批注修改，请重试')
      store.appendEvent(id, { type: 'revise', sessionId, comments: notes.length })
      return { text: revised }
    },
    /**
     * 改稿后记住改法：存下初稿和终稿，提炼写法，放进待确认队列。绝不直接改卡。
     * 做法：程序先逐句对比、给改过的句子编号；模型逐句交代每一处改了什么，再归纳成写法；
     * 程序核对有没有漏掉的句子，漏得多就只针对漏掉的再问一次。改了多少种就交多少条，没有上限。
     */
    async learn({ sessionId, messageId, draft, final, cardId, comments }, signal) {
      if (typeof draft !== 'string' || typeof final !== 'string') throw new Error('缺少初稿或终稿')
      const id = store.resolveCardId(cardId ?? lastLoaded.get(sessionId) ?? selected.get(sessionId))
      const edit = store.appendEdit(id, { sessionId, messageId, draft, final })
      store.appendEvent(id, { type: 'edit_commit', sessionId, editId: edit.id, ratio: edit.ratio })
      const notes = cleanComments(comments)
      const none = { cardId: id, ratio: edit.ratio, candidates: [], summary: { sentences: 0, changes: 0, content: 0, known: 0 } }
      // 一个字没改、也没写批注：没有可学的。只写了批注没改字，批注本身就是意见，照样学。
      if (draft.trim() === final.trim() && notes.length === 0) return { ...none, ratio: 0 }
      const marked = markChanges(draft, final)
      const stats = { draft: textStats(draft), final: textStats(final) }
      const total = marked.removed.length + marked.added.length
      // 只动了换行和句末标点时，逐句对比看不出来，由整体数字去判断。
      // 句子一字没动、排版和标点也没有明显差别、又没有批注（比如只调了空格）：没什么可学的，不花这次调用。
      if (total === 0 && renderStats(stats) === '' && notes.length === 0) return none
      const active = store.rules(id).filter(r => r.status === 'active')
      const waiting = store.pending(id)
      const ask = async (text) => {
        // 回答读不出来时重问一次。读不出来不能当成「没学到」，否则界面会说这次改的只是内容。
        for (let attempt = 0; attempt < 2; attempt++) {
          const got = readExtraction(parseJson(await askModel(sessionId, EXTRACT_SYSTEM, text, signal)), marked)
          if (got !== null) return got
        }
        throw new Error('模型的回答读不出来，请重试')
      }
      const got = await ask(extractPrompt({ known: renderKnown(active, waiting), marked, stats, comments: notes }))
      const missing = missingIds(marked, got.changes)
      if (missing.length >= Math.max(2, Math.ceil(total * FOLLOW_UP_SHARE))) {
        // 补问失败不影响已经拿到的结果。
        try {
          const more = await ask(extractMorePrompt({ marked, missing, rules: got.rules.map(r => r.rule) }))
          got.changes.push(...more.changes)
          got.rules.push(...more.rules)
        } catch { /* 第一轮的结果照常用 */ }
      }
      const unitOf = new Map([...marked.removed, ...marked.added].map(u => [u.id, u]))
      // 每一处改动在稿子里的位置（0–1）：有终稿句子的按终稿算，整句删掉的按它在初稿里的位置算。
      const num = x => Number(x.slice(1))
      const place = c => (c.f.length > 0 ? Math.min(...c.f.map(num)) / (marked.added.length + 1) : Math.min(...c.d.map(num)) / (marked.removed.length + 1))
      const changeOf = new Map(got.changes.map(c => [c.id, { ...c, order: place(c) }]))
      const activeRule = new Map(active.map(r => [r.id, r.rule]))
      const waitingIds = new Set(waiting.map(p => p.id))
      const seenText = new Set()
      let known = 0
      const noted = new Set()
      const candidates = []
      for (const r of got.rules) {
        // 卡里已经有、或者已经在等确认的，不重复提。
        // 是同一条的，在原来那条上记一次「又出现了」，并存下这次的改前改后。
        if (activeRule.has(r.sameAs) || waitingIds.has(r.sameAs)) {
          const at = r.from.map(n => changeOf.get(n)).find(Boolean)
          const sorted = list => [...list].sort((x, y) => num(x) - num(y)).map(x => unitOf.get(x))
          // 同一次改稿里几条都指向同一条时，只记一次。
          if (!noted.has(r.sameAs)) store.noteRepeat(id, r.sameAs, { before: at ? joinUnits(sorted(at.d)) : '', after: at ? joinUnits(sorted(at.f)) : '', editId: edit.id })
          noted.add(r.sameAs)
          known++
          continue
        }
        const key = r.rule.replace(/[\s，。、,.!！“”"'「」]/g, '')
        if (seenText.has(key)) continue
        seenText.add(key)
        const places = r.from.map(n => changeOf.get(n)).filter(Boolean)
        const first = places[0]
        candidates.push({
          rule: r.rule,
          // 原句由程序按编号取，不用模型抄写的，保证和稿子一字不差。
          before: first ? joinUnits([...first.d].sort((x, y) => num(x) - num(y)).map(x => unitOf.get(x))) : '',
          after: first ? joinUnits([...first.f].sort((x, y) => num(x) - num(y)).map(x => unitOf.get(x))) : '',
          count: places.length, evidence: r.evidence,
          order: first ? first.order : Number.MAX_SAFE_INTEGER,
          // 只保留确实存在的旧规则 id，模型编出来的丢掉。
          conflicts: r.conflicts.filter(x => activeRule.has(x.rule_id)).map(x => ({ ...x, rule: activeRule.get(x.rule_id) })),
        })
      }
      // 按改动在稿子里出现的先后排，用户顺着稿子往下认；整体上的写法放最后。同一处改动学到的几条挨在一起。
      candidates.sort((x, y) => x.order - y.order)
      const picked = candidates.slice(0, MAX_CANDIDATES).map(({ order, ...c }) => c)
      const summary = { sentences: total, changes: got.changes.length, content: got.changes.filter(c => c.kind === 'content').length, known }
      store.appendEvent(id, { type: 'learn', sessionId, editId: edit.id, missing: missing.length, ...summary, candidates: picked.length })
      return { cardId: id, ratio: edit.ratio, candidates: store.addPending(id, edit.id, picked), summary }
    },
    /** 这条回复以前改过的话，返回最近一次改到的终稿：再打开「改稿」时接着改，不用重改一遍。 */
    async 'edit/last'({ messageId }) {
      if (typeof messageId !== 'string' || messageId === '') return {}
      let best
      for (const card of store.listCards()) {
        for (const e of store.edits(card.id)) {
          if (e.messageId === messageId && e.final !== e.draft && (best === undefined || e.createdAt > best.createdAt)) best = e
        }
      }
      return best === undefined ? {} : { draft: best.draft, final: best.final }
    },
    async 'pending/resolve'({ cardId, pendingId, action }) {
      if (!['accept', 'ignore'].includes(action)) throw new Error('action 只能是 accept 或 ignore')
      return { rule: store.resolvePending(cardId, pendingId, action) }
    },
    /** 一批待确认的写法一次处理完：accept 里的加入风格卡，ignore 里的忽略。 */
    async 'pending/resolve-all'({ cardId, accept, ignore }) {
      const ids = list => (Array.isArray(list) ? list.filter(x => typeof x === 'string') : [])
      // 其中某条已经在别处处理过（比如另一个窗口里点过）就跳过，不让整批失败。
      const run = (list, action) => ids(list).filter((pendingId) => { try { store.resolvePending(cardId, pendingId, action); return true } catch { return false } }).length
      return { accepted: run(accept, 'accept'), ignored: run(ignore, 'ignore') }
    },
    async 'rule/update'({ cardId, ruleId, rule }) {
      store.updateRule(cardId, ruleId, rule)
      return {}
    },
    async 'rule/status'({ cardId, ruleId, status }) {
      store.setRuleStatus(cardId, ruleId, status)
      return {}
    },
    /** 建卡去噪：只标注，不写入。写入要等用户勾选后调 import/commit。 */
    async 'import/analyze'({ texts, sessionId }, signal) {
      if (!Array.isArray(texts) || texts.length === 0) throw new Error('没有可导入的文字')
      const raw = await askModel(sessionId, DENOISE_SYSTEM, denoisePrompt(texts), signal)
      const parsed = parseJson(raw)
      const byN = new Map((Array.isArray(parsed) ? parsed : []).map(x => [Number(x?.n), x]))
      return { labels: texts.map((_, i) => ({ label: ['self', 'other', 'ai'].includes(byN.get(i + 1)?.label) ? byN.get(i + 1).label : 'self', why: String(byN.get(i + 1)?.why ?? '') })) }
    },
    async 'import/commit'({ cardId, texts, source }) {
      const clean = (Array.isArray(texts) ? texts : []).filter(t => typeof t === 'string' && t.trim() !== '').map(t => t.trim())
      return { added: store.addSamples(store.resolveCardId(cardId), clean, source ?? 'paste') }
    },
    async 'sample/remove'({ cardId, sampleId }) {
      store.removeSample(cardId, sampleId)
      return {}
    },
  }

  // ---- 自动查找：本机代码找候选，模型只负责挑 ----
  const sources = createSources()
  /** 一次查找的候选，只放内存。键是 scanId。 */
  const scans = new Map()
  /** 一次交给模型看的篇数。各来源、新旧分散着取。 */
  const SCAN_LIMIT = 120
  const SNIPPET_CHARS = 400
  /** 给界面悬停预览用的长度。只在本机显示，不发给模型。 */
  const PREVIEW_CHARS = 1200
  const SAMPLE_MAX_CHARS = 6000
  Object.assign(handlers, {
    /** 这台机器上有哪些来源。只读本机文件，不调模型。 */
    async 'scan/sources'() {
      return { sources: detectSources(sources) }
    },
    /** 列出候选。还是不调模型。已经在卡里的不重复列。 */
    async 'scan/start'({ sourceIds, folder, cardId, round }) {
      // 默认看这台机器上探测到的全部来源；sourceIds 只在调用方想缩小范围时用。
      const wanted = Array.isArray(sourceIds) ? sourceIds : null
      const picked = sources.filter((s) => {
        if (wanted !== null) return wanted.includes(s.id)
        try { return s.places().length > 0 } catch { return false }
      })
      const turn = Number.isInteger(round) && round > 0 ? round : 0
      // 各来源同时读，新旧分散着取，读内容是异步的，不卡住 Host。
      const jobs = picked.map(s => s.list(SCAN_LIMIT, turn))
      if (typeof folder === 'string' && folder.trim() !== '') jobs.push(listFolder(folder.trim(), SCAN_LIMIT))
      const groups = await Promise.all(jobs)
      const names = Object.fromEntries(sources.map(s => [s.id, s.name]))
      // 顺手给早先导入、没记来源的范文补上来源：这次读到的文件里有它，就知道它是哪来的。
      const known = new Map(groups.flat().map(r => [r.text.slice(0, 200), { title: r.title, where: r.where ?? names[r.source] }]))
      try { store.fillSampleSources(store.resolveCardId(cardId), known) } catch { /* 补不上不影响查找 */ }
      const have = new Set(store.samples(store.resolveCardId(cardId)).map(s => s.text.slice(0, 200)))
      const seen = new Set()
      // 一眼就能看出是 AI 助手生成的记录、纪要：不占名额，也不发给模型。
      let skipped = 0
      const fresh = groups.map(g => g.filter((r) => {
        const key = r.text.slice(0, 200)
        if (have.has(key) || seen.has(key)) return false
        seen.add(key)
        if (looksGenerated(r.text) !== '') { skipped++; return false }
        return true
      }))
      const rows = shareSlots(fresh, SCAN_LIMIT).sort((a, b) => b.mtime - a.mtime)
      const scanId = `scan_${Date.now().toString(36)}`
      const candidates = rows.map((r, i) => ({ id: `c${i}`, title: r.title, source: r.where ?? names[r.source] ?? '文件夹', path: r.path, snippet: r.text.slice(0, SNIPPET_CHARS), text: r.text }))
      scans.clear() // 同一时间只保留一次查找
      scans.set(scanId, candidates)
      // 还有没看过的：找到的总数比这次看的多。界面据此决定要不要给「换一批」。
      let found = 0
      for (const s of picked) { try { found += s.count() } catch { /* 当作 0 */ } }
      return { scanId, skipped, more: found > candidates.length + skipped, candidates: candidates.map(({ text, ...rest }) => ({ ...rest, preview: text.slice(0, PREVIEW_CHARS), chars: text.length })) }
    },
    /** 让模型判断一批候选像不像用户本人写的。只发每篇的开头。 */
    async 'scan/judge'({ scanId, ids, sessionId }, signal) {
      const all = scans.get(scanId)
      if (all === undefined) throw new Error('这次查找已过期，请重新查找')
      const batch = all.filter(c => (Array.isArray(ids) ? ids : []).includes(c.id))
      if (batch.length === 0) return { results: [] }
      const raw = await askModel(sessionId, PICK_SYSTEM, pickPrompt(batch), signal, { fast: true })
      const parsed = parseJson(raw)
      const byN = new Map((Array.isArray(parsed) ? parsed : []).map(x => [Number(x?.n), x]))
      const score = (x) => { const n = Math.round(Number(x)); return n >= 1 && n <= 5 ? n : 3 }
      return { results: batch.map((c, i) => ({ id: c.id, recommend: byN.get(i + 1)?.recommend === true, score: score(byN.get(i + 1)?.score), why: String(byN.get(i + 1)?.why ?? '') })) }
    },
    /** 一篇候选的全文，给预览弹窗用。只在本机显示。 */
    async 'scan/text'({ scanId, id }) {
      const item = scans.get(scanId)?.find(c => c.id === id)
      if (item === undefined) throw new Error('这次查找已过期，请重新查找')
      return { text: item.text }
    },
    /** 把用户勾选的候选写进卡。 */
    async 'scan/import'({ scanId, ids, cardId }) {
      const all = scans.get(scanId)
      if (all === undefined) throw new Error('这次查找已过期，请重新查找')
      const picked = all.filter(c => (Array.isArray(ids) ? ids : []).includes(c.id))
        .map(c => ({ text: c.text.slice(0, SAMPLE_MAX_CHARS), title: c.title, where: c.source }))
      if (picked.length === 0) throw new Error('没有选中任何一篇')
      const added = store.addSamples(store.resolveCardId(cardId), picked, 'scan')
      scans.delete(scanId)
      return { added }
    },
  })

  ctx.inject(['connection'], (host) => {
    if (typeof host.connection?.fetch?.register !== 'function') return
    for (const [op, handler] of Object.entries(handlers)) {
      host.effect(() => host.connection.fetch.register({
        path: `${API}/${op}`, methods: ['POST'], requestBody: 'buffered',
        fetch: async (request) => {
          try {
            const body = await request.json().catch(() => ({}))
            return json(200, { ok: true, ...(await handler(body ?? {}, request.signal)) })
          } catch (error) {
            return json(400, { ok: false, error: error instanceof Error ? error.message : String(error) })
          }
        },
      }))
    }
  })
}
