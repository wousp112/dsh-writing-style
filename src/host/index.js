// DSH 语言风格卡插件：Host 侧入口。
// 做四件事：本地存储、style_card_load 工具、系统提示注入、给界面用的 /api/style-card/* 路由。
import { defineTool } from '@deepseek-ai/dsh-tools'
import { readFileSync } from 'node:fs'
import { dshHomePath } from '@deepseek-ai/dsh-home-paths'
import { StyleCardStore } from './store.js'
import { createSources, detectSources, listFolder } from './sources.js'
import {
  DENOISE_SYSTEM, EXTRACT_SYSTEM, PICK_SYSTEM, REVISE_SYSTEM, TRIGGER_GUIDE, pickPrompt, revisePrompt, cardDirectory, denoisePrompt, extractPrompt,
  parseJson, pickEdits, pickSamples, renderLoadResult, renderRules,
} from './prompts.js'
import { looksGenerated } from '../shared/pick.js'

export const name = 'style-card'
export const inject = ['tools', 'systemPrompt']

/** 样本字符预算。超过后按与任务的字面重合度挑选。 */
const SAMPLE_BUDGET_CHARS = 20000
/** 历史改稿对的字符预算。从最近的往回取。 */
const EDIT_BUDGET_CHARS = 8000
const API = '/api/style-card'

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
    /** 改稿后记住改法：存下初稿/终稿，抽规则候选，放进待确认队列。绝不直接改卡。 */
    async learn({ sessionId, messageId, draft, final, cardId, comments }, signal) {
      if (typeof draft !== 'string' || typeof final !== 'string') throw new Error('缺少初稿或终稿')
      const id = store.resolveCardId(cardId ?? lastLoaded.get(sessionId) ?? selected.get(sessionId))
      const edit = store.appendEdit(id, { sessionId, messageId, draft, final })
      store.appendEvent(id, { type: 'edit_commit', sessionId, editId: edit.id, ratio: edit.ratio })
      const notes = cleanComments(comments)
      // 一个字没改、也没写批注：没有可学的。只写了批注没改字，批注本身就是意见，照样学。
      if (draft.trim() === final.trim() && notes.length === 0) return { cardId: id, ratio: 0, candidates: [] }
      const raw = await askModel(sessionId, EXTRACT_SYSTEM, extractPrompt(renderRules(store.rules(id)), draft, final, notes), signal)
      const parsed = parseJson(raw)
      const known = new Map(store.rules(id).filter(r => r.status === 'active').map(r => [r.id, r.rule]))
      const candidates = (Array.isArray(parsed?.candidates) ? parsed.candidates : [])
        .filter(c => typeof c?.rule === 'string' && c.rule.trim() !== '')
        .slice(0, 2)
        .map(c => ({
          rule: c.rule.trim(), before: String(c.before ?? ''), after: String(c.after ?? ''),
          // 只保留确实存在的旧规则 id，模型编出来的丢掉。
          conflicts: (Array.isArray(c.conflicts) ? c.conflicts : []).filter(x => known.has(x?.rule_id))
            .map(x => ({ rule_id: x.rule_id, why: String(x.why ?? ''), rule: known.get(x.rule_id) })),
        }))
      return { cardId: id, ratio: edit.ratio, candidates: store.addPending(id, edit.id, candidates) }
    },
    async 'pending/resolve'({ cardId, pendingId, action }) {
      if (!['accept', 'ignore'].includes(action)) throw new Error('action 只能是 accept 或 ignore')
      return { rule: store.resolvePending(cardId, pendingId, action) }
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
