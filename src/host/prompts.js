// 给模型看的文本：触发指引、卡目录、工具返回、抽规则和去噪的提示词。
import { normalizeId } from '../shared/changes.js'

/** 固定不变的触发指引。文本永不随卡变化，不破坏系统提示缓存。 */
export const TRIGGER_GUIDE = `# 语言风格卡
用户在本机保存了自己的语言风格卡。当你要替用户起草、改写或润色“以用户本人口吻发给别人看的文字”（帖子、回复、邮件、消息、文章段落）时，动笔之前必须先调用 style_card_load 工具，拿到完整规则和真实样本后再写。
写代码、查资料、解释概念、调试、计算、翻译别人的文字时，不要调用它。
每次交出这类文字（包括按用户意见改过的新一稿），都把成稿单独放进一个 \`\`\` 代码块，代码块里只放成稿本身；说明和要用户确认的事写在代码块外面。`

/** 会变的卡目录。没有任何可用内容时返回空串（不注入）。 */
export function cardDirectory(cards, selectedId) {
  const usable = cards.filter(c => c.activeRules + c.samples > 0)
  if (usable.length === 0) return ''
  const lines = ['可用的语言风格卡：']
  for (const c of usable) {
    lines.push(`- ${c.id}｜${c.name}｜适用：${c.whenToUse || '未填'}｜不适用：${c.notFor || '未填'}｜${c.activeRules} 条规则，${c.samples} 篇样本${c.isDefault ? '｜默认' : ''}`)
  }
  if (selectedId && usable.some(c => c.id === selectedId)) lines.push(`用户在本会话选定了风格卡：${selectedId}。本会话写稿一律用这张。`)
  return lines.join('\n')
}

function bigrams(text) {
  const s = text.replace(/\s+/g, '')
  const set = new Set()
  for (let i = 0; i + 2 <= s.length; i++) set.add(s.slice(i, i + 2))
  return set
}
function overlap(a, b) {
  if (a.size === 0 || b.size === 0) return 0
  let inter = 0
  for (const g of a) if (b.has(g)) inter++
  return inter / (a.size + b.size - inter)
}

/** 样本在字符预算内全给；超出时按与任务的字面重合度排序，取到预算为止。 */
export function pickSamples(samples, task, budget) {
  const total = samples.reduce((n, s) => n + s.text.length, 0)
  if (total <= budget) return samples
  const tg = bigrams(task)
  const ranked = samples.map(s => ({ s, score: overlap(tg, bigrams(s.text)) })).sort((x, y) => y.score - x.score)
  const picked = []
  let used = 0
  for (const { s } of ranked) {
    if (used + s.text.length > budget) continue
    picked.push(s)
    used += s.text.length
  }
  return picked
}

export function renderRules(rules) {
  return rules.filter(r => r.status === 'active')
    .map(r => [`[${r.id}] ${r.rule}${r.count > 1 ? `（改稿里出现过 ${r.count} 次）` : ''}`, r.before ? `  改前：${r.before}` : '', r.after ? `  改后：${r.after}` : '', !r.before && !r.after && r.evidence ? `  依据：${r.evidence}` : ''].filter(Boolean).join('\n')).join('\n\n')
}

/** 历史改稿对：从最近的往回取，取到字符预算为止，再按时间正序给出。 */
export function pickEdits(edits, budget) {
  const picked = []
  let used = 0
  for (let i = edits.length - 1; i >= 0; i--) {
    const e = edits[i]
    if (!(e.ratio > 0)) continue
    const size = e.draft.length + e.final.length
    if (used + size > budget) break
    picked.unshift(e)
    used += size
  }
  return picked
}

/** style_card_load 的返回文本：一次给齐，不要求模型二次调用。 */
export function renderLoadResult(card, rules, samples, pickedSamples, pickedEdits = []) {
  const active = rules.filter(r => r.status === 'active')
  const parts = [`风格卡：${card.name}（${card.id}）`]
  if (active.length > 0) parts.push(`<全部生效规则 共${active.length}条>\n${renderRules(rules)}\n</全部生效规则>`)
  if (pickedSamples.length > 0) {
    parts.push(`<用户真实写过的样本 给出${pickedSamples.length}篇，共${samples.length}篇>\n${pickedSamples.map((s, i) => `<样本 ${i + 1}>\n${s.text}\n</样本>`).join('\n')}\n</用户真实写过的样本>`)
  }
  if (pickedEdits.length > 0) {
    parts.push(`<用户改过的稿 最近${pickedEdits.length}次>\n${pickedEdits.map((e, i) => `<改稿 ${i + 1}>\n<AI初稿>\n${e.draft}\n</AI初稿>\n<用户终稿>\n${e.final}\n</用户终稿>\n</改稿>`).join('\n')}\n</用户改过的稿>`)
  }
  if (active.length === 0 && pickedSamples.length === 0 && pickedEdits.length === 0) parts.push('这张卡还是空的，按你平常的方式写。')
  parts.push('写作要求：照规则、样本和用户终稿的写法写；互相冲突时以规则为准。规则里引的原话只是例子，学的是那种写法，不要照抄那句话。\n输出格式：把成稿单独放进一个 ``` 代码块，代码块里只放成稿本身，不加标题和说明。代码块前面不要开场白。确实有要用户确认的事，才在代码块后面写，越短越好。')
  return parts.join('\n\n')
}

export const EXTRACT_SYSTEM = '你是写作风格分析器。只输出 JSON，不要输出任何别的文字。'

/** 已有的写法，只给编号和一句话：用来判断重复和冲突。待确认的也算，免得同一条反复冒出来。 */
export function renderKnown(rules, pending = []) {
  return [
    ...rules.filter(r => r.status === 'active').map(r => `[${r.id}] ${r.rule}`),
    ...pending.map(p => `[${p.id}] ${p.rule}（待确认）`),
  ].join('\n')
}

const COUNT_ROWS = [['exclamations', '感叹号'], ['questions', '问号'], ['emoji', '表情'], ['listItems', '列表项'], ['quotes', '引号'], ['bold', '加粗'], ['hashtags', '话题标签']]
/**
 * 两稿的排版和标点对比，只列差别明显的。
 * 篇幅和句子数不给：一次改稿说明不了以后都写多长，句子数的变化多半来自删改，模型会据此编出错的写法。
 */
export function renderStats({ draft, final }) {
  const rows = []
  // 行数没变时，一行几句的变化只是句子数的变化（比如两稿都是一整段），不算排版习惯。
  if (draft.lines !== final.lines && Math.abs(draft.sentencesPerLine - final.sentencesPerLine) >= 0.5) rows.push(`平均一行写几句：初稿 ${draft.sentencesPerLine}，终稿 ${final.sentencesPerLine}`)
  const share = s => (s.lines === 0 ? 0 : s.linesEndingWithPunct / s.lines)
  if (Math.abs(share(draft) - share(final)) >= 0.4) rows.push(`行末带句号、问号、叹号的行：初稿 ${draft.lines} 行里有 ${draft.linesEndingWithPunct} 行，终稿 ${final.lines} 行里有 ${final.linesEndingWithPunct} 行`)
  for (const [k, label] of COUNT_ROWS) if (draft[k] !== final[k]) rows.push(`${label}：初稿 ${draft[k]} 个，终稿 ${final[k]} 个`)
  return rows.join('\n')
}

const RULE_STYLE = `每条写法（rule）怎么写：
- 换一个题目还用得上。不能带这篇稿子的题材、产品名、人名、事件；也不要把他这篇里的整句话当模板写进去（可以引他换掉的词，比如“因此”换成“所以”）。
- 写的是以后怎么写，不是这次怎么改。不说「比初稿……」「把原来的……」。
- 具体到照着就能做。「更口语」「更自然」「更简洁」「更有个人风格」这种不算，要写出具体怎么做。例如：「“因此”“然而”换成“所以”“但”」「开头直接说事，不写“大家好”」「一句一行，行末不加句号」「结尾问读者一个问题」「不用“首先、其次、最后”」。
- 大白话，像朋友提醒一句，一般不超过 30 个字。不用「主语、宾语、副词、句式」这类术语，不写「让……更……」这种解释。
- 终稿是什么语言，rule 和 what 就用什么语言写（终稿是英文就写英文，同样要口语、简短）。`

/**
 * 从一次改稿里提炼写法。
 * marked 是程序逐句对比的结果（改过的句子带【D1】【F1】记号），stats 是两稿的整体数字。
 * 模型要逐句交代每一处改了什么，再归纳成写法；有多少种改法就写多少条。
 */
export function extractPrompt({ known = '', marked, stats, comments = [] }) {
  const notes = comments.filter(c => c?.note).map((c, i) => `${i + 1}. 针对「${c.quote}」：${c.note}`).join('\n')
  const statText = renderStats(stats)
  return `用户刚改完一份 AI 写的初稿。请从他的改动里学他的写法。要学全：他改了多少种地方，就学多少种，不要只挑一两条。

程序已经逐句对比过初稿和终稿。没动过的句子不带记号。初稿里被改掉或删掉的句子，前面标了【D1】【D2】…；终稿里改出来或新加的句子，前面标了【F1】【F2】…。

按顺序做四步。

一、配对。把 D 和 F 按意思配成一处一处的改动，写进 changes：
- 一句 D 改成了一句或几句 F，或者几句 D 并成了一句 F，是一处。
- 整句删掉、终稿里没有对应的，这一处只有 d；整句新加的，只有 f。
- 每个 D、每个 F 都必须出现在某一处里，一个都不能漏。
每一处用一句话写清 what（具体改了什么），并判断 kind：
- style：写法上的改动。换了说法、语气、用词、称呼、人称、句子长短、断行、标点、表情、开头或结尾的方式；删掉了套话、客套、铺垫、过渡、总结、讲道理；加了口头语、自己的感受和经历、对读者说的话。
- content：只改了事实或意思。数字、日期、名字、立场、补充的新信息、错别字；把说错或说得不准的地方改对（换成更准确的词、把名称补全）也算。
一处里既换了事实又换了说法，算 style，只学说法那部分。整句删掉多半是 style（他不这么写）。

二、归纳。把 style 的各处归成写法，写进 rules：
- 一处改动里常常同时有好几种改法（比如既换了称呼、又拆短了句子、又去掉了引号），要分别写成几条，不要只取最显眼的那一种。
- 同一种改法出现在好几处，合成一条，from 里把这些处的 id 都列上，最能说明问题的那一处放第一个。
- 不同的改法分开写。有多少种就写多少条，没有条数上限；也不要把一种改法拆成几条来凑数。

三、看整体。<全文对比> 列的是两稿在排版和标点上差别明显的地方：一行写几句、行末加不加标点、感叹号、表情、列表、引号和加粗、话题标签。
- 每一项看它是不是他的习惯，是就写一条放进 rules，from 留空，evidence 写一句依据，用数字说话。没列出来的项不要写。
- 第二步已经写过的不要换个说法再写一遍。
- 不写篇幅（「比初稿短一半」这种话，下次从头写的时候用不上）。

四、对照 <已有写法>：
- 和某条是同一个意思：same_as 填它的编号。
- 和某条方向相反：conflicts 里列出它的编号和一句理由。只列真正相反的，不相关的不列。

${RULE_STYLE}

只输出 JSON，形如：
{"changes":[{"id":1,"d":["D1"],"f":["F1"],"kind":"style","what":"……"}],"rules":[{"rule":"……","from":[1,3],"evidence":"","same_as":"","conflicts":[{"rule_id":"……","why":"……"}]}]}

<已有写法>
${known || '（暂无）'}
</已有写法>

<初稿>
${marked.draftTagged}
</初稿>

<终稿>
${marked.finalTagged}
</终稿>

<全文对比>
${statText || '（没有明显差别）'}
</全文对比>${notes === '' ? '' : `

<用户的批注>
这是用户改稿时自己写下的意见，是他为什么这样改的第一手说明。归纳写法时优先依据它。批注说的是写法、但终稿里没有对应改动的，也据此写一条：from 留空，evidence 写「批注：」加上他的原话。
${notes}
</用户的批注>`}`
}

/** 第一轮漏了句子没交代时，只针对漏掉的再问一次。 */
export function extractMorePrompt({ marked, missing, rules }) {
  return `用户改完了一份 AI 写的初稿。上一轮已经从他的改动里归纳出一些写法，但还有几句改动没有交代。请只看这几句：${missing.join('、')}。

初稿里被改掉或删掉的句子标了【D…】，终稿里改出来或新加的句子标了【F…】。

做两件事：
一、把上面列出的这几句配成改动，写进 changes（格式和下面一样；id 从 101 开始编）。每一处写清 what，并判断 kind：style 是写法上的改动，content 是只改了事实或意思。
二、这些改动里有 <已经归纳出的写法> 没覆盖的改法，就写进 rules；已经有的不要重复写。没有新的就让 rules 为空。

${RULE_STYLE}

只输出 JSON，形如：
{"changes":[{"id":101,"d":["D1"],"f":["F1"],"kind":"style","what":"……"}],"rules":[{"rule":"……","from":[101],"evidence":""}]}

<已经归纳出的写法>
${rules.map(r => `- ${r}`).join('\n') || '（暂无）'}
</已经归纳出的写法>

<初稿>
${marked.draftTagged}
</初稿>

<终稿>
${marked.finalTagged}
</终稿>`
}

/**
 * 把模型的回答整理成可用的结构，认不出来的丢掉。返回 null 表示这份回答用不了。
 * changes: [{ id, d: ['D1'], f: ['F2'], kind, what }]；rules: [{ rule, from: [id], evidence, sameAs, conflicts }]
 */
export function readExtraction(parsed, marked) {
  if (parsed === null || typeof parsed !== 'object' || !Array.isArray(parsed.rules)) return null
  const hasD = new Set(marked.removed.map(u => u.id)), hasF = new Set(marked.added.map(u => u.id))
  const ids = (list, prefix, has) => [...new Set((Array.isArray(list) ? list : [list]).map(x => normalizeId(x, prefix)).filter(id => has.has(id)))]
  const changes = (Array.isArray(parsed.changes) ? parsed.changes : []).map((c, k) => ({
    id: Number.isFinite(Number(c?.id)) ? Number(c.id) : k + 1,
    d: ids(c?.d ?? [], 'D', hasD), f: ids(c?.f ?? [], 'F', hasF),
    kind: c?.kind === 'content' ? 'content' : 'style', what: String(c?.what ?? '').trim(),
  })).filter(c => c.d.length + c.f.length > 0)
  const rules = parsed.rules.filter(r => typeof r?.rule === 'string' && r.rule.trim() !== '').map(r => ({
    rule: r.rule.trim(),
    from: (Array.isArray(r.from) ? r.from : []).map(Number).filter(Number.isFinite),
    evidence: String(r.evidence ?? '').trim(),
    sameAs: String(r.same_as ?? '').trim().replace(/^\[|\]$/g, ''),
    conflicts: (Array.isArray(r.conflicts) ? r.conflicts : []).map(x => ({ rule_id: String(x?.rule_id ?? '').trim().replace(/^\[|\]$/g, ''), why: String(x?.why ?? '') })),
  }))
  return { changes, rules }
}

export const REVISE_SYSTEM = '你是改稿助手。只输出改好的全文，不要输出任何别的文字，不要加代码块标记。'
/** 按用户的批注改稿：只动批注指到的地方，其余一字不改。 */
export function revisePrompt(text, comments, cardText = '') {
  return `下面是一份稿子和用户对它的批注。请按批注修改，输出改好的全文。

要求：
- 只改批注指到的地方，以及为了通顺必须一起动的相邻词句。其余部分一个字都不要改，标点、换行、空行都保持原样。
- 批注没提的事不要做：不要顺手润色，不要增删内容。
- 保持这份稿子原来的语气和写法。${cardText === '' ? '' : '\n- 改的那几句也要符合下面的风格卡。'}

<稿子>
${text}
</稿子>

<批注>
${comments.map((c, i) => `${i + 1}. 针对「${c.quote}」：${c.note}`).join('\n')}
</批注>${cardText === '' ? '' : `\n\n<风格卡>\n${cardText}\n</风格卡>`}`
}

export const DENOISE_SYSTEM = EXTRACT_SYSTEM
export function denoisePrompt(texts) {
  return `下面是用户准备导入“语言风格卡”的 ${texts.length} 段文字。请逐段判断它属于哪一类：
- self：用户本人原创
- other：转发、引用或他人写的内容
- ai：疑似 AI 代写
拿不准时判为 self。输出 JSON 数组，每项形如 {"n": 序号, "label": "self|other|ai", "why": "一句理由"}。

${texts.map((t, i) => `【${i + 1}】${t}`).join('\n\n')}`
}

export const PICK_SYSTEM = EXTRACT_SYSTEM
/** 自动查找：从本机找到的文件里，挑出像用户本人写的。只给每篇的开头。 */
export function pickPrompt(items) {
  return `下面是从用户电脑里找到的 ${items.length} 篇文字的开头。用户想让 AI 学他本人的写法，请判断每一篇适不适合当样本。

适合（recommend 为 true）：用户本人用自己的话写的东西，比如帖子、随笔、日记、想法、邮件、消息、周报、自我介绍。
不适合（recommend 为 false）：转载或摘抄的文章、会议纪要模板、清单和表格、代码或技术文档、教程、提示词、别人写的东西、只有标题和链接的笔记。
AI 写的也不适合，常见的样子：AI 助手替用户记的记录、复盘、总结、交接，里面用「用户」「他」来称呼这个人；替用户代拟的正式邮件、公函、申请，措辞工整、没有口头语，或者带「对照」「不外发」「草稿」这类处理标记；四平八稳、句句完整、套话多的文章。
引用或转述了别人的内容、带链接，但主体是用户自己的评论和看法的，算适合。口语、不通顺、有错别字不是不适合的理由，那正是本人写的迹象。
每一篇单独判断，不要因为这一批里某种文字多，就把它当成用户的写法。样本宁缺毋滥：看不出是本人自己写的，就判 false。

再给每篇打一个 1–5 的分，表示它有多能代表用户的写法：是用户自己成段的表达、有个人口吻的给高分；太短、太零碎、大半是引用或罗列的给低分。

输出 JSON 数组，每项形如 {"n": 序号, "recommend": true 或 false, "score": 1 到 5, "why": "不超过 12 个字的理由"}。理由用那篇文字所用的语言写。

${items.map((t, i) => `【${i + 1}】标题：${t.title}\n${t.snippet}`).join('\n\n')}`
}

/** 从模型输出里取出第一段 JSON。 */
export function parseJson(text) {
  const start = text.search(/[[{]/)
  if (start < 0) return null
  const close = text[start] === '{' ? '}' : ']'
  const end = text.lastIndexOf(close)
  if (end <= start) return null
  try { return JSON.parse(text.slice(start, end + 1)) } catch { return null }
}
