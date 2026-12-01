// DSH 语言风格卡插件：界面侧入口。
// 入口：回复下方的「改稿」按钮、右侧面板里的改稿页（面板用不了时是弹窗）、学到的写法确认、输入框切卡、左侧栏的风格卡页面。
import React, { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import css from './style.css'
import { isChinese, localize, tr } from './i18n.js'
import { shortlist } from '../shared/pick.js'
import { commentRanges, extractDrafts, isDelivery } from '../shared/draft.js'
import { markChanges } from '../shared/changes.js'

export const name = 'style-card-client'
export const inject = ['slots']

const PAGE_ID = 'dsh-writing-style.cards'
/** 右侧面板里「改稿」这一页的类型。id 在整个面板系统里唯一，用包名开头。 */
const TAB_ID = 'dsh-writing-style/draft'
const TAB_KIND = 'style-card-draft'
/** 页面自己的版本，打包时写进来。和后台报的版本不一致，说明插件更新后还没重启。 */
const VERSION = typeof __STYLE_CARD_VERSION__ === 'string' ? __STYLE_CARD_VERSION__ : ''
const h = localize(React.createElement)

// ---------- 小工具 ----------

/** 官方组件库由宿主提供；取不到时退回最朴素的实现，保证不抛错。 */
function primitives() {
  try { return require('@deepseek-ai/dsh-client-ui-primitives') ?? {} } catch { return {} }
}

/** 调 Host 路由。桌面版页面地址是 dsh-app://app/，所以用相对 baseURI 的地址。 */
async function api(op, body = {}) {
  const base = document.baseURI.replace(/[?#].*$/, '').replace(/[^/]*$/, '')
  const res = await fetch(new URL(`api/style-card/${op}`, base), {
    method: 'POST', credentials: 'same-origin', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body),
  })
  const data = await res.json().catch(() => null)
  // 404：页面已经换成新版，Host 还是上次启动时加载的旧代码，新接口不存在。
  if (res.status === 404) throw new Error('插件已更新，重启 DeepSeek Harness 后生效')
  if (data === null || data.ok !== true) throw new Error(data?.error ?? `请求失败（${res.status}）`)
  return data
}

function createStore(initial) {
  let state = initial
  const listeners = new Set()
  return {
    getSnapshot: () => state,
    subscribe: (fn) => { listeners.add(fn); return () => listeners.delete(fn) },
    set: (patch) => { state = { ...state, ...(typeof patch === 'function' ? patch(state) : patch) }; for (const fn of listeners) fn() },
  }
}

/** 摘要里不显示 Markdown 的记号（# > ** - [[ ]] 这些），只留文字。预览弹窗里仍是原文。 */
const plain = text => text
  .replace(/^\s{0,3}(?:#{1,6}|>+|[-*+]|\d+\.)\s+/gm, '')
  .replace(/^\s*[-*_]{3,}\s*$/gm, '')
  .replace(/\*\*|__|`|\[\[|\]\]/g, '')
  .replace(/\s+/g, ' ').trim()
async function copyText(text) {
  try { await navigator.clipboard.writeText(text); return true } catch { /* 退回旧办法 */ }
  try {
    const area = document.createElement('textarea')
    area.value = text
    area.style.cssText = 'position:fixed;opacity:0'
    document.body.appendChild(area)
    area.select()
    const ok = document.execCommand('copy')
    area.remove()
    return ok
  } catch { return false }
}

/** 找到某条回复所在轮次的收尾节点。 */
function findTail(snapshot, match) {
  try {
    for (const key of snapshot.order ?? []) {
      const node = snapshot.nodes.get(key)
      if (node?.kind === 'turn-tail' && match(node.data)) return node.data
    }
  } catch { /* 快照结构与预期不符：当作取不到 */ }
  return undefined
}
const blocksText = closing => (closing?.blocks ?? []).flatMap(b => (b.kind === 'text' ? [b.text ?? ''] : [])).join('').trim()
/** 按 messageId 取这一轮最终回复的正文。 */
const replyText = (snapshot, messageId) => blocksText(findTail(snapshot, d => d.closing?.finalNode?.messageId === messageId)?.closing)

/**
 * 到这一轮为止，这个会话里模型有没有读过风格卡。
 * 读过之后的每一轮都算：用户接着说“再短一点”时模型不会重新读卡，但那仍然是在改同一篇稿。
 */
function turnUsedCard(snapshot, turn) {
  try {
    for (const key of snapshot.order ?? []) {
      const node = snapshot.nodes.get(key)
      const root = node?.data?.root
      if (node?.kind === 'tool-call' && root?.name === 'style_card_load' && (root.turn ?? 0) <= turn) return true
    }
  } catch { /* 当作没用过 */ }
  return false
}

const PencilIcon = () => h('svg', { viewBox: '0 0 16 16', fill: 'none', stroke: 'currentColor', strokeWidth: 1.3, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true },
  h('path', { d: 'M10.9 2.6l2.5 2.5-7.6 7.6-3.1.6.6-3.1 7.6-7.6z' }), h('path', { d: 'M9.6 3.9l2.5 2.5' }))
const CardIcon = ({ size = 16 }) => h('svg', { width: size, height: size, viewBox: '0 0 16 16', fill: 'none', stroke: 'currentColor', strokeWidth: 1.3, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true },
  h('rect', { x: 2.2, y: 3, width: 11.6, height: 10, rx: 2 }), h('path', { d: 'M5 6.5h6M5 9.5h3.5' }))

const PlusIcon = () => h('svg', { width: 14, height: 14, viewBox: '0 0 16 16', fill: 'none', stroke: 'currentColor', strokeWidth: 1.3, strokeLinecap: 'round', 'aria-hidden': true },
  h('path', { d: 'M8 3v10M3 8h10' }))
const MoreIcon = () => h('svg', { width: 16, height: 16, viewBox: '0 0 16 16', fill: 'currentColor', 'aria-hidden': true },
  h('circle', { cx: 3.5, cy: 8, r: 1.1 }), h('circle', { cx: 8, cy: 8, r: 1.1 }), h('circle', { cx: 12.5, cy: 8, r: 1.1 }))
const CloseIcon = () => h('svg', { width: 16, height: 16, viewBox: '0 0 16 16', fill: 'none', stroke: 'currentColor', strokeWidth: 1.3, strokeLinecap: 'round', 'aria-hidden': true },
  h('path', { d: 'M4 4l8 8M12 4l-8 8' }))
const TrashIcon = () => h('svg', { width: 16, height: 16, viewBox: '0 0 16 16', fill: 'none', stroke: 'currentColor', strokeWidth: 1.3, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true },
  h('path', { d: 'M3 4.5h10M6.5 4.5V3h3v1.5M4.5 4.5l.6 8.5h5.8l.6-8.5M6.8 7v3.5M9.2 7v3.5' }))

// ---------- 宿主组件的薄封装：有就用宿主的，取不到就用自己的朴素实现 ----------

/** 图标：优先用宿主组件库里的同名图标，和宿主页面完全一致。 */
function icon(name, Fallback) {
  const Host = primitives()[name]
  return Host ? h(Host, {}) : h(Fallback)
}

/** 只有图标的按钮，文字放在提示里。 */
function IconBtn({ label, onClick, children }) {
  const { Tooltip } = primitives()
  const button = h('button', { type: 'button', className: 'sc-icon-btn', 'aria-label': label, onClick }, children)
  return Tooltip ? h(Tooltip, { label, side: 'bottom' }, button) : button
}

/** 「更多」菜单。 */
function MoreMenu({ label, items }) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef(null)
  const { Menu, MenuItemButton } = primitives()
  const hosted = Boolean(Menu && MenuItemButton)
  useEffect(() => {
    if (!open || hosted) return undefined
    const onDown = (e) => { if (!rootRef.current?.contains(e.target)) setOpen(false) }
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false) }
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => { document.removeEventListener('mousedown', onDown); document.removeEventListener('keydown', onKey) }
  }, [open, hosted])
  const anchor = h('button', { type: 'button', className: 'sc-icon-btn sc-icon-btn-lg', 'aria-label': label, 'aria-haspopup': 'menu', 'aria-expanded': open, onClick: () => setOpen(v => !v) },
    icon('IconEllipsisOutlineRegular', MoreIcon))
  const pick = item => () => { setOpen(false); item.onSelect() }
  if (hosted) {
    return h(Menu, { open, onClose: () => setOpen(false), align: 'end', portal: true, autoFocus: true, anchor },
      items.map(item => h(MenuItemButton, { key: item.id, danger: item.danger === true ? true : undefined, onSelect: pick(item) }, item.label)))
  }
  return h('div', { className: 'sc-chip-wrap', ref: rootRef }, anchor,
    open && h('div', { className: 'sc-menu sc-menu-end', role: 'menu' },
      items.map(item => h('button', { key: item.id, type: 'button', role: 'menuitem', className: `sc-menu-item${item.danger ? ' sc-menu-danger' : ''}`, onClick: pick(item) }, item.label))))
}

/** 弹窗：新建、编辑、删除确认都用它。 */
function Dialog({ title, description, onClose, footer, children }) {
  const { Modal } = primitives()
  if (Modal) return h(Modal, { open: true, title, description, closeLabel: '关闭', onClose, className: 'sc-dialog', footer }, children)
  return createPortal(h('div', { className: 'sc-mask', onMouseDown: (e) => { if (e.target === e.currentTarget) onClose() } },
    h('div', { className: 'sc-dialog-box', role: 'dialog', 'aria-modal': true, 'aria-label': title },
      h('div', { className: 'sc-float-head' }, h('span', null, title), h('button', { type: 'button', className: 'sc-x', 'aria-label': '关闭', onClick: onClose }, '×')),
      description && h('p', { className: 'sc-sub' }, description),
      children, footer)), document.body)
}

/** 操作完成后的一句提示，自己消失。 */
function Notice({ text, ok, onDone }) {
  const { Toast } = primitives()
  if (Toast) return h(Toast, { text: tr(text), tone: ok ? 'success' : 'error', onDone })
  return createPortal(h('div', { className: 'sc-toast', role: 'status' }, text), document.body)
}

// ---------- 回复下方的入口 ----------

/**
 * 这一轮里模型有没有读风格卡。只有读了卡才是在写稿，才会自动把成稿打开。
 * 按节点的先后顺序看：上一轮收尾之后、这一轮收尾之前，有没有读卡的工具调用。
 */
function turnLoadedCard(snapshot, turn) {
  try {
    let loaded = false
    for (const key of snapshot.order ?? []) {
      const node = snapshot.nodes.get(key)
      if (node?.kind === 'tool-call' && node.data?.root?.name === 'style_card_load') loaded = true
      if (node?.kind === 'turn-tail') {
        if (node.data?.turn === turn) return loaded
        loaded = false
      }
    }
  } catch { /* 当作没读 */ }
  return false
}
/** 会话里最后一轮的轮次。 */
function lastTurn(snapshot) {
  let max = -1
  try {
    for (const key of snapshot.order ?? []) {
      const node = snapshot.nodes.get(key)
      if (node?.kind === 'turn-tail' && typeof node.data?.turn === 'number') max = Math.max(max, node.data.turn)
    }
  } catch { /* 当作没有 */ }
  return max
}

/** 操作行里的图标按钮。本轮用过风格卡时让位给上方的文字按钮，不重复出现。 */
function EditAction({ messageId, useChat, openEditor }) {
  const text = useChat(snapshot => replyText(snapshot, messageId))
  const usedCard = useChat((snapshot) => {
    const data = findTail(snapshot, d => d.closing?.finalNode?.messageId === messageId)
    return data !== undefined && turnUsedCard(snapshot, data.turn)
  })
  const { Tooltip } = primitives()
  if (!text || usedCard) return null
  const button = h('button', {
    type: 'button', className: 'sc-action', 'aria-label': '改稿',
    onClick: () => openEditor({ messageId, reply: text }),
  }, h(PencilIcon))
  return Tooltip ? h(Tooltip, { label: '改稿', side: 'bottom' }, button) : button
}

/**
 * 操作行上方的「改稿」按钮，只在读过风格卡的会话里出现。
 * 模型刚写完一篇稿时，不等人点，直接把成稿开在右侧面板里：稿子一出来就在能改的地方。
 */
function TailEdit({ turn: location, useChat, openEditor, isFresh }) {
  // 宿主给的是轮次对象（rc.1 起），兼容直接给数字的情况。
  const turn = typeof location === 'number' ? location : location?.turn
  const usedCard = useChat(snapshot => turnUsedCard(snapshot, turn))
  const loadedNow = useChat(snapshot => turnLoadedCard(snapshot, turn))
  const isLast = useChat(snapshot => lastTurn(snapshot) === turn)
  const messageId = useChat(snapshot => findTail(snapshot, d => d.turn === turn)?.closing?.finalNode?.messageId ?? '')
  const text = useChat(snapshot => blocksText(findTail(snapshot, d => d.turn === turn)?.closing))
  const endedAt = useChat(snapshot => findTail(snapshot, d => d.turn === turn)?.time)
  // 这条回复是不是在交稿：这一轮读了卡，或者会话里读过卡（比如让它「再短一点」），并且回复里单独放着一份成稿。
  const delivers = (loadedNow || usedCard) && isDelivery(text, { loadedNow })
  useEffect(() => {
    if (!messageId || !text) return undefined
    // 等正文不再变了再判断：会话里最后一条、是在交稿、而且是刚写完的，才自动打开。
    const timer = setTimeout(() => { if (isLast && delivers && isFresh(messageId, endedAt)) openEditor({ messageId, reply: text, auto: true }) }, 1200)
    return () => clearTimeout(timer)
  }, [messageId, text, delivers, isLast])
  if (!usedCard || !messageId || !text) return null
  return h('div', { className: 'sc-tail' },
    h('button', { type: 'button', className: 'sc-tail-btn', onClick: () => openEditor({ messageId, reply: text }) }, h(PencilIcon), '改稿'))
}

// ---------- 改稿：编辑、批注、确认学到的写法 ----------

/** 同一处改动里学到的几条写法排在一起，这一处的改前改后只显示一次。没有原句对照的（整体上的写法）各自成组。 */
function groupByChange(items) {
  const groups = []
  for (const item of items) {
    const key = item.before || item.after ? `${item.before}\u0000${item.after}` : ''
    const last = groups[groups.length - 1]
    if (key !== '' && last?.key === key) last.items.push(item)
    else groups.push({ key, before: item.before, after: item.after, items: [item] })
  }
  return groups
}

/**
 * 学到的写法，等用户确认。
 * 一次改稿能学到十几条，所以默认全选：看一遍，去掉不要的，一次加入；没勾的当作不要。
 * 先给「改了什么」（改前 → 改后），再给从这一处学到的写法：用户先认出这是自己刚才的哪一处改动，才判断得了该不该记。
 * bar 决定按钮放哪：页面里跟在列表后面，面板里钉在底部。
 */
function Learned({ items, cardId, onDone, barClass = 'sc-row', listClass = 'sc-list' }) {
  const [off, setOff] = useState(() => new Set())
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const picked = items.filter(i => !off.has(i.id))
  const toggle = id => setOff((prev) => { const next = new Set(prev); if (next.has(id)) next.delete(id); else next.add(id); return next })
  const resolve = async (accept) => {
    const yes = accept ? picked.map(i => i.id) : []
    setBusy(true)
    setError(null)
    try {
      await api('pending/resolve-all', { cardId, accept: yes, ignore: items.filter(i => !yes.includes(i.id)).map(i => i.id) })
      setBusy(false)
      onDone({ accepted: yes.length })
    } catch (e) { setError(e.message); setBusy(false) }
  }
  return h(React.Fragment, null,
    h('div', { className: listClass }, groupByChange(items).map((g, k) => h('div', { key: g.items[0].id, className: 'sc-group' },
      (g.before || g.after) && h('p', { className: 'sc-pair' },
        g.before && h('s', { title: g.before }, g.before),
        g.before && g.after && h('span', { 'aria-hidden': true }, '→'),
        // 整句新加的没有改前，前面加个加号，免得看着像一句普通的话。
        g.after && h('span', { title: g.after, className: g.before ? undefined : 'sc-added' }, g.after)),
      g.items.map(item => h('label', { key: item.id, className: `sc-pick${off.has(item.id) ? ' sc-pick-off' : ''}` },
        h('input', { type: 'checkbox', checked: !off.has(item.id), disabled: busy, onChange: () => toggle(item.id) }),
        h('span', { className: 'sc-pick-body' },
          h('span', { className: 'sc-rule-title' }, item.rule, item.count > 1 && h('span', { className: 'sc-times' }, `${item.count} 处`)),
          !item.before && !item.after && item.evidence && h('span', { className: 'sc-sub' }, item.evidence),
          item.conflicts?.length > 0 && h('span', { className: 'sc-conflict' },
            h('span', null, '将替换下面这条写法，可随时恢复'),
            item.conflicts.map(c => h('span', { key: c.rule_id, className: 'sc-conflict-old' }, c.rule ?? c.rule_id))))))))),
    error && h('span', { className: 'sc-error' }, error),
    h('div', { className: barClass },
      h('button', { type: 'button', className: 'sc-btn sc-btn-lg', disabled: busy, onClick: () => resolve(false) }, items.length > 1 ? '全部忽略' : '忽略'),
      h('button', { type: 'button', className: 'sc-btn sc-btn-primary sc-btn-lg', disabled: busy || picked.length === 0, onClick: () => resolve(true) }, '加入风格卡')))
}

/** 这次改稿看了多少、学了多少，一句话交代。分成几小段返回，界面用分号连起来（各段单独翻译）。 */
function learnedNote(r, cards) {
  const s = r.summary
  const parts = []
  if (s?.changes > 0) parts.push(s.content > 0 ? `共 ${s.changes} 处改动，${s.content} 处改的是内容` : `共 ${s.changes} 处改动`)
  if (s?.known > 0) parts.push(`${s.known} 条风格卡里已有`)
  if (r.candidates.length > 0 && cards.length > 1) parts.push(`将加入「${cards.find(c => c.id === r.cardId)?.name ?? r.cardId}」`)
  return parts.length === 0 ? null : h('span', { className: 'sc-sub' }, ...parts.flatMap((p, k) => (k === 0 ? [p] : ['；', p])))
}

/** 分析完之后那一句结论。 */
function learnedTitle(r, inPanel) {
  if (r.candidates.length > 0) return inPanel ? `已复制终稿，学到 ${r.candidates.length} 条写法` : `学到 ${r.candidates.length} 条写法`
  if (r.added > 0) return `已加入 ${r.added} 条写法`
  if (r.unchanged) return '已复制终稿'
  return r.summary?.known > 0 ? '已复制终稿。这次的改法风格卡里都有了' : '已复制终稿。这次改的是内容，没有新写法'
}

/** 选中的那段文字在屏幕上的位置。输入框本身量不出来，借下面垫着的那层同样排版的文字来量。 */
function rangeRect(mirror, start, end) {
  try {
    const range = document.createRange()
    const walker = document.createTreeWalker(mirror, NodeFilter.SHOW_TEXT)
    let pos = 0
    let started = false
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const len = node.data.length
      if (!started && start <= pos + len) { range.setStart(node, start - pos); started = true }
      if (started && end <= pos + len) { range.setEnd(node, end - pos); return range.getClientRects()[0] ?? range.getBoundingClientRect() }
      pos += len
    }
  } catch { /* 量不出来就不显示批注入口 */ }
  return null
}

/**
 * 成稿的编辑区：直接改字；选中一段可以写批注。
 * 输入框下面垫着一层同样排版的文字，用来标出被批注的句子，也用来量选区的位置。
 */
function DraftText({ text, comments, readOnly, onChange, onAnnotate }) {
  const mirrorRef = useRef(null)
  const areaRef = useRef(null)
  const noteRef = useRef(null)
  const popRef = useRef(null)
  const [sel, setSel] = useState(null) // { quote, left, top }
  const [note, setNote] = useState(null) // null 表示还没开始写
  const marks = sel && note !== null ? [...comments, { quote: sel.quote }] : comments
  const parts = []
  let at = 0
  commentRanges(text, marks).forEach(([a, b], i) => {
    if (a > at) parts.push(text.slice(at, a))
    parts.push(React.createElement('mark', { key: i }, text.slice(a, b)))
    at = b
  })
  parts.push(text.slice(at))
  const closeSel = () => { setSel(null); setNote(null) }
  const readSelection = () => {
    if (note !== null) return
    const area = areaRef.current
    if (!area || readOnly) return
    const { selectionStart: start, selectionEnd: end } = area
    const quote = text.slice(start, end)
    if (start === end || quote.trim() === '') { setSel(null); return }
    const rect = rangeRect(mirrorRef.current, start, end)
    if (!rect) { setSel(null); return }
    const left = Math.min(Math.max(8, rect.left), window.innerWidth - 280)
    const top = rect.top > 52 ? rect.top - 44 : rect.bottom + 8
    setSel({ quote: quote.trim().slice(0, 300), left, top })
  }
  const submit = () => {
    if (!sel || !note || note.trim() === '') return
    onAnnotate({ quote: sel.quote, note: note.trim() })
    closeSel()
  }
  useEffect(() => { if (note !== null) noteRef.current?.focus() }, [note !== null])
  // 划错了、点错了：点一下框以外的任何地方就收起，不用非得按 Esc。
  useEffect(() => {
    if (sel === null) return undefined
    const onDown = (e) => { if (!popRef.current?.contains(e.target)) closeSel() }
    document.addEventListener('mousedown', onDown, true)
    return () => document.removeEventListener('mousedown', onDown, true)
  }, [sel === null])
  const popover = sel && createPortal(h('div', { ref: popRef, className: 'sc-annotate', style: { left: sel.left, top: sel.top }, onMouseDown: (e) => { if (e.target.tagName !== 'INPUT') e.preventDefault() } },
    note === null
      ? h('button', { type: 'button', className: 'sc-btn sc-btn-sm', onClick: () => setNote('') }, '批注')
      : h('form', { className: 'sc-row', onSubmit: (e) => { e.preventDefault(); submit() } },
        h('input', { ref: noteRef, className: 'sc-input sc-annotate-input', 'aria-label': '批注', placeholder: '这里想怎么改', value: note, maxLength: 500, onChange: e => setNote(e.target.value), onKeyDown: (e) => { if (e.key === 'Escape') { e.stopPropagation(); closeSel(); const area = areaRef.current; if (area) { area.focus(); area.setSelectionRange(area.selectionEnd, area.selectionEnd) } } } }),
        h('button', { type: 'submit', className: 'sc-btn sc-btn-primary sc-btn-sm', disabled: note.trim() === '' }, '添加'))), document.body)
  return h('div', { className: 'sc-doc-scroll', onScroll: () => { if (note === null) setSel(null) } },
    h('div', { className: 'sc-doc' },
      // 垫在下面的那层：字是透明的，只露出批注的底色。末尾补一个零宽字符，最后一行是空行时高度才对得上。
      React.createElement('div', { className: 'sc-doc-mirror', 'aria-hidden': true, ref: mirrorRef }, ...parts, '​'),
      h('textarea', {
        ref: areaRef, className: 'sc-doc-area', 'aria-label': '成稿', autoFocus: true, spellCheck: false, value: text, readOnly,
        onChange: (e) => { setSel(null); onChange(e.target.value) },
        onSelect: readSelection, onMouseUp: readSelection, onKeyUp: readSelection,
        onBlur: () => { if (note === null) setTimeout(() => setSel(s => (document.activeElement === noteRef.current ? s : null)), 120) },
      })),
    popover)
}

/** 改稿：直接改字、选中写批注、按批注修改、复制终稿。面板和弹窗里用的是同一个。 */
function DraftEditor({ editing, actions }) {
  const pending = editing.comments
  const changed = editing.text !== editing.draft || pending.length > 0 || editing.applied.length > 0
  const busy = editing.revising === true
  return h('div', { className: 'sc-draft' },
    editing.drafts.length > 1 && h('div', { className: 'sc-tabs', role: 'tablist', 'aria-label': '成稿' },
      editing.drafts.map((_, i) => h('button', { key: i, type: 'button', role: 'tab', 'aria-selected': i === editing.index, className: `sc-tab${i === editing.index ? ' sc-tab-on' : ''}`, disabled: busy, onClick: () => actions.pickDraft(i) }, `第 ${i + 1} 稿`))),
    h(DraftText, { key: `${editing.messageId}:${editing.index}`, text: editing.text, comments: pending, readOnly: busy || editing.copyFailed === true, onChange: actions.setText, onAnnotate: actions.addComment }),
    pending.length === 0 && editing.applied.length === 0 && h('p', { className: 'sc-hint' }, '直接修改，或选中文字添加批注'),
    pending.length > 0 && h('div', { className: 'sc-notes' },
      pending.map(c => h('div', { key: c.id, className: 'sc-note' },
        h('div', { className: 'sc-note-body' },
          React.createElement('span', { className: 'sc-note-quote' }, c.quote),
          React.createElement('span', { className: 'sc-note-text' }, c.note)),
        !busy && h(IconBtn, { label: '删除批注', onClick: () => actions.removeComment(c.id) }, icon('IconCloseOutlineRegular', CloseIcon))))),
    editing.undo && h('div', { className: 'sc-row sc-row-between sc-revised' },
      h('span', { className: 'sc-sub' }, `已按 ${editing.applied.length} 条批注修改`),
      h('button', { type: 'button', className: 'sc-link', onClick: actions.undoRevise }, '撤销')),
    editing.error && h('span', { className: 'sc-error' }, editing.error),
    editing.copyFailed === true
      ? h('div', { className: 'sc-row sc-row-between sc-draft-bar' },
        h('span', { className: 'sc-error' }, '无法复制，请重试或手动全选复制'),
        h('button', { type: 'button', className: 'sc-btn sc-btn-primary sc-btn-lg', onClick: actions.retryCopy }, '重新复制'))
      : h('div', { className: 'sc-row sc-row-between sc-draft-bar' },
        h('button', { type: 'button', className: 'sc-link sc-link-edge', disabled: !changed || busy, onClick: actions.restore }, '还原初稿'),
        h('div', { className: 'sc-row' },
          pending.length > 0 && h('button', { type: 'button', className: 'sc-btn sc-btn-lg', disabled: busy, onClick: actions.revise }, busy ? '正在修改…' : '按批注修改'),
          h('button', { type: 'button', className: 'sc-btn sc-btn-primary sc-btn-lg', disabled: busy, onClick: actions.commit }, '复制终稿 & 记住改法'))))
}

/** 复制之后：告诉用户这次改了什么、它从中学到了什么，由用户决定记不记。 */
function DraftResult({ result, cards, actions, onClose }) {
  const r = result
  const listing = r?.status === 'done' && r.candidates.length > 0
  const title = r === null ? '已复制终稿'
    : r.status === 'working' ? '已复制终稿，正在分析你的修改…'
      : r.status === 'error' ? '已复制终稿'
        : learnedTitle(r, true)
  const note = r?.status === 'done' ? learnedNote(r, cards) : null
  return h('div', { className: 'sc-draft sc-draft-result', role: 'status' },
    h('p', { className: 'sc-result-title' }, title),
    r?.status === 'error' && h('span', { className: 'sc-error' }, `无法提炼这次的改法：${r.error}`),
    r?.status === 'working' && r.sentences > 3 && h('span', { className: 'sc-sub' }, `正在逐句对比 ${r.sentences} 句改动，大约半分钟`),
    note,
    listing
      ? h(Learned, { items: r.candidates, cardId: r.cardId, onDone: actions.resolved, barClass: 'sc-row sc-row-end sc-draft-bar' })
      : h('div', { className: 'sc-row sc-row-end sc-draft-bar' },
        r?.status === 'error' && h('button', { type: 'button', className: 'sc-btn sc-btn-lg', onClick: actions.retryLearn }, '重试'),
        h('button', { type: 'button', className: 'sc-btn sc-btn-lg', onClick: onClose }, '关闭')))
}

/** 右侧面板里的「改稿」页。做法照宿主的「计划审阅」：文档开在会话右边，在那里看和改。 */
function DraftTab({ useTabInfo, useEditor, useCards, closeTab, dropTab, ...actions }) {
  const info = useTabInfo()
  const state = useEditor(s => s)
  const cards = useCards(s => s.cards)
  const address = info?.tab?.navigation?.address ?? ''
  let messageId = ''
  try { messageId = decodeURIComponent(address.split('/').pop() ?? '') } catch { /* 地址不对就当作已关闭 */ }
  const editing = state.editing
  const stale = !editing || editing.messageId !== messageId
  // 这一页对应的稿已经不在了（比如重启之后面板把旧页面恢复出来，或者改去改另一篇了）：自己关掉，不留一个空页。
  useEffect(() => { if (stale && info?.tab?.id) dropTab(info.tab.id) }, [stale])
  if (stale) return h('div', { className: 'sc-pane sc-pane-empty' }, h('p', { className: 'sc-sub' }, '这篇稿已经关闭'))
  return h('div', { className: 'sc-pane' },
    editing.done === true
      ? h(DraftResult, { result: state.result, cards, actions, onClose: () => closeTab(info.tab.id) })
      : h(DraftEditor, { editing, actions }))
}

/** 会话里的浮层：右侧面板用不了时，改稿退回到弹窗；弹窗关掉后，学到的写法在右下角等确认。 */
function Overlay({ useEditor, useCards, markSeen, close, dismissResult, ...actions }) {
  const state = useEditor(s => s)
  const cards = useCards(s => s.cards)
  const { Modal } = primitives()
  useEffect(() => { markSeen() }, [])
  const inModal = state.surface === 'modal'
  const open = inModal && state.editing !== null && state.editing.done !== true
  const body = open && h(DraftEditor, { editing: state.editing, actions })
  const editor = !inModal ? null : Modal
    ? h(Modal, { open, title: '改稿', closeLabel: '关闭', onClose: close, className: 'sc-editor' }, body)
    : open && createPortal(h('div', { className: 'sc-float', style: { bottom: '20%', width: 'min(680px, calc(100vw - 40px))' } },
      h('div', { className: 'sc-float-head' }, '改稿', h('button', { type: 'button', className: 'sc-x', 'aria-label': '关闭', onClick: close }, '×')), body), document.body)

  const r = inModal ? state.result : null
  // 没有要用户处理的东西时，提示自己消失。
  const idle = r !== null && r.status === 'done' && r.candidates.length === 0
  useEffect(() => {
    if (!idle) return undefined
    const timer = setTimeout(dismissResult, 4000)
    return () => clearTimeout(timer)
  }, [idle])
  const title = r === null ? ''
    : r.status === 'working' ? (r.copied ? '已复制终稿，正在分析你的修改…' : '正在分析你的修改…')
      : r.status === 'error' ? '无法提炼这次的改法'
        : learnedTitle(r, false)
  const float = r !== null && createPortal(h('div', { className: 'sc-float', role: 'status' },
    h('div', { className: 'sc-float-head' }, h('span', null, title),
      h('button', { type: 'button', className: 'sc-x', 'aria-label': '关闭', onClick: dismissResult }, '×')),
    r.status === 'error' && h('span', { className: 'sc-error' }, r.error),
    r.status === 'error' && h('div', { className: 'sc-row sc-row-end' }, h('button', { type: 'button', className: 'sc-btn', onClick: actions.retryLearn }, '重试')),
    r.status === 'done' && learnedNote(r, cards),
    r.status === 'done' && r.candidates.length > 0 && h(Learned, { items: r.candidates, cardId: r.cardId, onDone: actions.resolved, barClass: 'sc-row sc-row-end' })), document.body)
  return h(React.Fragment, null, editor, float)
}

// ---------- 输入框左侧的切卡入口（只有 ≥2 张卡时出现） ----------

function CardChip({ sessionId, useCards, refresh }) {
  const cards = useCards(s => s.cards)
  const [selected, setSelected] = useState(null)
  const [open, setOpen] = useState(false)
  const rootRef = useRef(null)
  useEffect(() => {
    refresh()
    api('selection', { sessionId }).then(d => setSelected(d.cardId)).catch(() => {})
  }, [sessionId])
  useEffect(() => {
    if (!open) return undefined
    const onDown = (e) => { if (!rootRef.current?.contains(e.target)) setOpen(false) }
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false) }
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => { document.removeEventListener('mousedown', onDown); document.removeEventListener('keydown', onKey) }
  }, [open])
  if (cards.length < 2) return null
  // 没有手动指定时，由模型按每张卡的「什么时候用」自己挑。
  const current = cards.find(c => c.id === selected) ?? null
  const choose = (cardId) => {
    setOpen(false)
    setSelected(cardId)
    api('select', { sessionId, cardId }).catch(() => {})
  }
  const item = (id, name, note) => h('button', { key: id ?? 'auto', type: 'button', role: 'menuitemradio', 'aria-checked': id === (current?.id ?? null), className: `sc-menu-item${id === (current?.id ?? null) ? ' sc-menu-on' : ''}`, onClick: () => choose(id) },
    h('span', null, name), note && h('small', null, note))
  return h('div', { className: 'sc-chip-wrap', ref: rootRef },
    h('button', { type: 'button', className: 'sc-chip', 'aria-haspopup': 'menu', 'aria-expanded': open, title: '选择本会话使用的风格卡', onClick: () => setOpen(!open) },
      h(CardIcon, { size: 14 }), current ? current.name : '风格卡：自动'),
    open && h('div', { className: 'sc-menu', role: 'menu' },
      h('div', { className: 'sc-menu-title' }, '本会话使用的风格卡'),
      item(null, '自动', '按内容自动选择'),
      cards.map(c => item(c.id, c.name, c.whenToUse))))
}

// ---------- 左侧栏的风格卡页面 ----------

const day = iso => { try { const d = new Date(iso); return `${d.getMonth() + 1} 月 ${d.getDate()} 日` } catch { return '' } }
const percent = x => `${Math.round(x * 100)}%`
const mean = xs => xs.reduce((a, b) => a + b, 0) / xs.length

function ImportBox({ cardId, onDone, hero = false, onCancel }) {
  const [raw, setRaw] = useState('')
  const [items, setItems] = useState(null) // 只有发现可疑段落时才出现：[{ text, label, why, keep }]
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const [over, setOver] = useState(false)
  const fileRef = useRef(null)
  const LABEL = { other: '疑似转发或引用', ai: '疑似 AI 生成' }
  // 用单独一行 --- 或两个以上空行分篇；都没有就当成一篇。
  const split = text => text.split(/\n\s*\n\s*\n+|\n\s*-{3,}\s*\n/).map(t => t.trim()).filter(t => t !== '')
  const save = async (texts) => {
    await api('import/commit', { cardId, texts, source: 'paste' })
    setRaw(''); setItems(null); onDone(texts.length)
  }
  const submit = async () => {
    const texts = split(raw)
    if (texts.length === 0) return
    setBusy(true); setError(null)
    try {
      let labels
      try { labels = (await api('import/analyze', { texts })).labels } catch { labels = null }
      // 全是本人写的：直接入卡，不多问一步。有可疑的才请用户确认。
      if (labels !== null && labels.every(l => l.label === 'self')) await save(texts)
      else setItems(texts.map((text, i) => ({ text, label: labels?.[i].label ?? 'self', why: labels?.[i].why ?? '', keep: (labels?.[i].label ?? 'self') === 'self' })))
    } catch (e) { setError(e.message) }
    setBusy(false)
  }
  const confirm = async () => {
    setBusy(true); setError(null)
    try { await save(items.filter(i => i.keep).map(i => i.text)) } catch (e) { setError(e.message) }
    setBusy(false)
  }
  const readFiles = async (files) => {
    const texts = await Promise.all([...files].filter(f => /\.(md|txt)$/i.test(f.name) || f.type.startsWith('text/')).map(f => f.text()))
    setRaw(prev => [prev, ...texts].filter(t => t.trim() !== '').join('\n\n---\n\n'))
  }
  if (items !== null) {
    const kept = items.filter(i => i.keep).length
    const flagged = items.filter(i => i.label !== 'self').length
    return h('div', { className: 'sc-import' },
      h('p', { className: 'sc-sub' }, flagged > 0 ? `有 ${flagged} 段疑似不是你写的，默认不导入` : '无法自动检查，请手动勾选要导入的段落'),
      error && h('span', { className: 'sc-error' }, error),
      h('div', { className: 'sc-list' }, items.map((item, i) => h('label', { key: i, className: 'sc-check' },
        h('input', { type: 'checkbox', checked: item.keep, onChange: e => setItems(items.map((x, j) => (j === i ? { ...x, keep: e.target.checked } : x))) }),
        h('span', { className: 'sc-check-body' },
          h('span', { className: 'sc-text sc-clamp' }, item.text),
          item.label !== 'self' && h('span', { className: 'sc-flag' }, LABEL[item.label]))))),
      h('div', { className: 'sc-row' },
        h('button', { type: 'button', className: 'sc-btn sc-btn-primary', disabled: busy || kept === 0, onClick: confirm }, `导入 ${kept} 段`),
        h('button', { type: 'button', className: 'sc-btn', disabled: busy, onClick: () => setItems(null) }, '返回')))
  }
  return h('div', { className: 'sc-import' },
    h('textarea', {
      className: `sc-textarea ${hero ? 'sc-textarea-hero' : 'sc-textarea-sm'}${over ? ' sc-drop' : ''}`, 'aria-label': '粘贴你写过的文字', autoFocus: hero,
      placeholder: '粘贴文字，或拖入 .md / .txt 文件\n多篇之间用单独一行 --- 分隔',
      value: raw, onChange: e => setRaw(e.target.value),
      onDragOver: (e) => { e.preventDefault(); setOver(true) }, onDragLeave: () => setOver(false),
      onDrop: (e) => { e.preventDefault(); setOver(false); if (e.dataTransfer?.files?.length) void readFiles(e.dataTransfer.files) },
    }),
    error && h('span', { className: 'sc-error' }, error),
    h('div', { className: 'sc-row' },
      h('button', { type: 'button', className: `sc-btn sc-btn-primary${hero ? ' sc-btn-lg' : ''}`, disabled: busy || raw.trim() === '', onClick: submit }, busy ? '正在导入…' : '导入'),
      h('button', { type: 'button', className: `sc-btn${hero ? ' sc-btn-lg' : ''}`, disabled: busy, onClick: () => fileRef.current?.click() }, '选择文件'),
      onCancel && h('button', { type: 'button', className: `sc-btn${hero ? ' sc-btn-lg' : ''}`, disabled: busy, onClick: onCancel }, '取消'),
      h('input', { ref: fileRef, type: 'file', accept: '.md,.txt,text/plain,text/markdown', multiple: true, hidden: true, onChange: (e) => { void readFiles(e.target.files); e.target.value = '' } })))
}

/**
 * 悬停预览：盖在列表上，不占位置。鼠标在某一行停一小会儿才出现，免得划过列表时一路闪。
 * 鼠标可以移进弹窗里往下滚着看全文；弹窗大小不变；移出弹窗就收起。
 * load 是可选的：先显示手头已有的开头，同时去取全文。
 */
function usePeek() {
  const [peek, setPeek] = useState(null) // { key, text, foot, style }
  const showTimer = useRef(null)
  const hideTimer = useRef(null)
  const seq = useRef(0)
  useEffect(() => () => { clearTimeout(showTimer.current); clearTimeout(hideTimer.current) }, [])
  const hide = () => { clearTimeout(showTimer.current); clearTimeout(hideTimer.current); setPeek(null) }
  // 从行上移开时等一小会儿再收：留出把鼠标移进弹窗的时间。
  const hideSoon = () => { clearTimeout(showTimer.current); clearTimeout(hideTimer.current); hideTimer.current = setTimeout(() => setPeek(null), 200) }
  const show = (el, text, foot, load) => {
    clearTimeout(showTimer.current); clearTimeout(hideTimer.current)
    showTimer.current = setTimeout(() => {
      const r = el.getBoundingClientRect()
      const below = window.innerHeight - r.bottom
      const style = { left: r.left + 28, width: r.width - 28 }
      // 下方放不下就放到上方。弹窗贴着这一行，鼠标移过去不会经过空隙。
      const want = Math.max(320, Math.round(window.innerHeight * 0.5))
      if (below >= 220 || below >= r.top) Object.assign(style, { top: r.bottom - 4, maxHeight: Math.min(want, Math.max(120, below - 16)) })
      else Object.assign(style, { bottom: window.innerHeight - r.top - 4, maxHeight: Math.min(want, Math.max(120, r.top - 16)) })
      const key = ++seq.current
      setPeek({ key, text, foot, style })
      if (load) load().then((full) => { if (typeof full === 'string' && full !== '') setPeek(p => (p && p.key === key ? { ...p, text: full } : p)) }).catch(() => {})
    }, 180)
  }
  const node = peek && createPortal(h('div', {
    className: 'sc-peek', style: peek.style, role: 'tooltip',
    onMouseEnter: () => clearTimeout(hideTimer.current), onMouseLeave: hide,
  },
    h('div', { className: 'sc-peek-text', tabIndex: 0 }, peek.text.replace(/\n\s*\n+/g, '\n')),
    peek.foot && h('div', { className: 'sc-peek-foot' }, peek.foot)), document.body)
  /** 展开到一行上的事件处理。 */
  const on = (text, foot, load) => ({
    onMouseEnter: e => show(e.currentTarget, text, foot, load), onMouseLeave: hideSoon,
    onFocus: e => show(e.currentTarget, text, foot, load), onBlur: hideSoon,
  })
  return { node, hide, on }
}

/** 短名单最多几篇。写稿时一次能读进去的样本大约就是这个量。 */
const SHORTLIST = 18

/**
 * 自动查找：点了就开始。机器从各处分散取一批，模型挑出最像本人写的十几篇并预选好，
 * 用户只在这份短名单上划掉不要的。不让人选来源，也不让人从几百篇里挑。
 */
function AutoFind({ cardId, onDone, onCancel, onManual }) {
  const [step, setStep] = useState('working') // working | results | empty | failed
  const [scan, setScan] = useState(null) // { scanId, items: [{ id, title, source, snippet, recommend, score, why, short, keep }] }
  const [progress, setProgress] = useState({ done: 0, total: 0 })
  const [round, setRound] = useState(0)
  const [showRest, setShowRest] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const [reason, setReason] = useState('')
  const runId = useRef(0)
  const peek = usePeek()
  const BATCH = 15
  useEffect(() => {
    const mine = ++runId.current
    const alive = () => runId.current === mine
    setStep('working'); setError(null); setReason(''); setShowRest(false); setProgress({ done: 0, total: 0 })
    ;(async () => {
      let data
      try { data = await api('scan/start', { cardId, round }) } catch (e) { if (alive()) { setError(e.message); setStep('failed') } return }
      if (!alive()) return
      if (data.candidates.length === 0) { setStep('empty'); return }
      const items = data.candidates.map(c => ({ ...c, recommend: false, score: 0, why: '', short: false, keep: false }))
      setProgress({ done: 0, total: items.length })
      let failed = 0, done = 0
      const batches = []
      for (let i = 0; i < items.length; i += BATCH) batches.push(items.slice(i, i + BATCH).map(c => c.id))
      let why = ''
      const judge = async (ids) => {
        try {
          const { results } = await api('scan/judge', { scanId: data.scanId, ids })
          for (const r of results) { const it = items.find(c => c.id === r.id); if (it) Object.assign(it, { recommend: r.recommend, score: r.score ?? 3, why: r.why }) }
        } catch (e) { failed += ids.length; why ||= String(e?.message ?? e) }
        done += ids.length
        if (alive()) setProgress({ done, total: items.length })
      }
      // 最多同时 4 批，谁先回来谁先算进度。
      const queue = [...batches]
      await Promise.all(Array.from({ length: 4 }, async () => { while (queue.length > 0) await judge(queue.shift()) }))
      if (!alive()) return
      if (failed === items.length) {
        // 模型用不了：把最近的一批列出来，都不勾，由用户自己定。
        setError('无法自动挑选，请手动勾选'); setReason(why)
        items.slice(0, SHORTLIST).forEach((c) => { c.short = true })
      } else {
        const picked = shortlist(items, SHORTLIST)
        for (const c of items) { c.short = picked.has(c.id); c.keep = c.short }
      }
      setScan({ scanId: data.scanId, items, more: data.more === true })
      setStep('results')
    })()
    return () => { runId.current++ }
  }, [round])
  const commit = async () => {
    setBusy(true); setError(null)
    try { const { added } = await api('scan/import', { scanId: scan.scanId, cardId, ids: scan.items.filter(c => c.keep).map(c => c.id) }); onDone(added) } catch (e) { setError(e.message); setBusy(false) }
  }
  const setKeep = fn => setScan({ ...scan, items: scan.items.map(c => ({ ...c, keep: fn(c) })) })

  if (step === 'working') {
    return h('div', { className: 'sc-import' },
      h('p', { className: 'sc-progress' }, progress.total === 0 ? '正在查找…' : `正在挑选 ${progress.done} / ${progress.total}`),
      h('div', { className: 'sc-bar' }, h('span', { style: { width: `${progress.total ? Math.round(progress.done / progress.total * 100) : 0}%` } })),
      h('div', { className: 'sc-row' }, h('button', { type: 'button', className: 'sc-btn', onClick: onCancel }, '取消')))
  }
  if (step === 'failed' || step === 'empty') {
    // 没读到（比如插件刚更新还没重启），或这台机器上确实没有：说清原因，给出另一条路。
    return h('div', { className: 'sc-import' },
      step === 'failed' ? h('span', { className: 'sc-error' }, error) : h('p', { className: 'sc-sub' }, '没有找到你写过的文字'),
      h('div', { className: 'sc-row' },
        h('button', { type: 'button', className: 'sc-btn sc-btn-primary', onClick: onManual }, '手动导入'),
        h('button', { type: 'button', className: 'sc-btn', onClick: onCancel }, '返回')))
  }
  const main = scan.items.filter(c => c.short)
  const rest = scan.items.filter(c => !c.short)
  const kept = scan.items.filter(c => c.keep).length
  const row = item => h('label', {
    key: item.id, className: 'sc-check',
    ...peek.on(item.preview ?? item.snippet, [
      `共 ${item.chars} 字`,
      h('span', { key: 'p' }, item.path.split(/[\\/]/).slice(-2).join(' / '))],
    item.chars > (item.preview ?? '').length ? () => api('scan/text', { scanId: scan.scanId, id: item.id }).then(d => d.text) : undefined),
  },
    h('input', { type: 'checkbox', checked: item.keep, onChange: e => setKeep(c => (c.id === item.id ? e.target.checked : c.keep)) }),
    h('span', { className: 'sc-check-body' },
      h('span', { className: 'sc-cand-title' }, h('span', { className: 'sc-item-name' }, item.title), h('span', { className: 'sc-tag' }, item.source), !item.recommend && item.why && h('span', { className: 'sc-count' }, item.why)),
      h('span', { className: 'sc-text sc-clamp sc-clamp-3' }, plain(item.snippet))))
  return h('div', { className: 'sc-import' },
    h('div', { className: 'sc-row sc-row-between sc-toolbar' },
      h('p', { className: 'sc-sub' }, error ? '' : main.length > 0 ? `看了 ${scan.items.length} 篇，挑出 ${main.length} 篇` : `看了 ${scan.items.length} 篇，没有找到像你写的`),
      h('div', { className: 'sc-row' },
        scan.more && h('button', { type: 'button', className: 'sc-link', disabled: busy, onClick: () => setRound(round + 1) }, '换一批'),
        h('button', { type: 'button', className: 'sc-link', onClick: () => setKeep(c => c.short || (showRest && !c.short)) }, '全选'),
        h('button', { type: 'button', className: 'sc-link', onClick: () => setKeep(() => false) }, '取消全选'))),
    error && h('span', { className: 'sc-error' }, error),
    error && reason && h('span', { className: 'sc-sub' }, reason),
    h('div', { className: 'sc-list sc-scroll', onScroll: peek.hide },
      main.map(row),
      rest.length > 0 && h('button', { type: 'button', className: 'sc-rest', 'aria-expanded': showRest, onClick: () => setShowRest(!showRest) }, showRest ? '收起' : `展开其余 ${rest.length} 篇`),
      showRest && rest.map(row)),
    peek.node,
    h('div', { className: 'sc-row' },
      h('button', { type: 'button', className: 'sc-btn sc-btn-primary', disabled: busy || kept === 0, onClick: commit }, `导入 ${kept} 篇`),
      h('button', { type: 'button', className: 'sc-btn', disabled: busy, onClick: onCancel }, '取消')))
}

/** 新建或编辑一张风格卡。弹窗里填名称和适用场景，做法照宿主「自动化任务」的新建和编辑。 */
function CardDialog({ card, onClose, onSaved }) {
  const creating = card === null
  const [name, setName] = useState(card?.name ?? '')
  const [whenToUse, setWhen] = useState(card?.whenToUse ?? '')
  const [notFor, setNotFor] = useState(card?.notFor ?? '')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const submit = async () => {
    if (name.trim() === '' || busy) return
    setBusy(true); setError(null)
    try {
      if (creating) { const { id } = await api('card/create', { name, whenToUse, notFor }); await onSaved(id) }
      else { await api('card/update', { cardId: card.id, name, whenToUse, notFor }); await onSaved(card.id) }
    } catch (e) { setError(e.message); setBusy(false) }
  }
  const field = (label, value, set, placeholder, first) => h('label', { className: 'sc-field' }, h('span', null, label),
    h('input', { className: 'sc-input', value, placeholder, maxLength: first ? 60 : 200, autoFocus: first, 'data-modal-autofocus': first || undefined, onChange: e => set(e.target.value) }))
  return h(Dialog, {
    title: creating ? '新建风格卡' : '编辑风格卡', onClose,
    footer: h('div', { className: 'sc-dialog-actions' },
      h('button', { type: 'button', className: 'sc-btn', onClick: onClose }, '取消'),
      h('button', { type: 'button', className: 'sc-btn sc-btn-primary', disabled: busy || name.trim() === '', onClick: submit }, creating ? '创建' : '保存')),
  },
    h('form', { className: 'sc-form', onSubmit: (e) => { e.preventDefault(); void submit() } },
      field('名称', name, setName, '例如：英文职场邮件', true),
      field('适用场景', whenToUse, setWhen, '例如：给同事和客户写英文邮件'),
      field('不适用场景', notFor, setNotFor, '例如：中文帖子、代码'),
      error && h('span', { className: 'sc-error' }, error),
      h('button', { type: 'submit', hidden: true })))
}

/** 一条生效的写法。点编辑图标直接在原地改文字，回车保存，Esc 取消。 */
function RuleRow({ rule, cardId, run }) {
  const [draft, setDraft] = useState(null) // null 表示没在编辑
  const save = run(async () => { await api('rule/update', { cardId, ruleId: rule.id, rule: draft }); setDraft(null) })
  return h('div', { className: 'sc-rule' },
    draft === null
      ? h('div', { className: 'sc-rule-head' }, h('div', { className: 'sc-rule-title' }, rule.rule, rule.count > 1 && h('span', { className: 'sc-times' }, `${rule.count} 处`)),
        h('div', { className: 'sc-row-tight sc-quiet' },
          h(IconBtn, { label: '编辑', onClick: () => setDraft(rule.rule) }, icon('IconEditOutlineRegular', PencilIcon)),
          h(IconBtn, { label: '删除', onClick: run(() => api('rule/status', { cardId, ruleId: rule.id, status: 'deleted' })) }, icon('IconTrashOutlineRegular', TrashIcon))))
      : h('form', { className: 'sc-row', onSubmit: (e) => { e.preventDefault(); if (draft.trim() !== '') void save() } },
        h('input', { className: 'sc-input sc-grow', 'aria-label': '写法', autoFocus: true, value: draft, onChange: e => setDraft(e.target.value), onKeyDown: (e) => { if (e.key === 'Escape') setDraft(null) } }),
        h('button', { type: 'submit', className: 'sc-btn sc-btn-primary', disabled: draft.trim() === '' }, '保存'),
        h('button', { type: 'button', className: 'sc-btn', onClick: () => setDraft(null) }, '取消')),
    (rule.before || rule.after) && h('p', { className: 'sc-pair' }, h('s', null, rule.before), h('span', { 'aria-hidden': true }, '→'), h('span', null, rule.after)))
}

/** 范文在列表里显示的标题：导入时带着就用它，否则取正文第一行。 */
const firstLine = text => plain(text.trim().split('\n')[0])
const sampleTitle = s => (s.title || firstLine(s.text)).slice(0, 60)
/** 范文从哪来。自动查找导入的带着具体位置；更早导入的没有记，只能说是哪种方式。 */
const sampleWhere = (s) => {
  if (s.where) return s.where
  // 这两个是来源的名字，不是按钮；英文里和按钮用不同的词。
  if (s.source === 'scan') return isChinese() ? '本机文件' : 'Local file'
  return isChinese() ? '手动导入' : 'Pasted'
}
/** 标题取自第一行时，摘要从第二行起，免得同一句话出现两遍。 */
const sampleSnippet = (s) => {
  const body = s.title ? s.text : s.text.trim().split('\n').slice(1).join(' ')
  return plain(body).slice(0, 400)
}
/** 范文默认显示几篇，其余收起。 */
const SAMPLES_SHOWN = 5

function CardsPage({ useCards, refresh }) {
  const state = useCards(s => s)
  const [current, setCurrent] = useState(null)
  const [mode, setMode] = useState(null) // null | 'create' | 'edit' | 'delete' | 'import' | 'find'
  const [showOff, setShowOff] = useState(false)
  const [showSamples, setShowSamples] = useState(false)
  const [error, setError] = useState(null)
  const [notice, setNotice] = useState(null)
  const peek = usePeek()
  useEffect(() => { refresh() }, [])
  useEffect(() => {
    if (notice === null) return undefined
    const timer = setTimeout(() => setNotice(null), 2000)
    return () => clearTimeout(timer)
  }, [notice])
  const cards = state.cards
  const card = cards.find(c => c.id === current) ?? cards.find(c => c.isDefault) ?? cards[0]
  const detail = card ? state.detail[card.id] : undefined
  const run = fn => async () => { setError(null); try { await fn(); await refresh() } catch (e) { setError(e.message) } }
  if (!card || !detail) return h('div', { className: 'sc-page' }, h('div', { className: 'sc-page-inner' }, state.error && h('div', { className: 'sc-error' }, state.error)))

  const active = detail.rules.filter(r => r.status === 'active')
  const off = detail.rules.filter(r => r.status !== 'active')
  const multi = cards.length > 1
  const blank = detail.rules.length === 0 && detail.samples.length === 0 && detail.pending.length === 0
  const folder = state.root ? `${state.root}/cards/${card.id}` : ''
  const imported = async () => { setMode(null); await refresh() }

  // 插件更新后还没重启：页面是新的，后台是旧的，按钮点下去会出错。只说这一件事。
  if (state.loaded && VERSION !== '' && state.version !== VERSION) {
    return h('div', { className: 'sc-page' }, h('div', { className: 'sc-page-inner' },
      h('header', { className: 'sc-head' }, h('div', null, h('h1', null, '语言风格卡'))),
      h('div', { className: 'sc-blank' }, h('p', { className: 'sc-blank-title' }, '插件已更新，重启 DeepSeek Harness 后生效'))))
  }
  const flowing = mode === 'find' || mode === 'import'
  const empty = blank && !multi
  // 「更多」里放不常用的操作，做法照宿主页面右上角的「更多」菜单。
  const more = [
    // 只有默认那一张、自己还没建过卡时，不出现「编辑」。
    multi && { id: 'edit', label: '编辑', onSelect: () => setMode('edit') },
    !card.isDefault && { id: 'default', label: '设为默认', onSelect: run(() => api('card/default', { cardId: card.id })) },
    folder && { id: 'path', label: '复制数据路径', onSelect: async () => { const ok = await copyText(folder); setNotice({ text: ok ? '复制成功' : '无法复制', ok }) } },
    multi && { id: 'delete', label: '删除', danger: true, onSelect: () => setMode('delete') },
  ].filter(Boolean)
  const samples = showSamples ? detail.samples : detail.samples.slice(0, SAMPLES_SHOWN)
  const hidden = detail.samples.length - SAMPLES_SHOWN

  // 版式照 DSH 自带页面：标题在左上，主操作在右上，空状态在内容区居中。
  return h('div', { className: 'sc-page' }, h('div', { className: `sc-page-inner${flowing ? ' sc-fill' : ''}` },
    h('header', { className: 'sc-head' },
      h('div', null,
        h('h1', null, '语言风格卡'),
        h('p', { className: 'sc-sub' }, '从你写过的文字和每次改稿中学习你的写法')),
      // 空卡时这两个按钮在页面中间，右上角不再重复。
      !flowing && !empty && h('div', { className: 'sc-row' },
        h('button', { type: 'button', className: 'sc-btn sc-btn-lg', onClick: () => setMode('import') }, '手动导入'),
        h('button', { type: 'button', className: 'sc-btn sc-btn-primary sc-btn-lg', onClick: () => setMode('find') }, '自动查找'))),
    (state.error || error) && h('div', { className: 'sc-error' }, state.error || error),

    flowing && h('div', { className: 'sc-flow' },
      h('h2', null, mode === 'find' ? '自动查找' : '手动导入'),
      mode === 'find'
        ? h(AutoFind, { key: card.id, cardId: card.id, onDone: imported, onCancel: () => setMode(null), onManual: () => setMode('import') })
        : h(ImportBox, { key: card.id, cardId: card.id, onDone: imported, hero: empty, onCancel: () => setMode(null) })),

    // 第一次打开：只有一句话和两个按钮。
    empty && mode === null && h('div', { className: 'sc-blank' },
      h('p', { className: 'sc-blank-title' }, '还没有学到你的写法'),
      h('div', { className: 'sc-row' },
        h('button', { type: 'button', className: 'sc-btn sc-btn-primary sc-btn-lg', onClick: () => setMode('find') }, '自动查找'),
        h('button', { type: 'button', className: 'sc-btn sc-btn-lg', onClick: () => setMode('import') }, '手动导入')),
      h('p', { className: 'sc-sub' }, '也可以跳过，在会话里让它写一篇，直接改它的稿')),

    !empty && !flowing && h(React.Fragment, null,
      // 风格卡一栏：每张卡一个标签，后面跟「新建」；这张卡的其他操作收在右边的「更多」里。
      h('div', { className: 'sc-cardbar' },
        h('div', { className: 'sc-tabs', role: 'tablist', 'aria-label': '风格卡' },
          cards.map(c => h('button', { key: c.id, type: 'button', role: 'tab', 'aria-selected': c.id === card.id, className: `sc-tab${c.id === card.id ? ' sc-tab-on' : ''}`, onClick: () => { setCurrent(c.id); setMode(null); setShowSamples(false); setShowOff(false) } },
            c.name, c.id !== card.id && c.pending > 0 && h('span', { className: 'sc-badge' }, c.pending))),
          h('button', { type: 'button', className: 'sc-btn sc-btn-new', 'aria-label': '新建风格卡', onClick: () => setMode('create') }, icon('IconPlusOutlineRegular', PlusIcon), '新建')),
        h(MoreMenu, { label: '更多', items: more })),
      multi && card.whenToUse && h('p', { className: 'sc-sub sc-scene' }, `适用场景：${card.whenToUse}`),

      detail.pending.length > 0 && h('section', { className: 'sc-section sc-section-hl' },
        h('h2', null, '待确认', h('span', { className: 'sc-count' }, detail.pending.length)),
        h(Learned, { key: detail.pending.map(p => p.id).join(), items: detail.pending, cardId: card.id, onDone: () => refresh(), barClass: 'sc-row sc-row-lead' })),

      h('section', { className: 'sc-section' },
        h('h2', null, '写法', active.length > 0 && h('span', { className: 'sc-count' }, active.length)),
        active.length === 0
          ? h('p', { className: 'sc-empty' }, '还没有写法。在会话里改它写的稿，学到的写法会显示在这里')
          : h('div', { className: 'sc-list' }, active.map(r => h(RuleRow, { key: r.id, rule: r, cardId: card.id, run }))),
        off.length > 0 && h('button', { type: 'button', className: 'sc-rest', 'aria-expanded': showOff, onClick: () => setShowOff(!showOff) }, showOff ? '收起' : `已停用 ${off.length} 条`),
        showOff && off.length > 0 && h('div', { className: 'sc-list' }, off.map(r => h('div', { key: r.id, className: 'sc-rule sc-rule-off' },
          h('div', { className: 'sc-rule-head' }, h('div', { className: 'sc-rule-title' }, r.rule),
            h('button', { type: 'button', className: 'sc-btn sc-btn-sm', onClick: run(() => api('rule/status', { cardId: card.id, ruleId: r.id, status: 'active' })) }, '恢复')),
          h('p', { className: 'sc-source' }, r.status === 'superseded'
            ? `已被替代：${detail.rules.find(x => x.id === r.superseded_by)?.rule ?? r.superseded_by}`
            : '已删除'))))),

      h('section', { className: 'sc-section' },
        h('h2', null, '范文', detail.samples.length > 0 && h('span', { className: 'sc-count' }, detail.samples.length)),
        detail.samples.length === 0
          ? h('p', { className: 'sc-empty' }, '还没有范文。导入你写过的文字，会显示在这里')
          : h('div', { className: 'sc-list' }, samples.map((s) => {
            const snippet = sampleSnippet(s)
            return h('div', { key: s.id, className: 'sc-item', ...peek.on(s.text, `共 ${s.text.length} 字`) },
              h('div', { className: 'sc-item-body' },
                h('div', { className: 'sc-cand-title' }, h('span', { className: 'sc-item-name' }, sampleTitle(s)), h('span', { className: 'sc-tag' }, sampleWhere(s))),
                snippet !== '' && h('span', { className: 'sc-text sc-clamp' }, snippet)),
              h('div', { className: 'sc-quiet' },
                h(IconBtn, { label: '移除', onClick: run(() => api('sample/remove', { cardId: card.id, sampleId: s.id })) }, icon('IconTrashOutlineRegular', TrashIcon))))
          })),
        hidden > 0 && h('button', { type: 'button', className: 'sc-rest', 'aria-expanded': showSamples, onClick: () => setShowSamples(!showSamples) }, showSamples ? '收起' : `展开其余 ${hidden} 篇`)),

      peek.node),

    mode === 'create' && h(CardDialog, { key: 'create', card: null, onClose: () => setMode(null), onSaved: async (id) => { await refresh(); setCurrent(id); setMode(null) } }),
    mode === 'edit' && h(CardDialog, { key: `edit-${card.id}`, card, onClose: () => setMode(null), onSaved: async () => { await refresh(); setMode(null) } }),
    mode === 'delete' && h(Dialog, {
      title: `删除「${card.name}」？`, description: '删除后，其中的写法和范文将一并移除。', onClose: () => setMode(null),
      footer: h('div', { className: 'sc-dialog-actions' },
        h('button', { type: 'button', className: 'sc-btn', 'data-modal-autofocus': true, onClick: () => setMode(null) }, '取消'),
        h('button', { type: 'button', className: 'sc-btn sc-btn-danger', onClick: run(async () => { await api('card/delete', { cardId: card.id }); setMode(null); setCurrent(null) }) }, '确认删除')),
    }),
    notice !== null && h(Notice, { text: notice.text, ok: notice.ok, onDone: () => setNotice(null) })))
}

// ---------- 注册 ----------

export function apply(ctx) {
  // 界面侧任何一处抛错都会让整个页面启动失败，所以每个注册单独包起来。
  const safely = (label, fn) => { try { fn() } catch (error) { console.error(`[style-card] ${label} 注册失败`, error) } }

  safely('样式', () => ctx.effect(() => {
    const style = document.createElement('style')
    style.dataset.styleCard = ''
    style.textContent = css
    document.head.appendChild(style)
    return () => style.remove()
  }))

  const cards = createStore({ cards: [], detail: {}, root: '', error: null, loaded: false, version: '' })
  const refresh = async () => {
    try { const data = await api('state'); cards.set({ cards: data.cards, detail: data.detail, root: data.root ?? '', error: null, loaded: true, version: data.version ?? '' }) } catch (e) { cards.set({ error: e.message }) }
  }

  // 每个会话一份改稿状态：正在改的稿（editing）、复制之后的学习结果（result）、开在哪（surface）。
  const editors = new Map()
  const editorFor = (sessionId) => {
    let store = editors.get(sessionId)
    if (store === undefined) { store = createStore({ editing: null, result: null, surface: 'modal', visible: false }); editors.set(sessionId, store) }
    return store
  }
  /** 右侧面板。宿主没有这个能力时是 null，改稿退回到弹窗。 */
  let panel = null
  /** 每个会话第一次出现在屏幕上的时间，和已经见过的回复：用来分辨「刚写完的」和「翻出来的旧回复」。 */
  const sessionSeen = new Map()
  const knownReplies = new Set()
  let commentSeq = 0

  const editorActions = (sessionId) => {
    const store = editorFor(sessionId)
    const edit = patch => store.set(s => ({ editing: s.editing && { ...s.editing, ...(typeof patch === 'function' ? patch(s.editing) : patch) } }))
    /** 提炼这次改稿。失败时把这次的内容留着，用户点「重试」不用重改一遍。 */
    const learnFrom = async (payload, copied) => {
      const marked = markChanges(payload.draft, payload.final)
      store.set({ result: { status: 'working', copied, candidates: [], sentences: marked.removed.length + marked.added.length } })
      try {
        const data = await api('learn', payload)
        const unchanged = payload.final.trim() === payload.draft.trim() && payload.comments.length === 0
        // 没改字又没复制成功：没有任何可报告的事，编辑区里已经有错误提示。
        store.set({ result: unchanged && !copied ? null : { status: 'done', copied, cardId: data.cardId, candidates: data.candidates, summary: data.summary, unchanged } })
        void refresh()
      } catch (e) {
        store.set({ result: { status: 'error', copied, error: e.message, candidates: [], payload } })
      }
    }
    return {
      setText: text => edit({ text, error: null }),
      pickDraft: index => edit(e => ({ index, draft: e.drafts[index], text: e.drafts[index], comments: [], applied: [], undo: null, error: null })),
      addComment: comment => edit(e => ({ comments: [...e.comments, { id: `c${++commentSeq}`, ...comment }], error: null })),
      removeComment: id => edit(e => ({ comments: e.comments.filter(c => c.id !== id) })),
      restore: () => edit(e => ({ text: e.draft, comments: [], applied: [], undo: null, error: null })),
      // 按批注修改：把稿子和批注交给模型，在原地改。改完能撤销。
      revise: async () => {
        const before = store.getSnapshot().editing
        if (!before || before.comments.length === 0 || before.revising) return
        edit({ revising: true, error: null })
        try {
          const { text } = await api('revise', { sessionId, text: before.text, comments: before.comments })
          edit(cur => (cur.messageId !== before.messageId || cur.index !== before.index ? { revising: false }
            : { text, comments: [], applied: [...before.applied, ...before.comments], undo: { text: before.text, comments: before.comments, applied: before.applied }, revising: false }))
        } catch (e) { edit({ revising: false, error: e.message }) }
      },
      undoRevise: () => edit(e => (e.undo ? { text: e.undo.text, comments: e.undo.comments, applied: e.undo.applied, undo: null } : {})),
      // 这一批写法处理完了（加入了几条，其余忽略）。
      resolved: ({ accepted }) => {
        store.set(s => (s.result === null ? {} : { result: { ...s.result, candidates: [], added: accepted, unchanged: true } }))
        void refresh()
      },
      retryLearn: () => { const last = store.getSnapshot().result; if (last?.payload) void learnFrom(last.payload, last.copied) },
      retryCopy: async () => {
        const s = store.getSnapshot()
        if (s.editing === null || !(await copyText(s.editing.text))) return
        store.set({ editing: s.surface === 'panel' ? { ...s.editing, copyFailed: false, done: true } : null })
      },
      commit: async () => {
        const s = store.getSnapshot()
        const editing = s.editing
        if (editing === null || editing.copyFailed || editing.revising) return
        // 先复制，再在后台提炼：用户点完通常马上切去别处粘贴。
        const copied = await copyText(editing.text)
        // 面板里：留在原地，换成「学到了什么」。弹窗里：收起弹窗，结果在右下角。复制失败：编辑区不关，让用户能拿到终稿。
        store.set({ editing: !copied ? { ...editing, copyFailed: true } : s.surface === 'panel' ? { ...editing, done: true } : null, result: { status: 'working', copied, candidates: [] } })
        // 改过的字和写过的批注都是用户的意见，一起交给提炼。
        const comments = [...editing.applied, ...editing.comments].map(({ quote, note }) => ({ quote, note }))
        await learnFrom({ sessionId, messageId: editing.messageId, draft: editing.draft, final: editing.text, comments }, copied)
      },
    }
  }
  const overlayInject = (sessionId) => {
    const store = editorFor(sessionId)
    return {
      hooks: { editor: store, cards },
      markSeen: () => { if (!sessionSeen.has(sessionId)) sessionSeen.set(sessionId, Date.now()) },
      // 关掉弹窗不丢稿：再点同一条回复的「改稿」，接着改。
      close: () => store.set({ visible: false, surface: 'closed' }),
      dismissResult: () => store.set({ result: null }),
      ...editorActions(sessionId),
    }
  }

  const entryInject = sessionId => ({
    /**
     * 是不是刚写完的回复。每条回复只问一次；翻出来的旧回复不算。
     * 优先看这一轮结束的时间；拿不到时间时，看它是不是在会话打开之后过了一阵才出现的。
     */
    isFresh: (messageId, endedAt) => {
      const key = `${sessionId}:${messageId}`
      if (knownReplies.has(key)) return false
      knownReplies.add(key)
      const ended = endedAt == null ? NaN : new Date(endedAt).getTime()
      if (Number.isFinite(ended)) return Date.now() - ended < 60_000
      const seen = sessionSeen.get(sessionId)
      return seen !== undefined && Date.now() - seen > 4000
    },
    /** 打开改稿。auto 是模型刚写完时自动打开：只开在右侧面板里，手上有没改完的稿就不打扰。 */
    openEditor: ({ messageId, reply, auto = false }) => {
      const store = editorFor(sessionId)
      const current = store.getSnapshot().editing
      const dirty = current !== null && current.done !== true && (current.text !== current.draft || current.comments.length > 0 || current.applied.length > 0)
      if (auto && (panel === null || dirty)) return
      // 正在改的就是这一篇：不重来，接着改。
      if (current === null || current.messageId !== messageId || current.done === true) {
        const drafts = extractDrafts(reply)
        if (drafts.length === 0) return
        const index = drafts.reduce((best, d, i) => (d.length > drafts[best].length ? i : best), 0)
        store.set({
          editing: { messageId, drafts, index, draft: drafts[index], text: drafts[index], comments: [], applied: [], undo: null, revising: false, copyFailed: false, error: null, done: false },
          result: null,
        })
        // 这篇以前改过：接着上次改到的样子，不用重改一遍。想从头来有「还原初稿」。
        if (!auto) {
          api('edit/last', { sessionId, messageId }).then((last) => {
            if (typeof last?.final !== 'string') return
            store.set((s) => {
              const e = s.editing
              if (e === null || e.messageId !== messageId || e.done === true || e.text !== e.draft) return {}
              const at = e.drafts.indexOf(last.draft)
              return at === -1 ? {} : { editing: { ...e, index: at, draft: e.drafts[at], text: last.final } }
            })
          }).catch(() => {})
        }
      }
      let surface = 'modal'
      if (panel !== null) {
        try { panel.open(sessionId, messageId); surface = 'panel' } catch (error) { console.error('[style-card] 右侧面板打不开，改用弹窗', error) }
      }
      store.set({ surface, visible: true })
      if (!auto) api('event', { type: 'edit_open', sessionId }).catch(() => {})
    },
  })
  safely('改稿图标按钮', () => ctx.slots.inject('conversation.chat.assistant-actions', () => ctx.slots.register({
    name: 'conversation.chat.assistant-actions', id: 'style-card-edit', order: 20, inject: entryInject,
  }, EditAction)))
  safely('改稿文字按钮', () => ctx.slots.inject('conversation.chat.turnTail', () => ctx.slots.register({
    name: 'conversation.chat.turnTail', id: 'style-card-edit', order: 20, inject: entryInject,
  }, TailEdit)))

  safely('编辑框', () => ctx.slots.inject('conversation.input.overlay', () => ctx.slots.register({
    name: 'conversation.input.overlay', id: 'style-card-editor', order: 30, inject: overlayInject,
  }, Overlay)))

  // 右侧面板里的改稿页。宿主提供右侧面板时才有；做法照宿主的「计划审阅」。
  safely('右侧改稿面板', () => {
    if (typeof ctx.inject !== 'function') return
    ctx.inject(['sidebarRight', 'sidebarRightTabs'], (host) => {
      const address = (sessionId, messageId) => `dsh-resource://${TAB_KIND}/${encodeURIComponent(sessionId)}/${encodeURIComponent(messageId)}`
      safely('右侧改稿面板类型', () => host.effect(() => host.sidebarRightTabs.register({
        id: TAB_ID, kind: TAB_KIND, patterns: [`dsh-resource://${TAB_KIND}/**`], title: () => tr('改稿'),
      })))
      safely('右侧改稿面板正文', () => host.slots.inject('sidebar.right.pane.tab', () => host.slots.register({
        name: 'sidebar.right.pane.tab', key: TAB_ID,
        inject: (sessionId) => {
          const store = editorFor(sessionId)
          return {
            hooks: { editor: store, cards },
            ...editorActions(sessionId),
            // 关掉这一页。稿已经复制完的，连同结果一起收掉；没改完的留着，再点「改稿」接着改。
            dropTab: (tabId) => { try { host.sidebarRight.close(tabId) } catch { /* 已经关了 */ } },
            closeTab: (tabId) => {
              const editing = store.getSnapshot().editing
              if (editing === null || editing.done === true) store.set({ editing: null, result: null })
              try { host.sidebarRight.close(tabId) } catch { /* 已经关了 */ }
            },
          }
        },
      }, DraftTab)))
      panel = {
        open: (sessionId, messageId) => host.sidebarRight.openResource(address(sessionId, messageId)),
      }
      host.effect(() => () => { panel = null })
    })
  })

  safely('切卡入口', () => ctx.slots.inject('conversation.input.left', () => ctx.slots.register({
    name: 'conversation.input.left', id: 'style-card-chip', order: 60,
    inject: () => ({ hooks: { cards }, refresh }),
  }, CardChip)))

  safely('风格卡页面', () => ctx.slots.inject('main', () => ctx.slots.register({
    name: 'main', key: PAGE_ID, inject: () => ({ hooks: { cards }, refresh }),
  }, CardsPage)))
  safely('侧栏入口', () => ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
    name: 'sidebar.panellist', id: PAGE_ID, order: 55, label: tr('语言风格卡'),
  }, CardIcon)))
}
