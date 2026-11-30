// 给模型看的文本：触发指引、卡目录、工具返回、抽规则和去噪的提示词。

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
    .map(r => `[${r.id}] ${r.rule}\n  改前：${r.before}\n  改后：${r.after}`).join('\n\n')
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
  parts.push('写作要求：照规则、样本和用户终稿的写法写；互相冲突时以规则为准。\n输出格式：把成稿单独放进一个 ``` 代码块，代码块里只放成稿本身，不加标题和说明。代码块前面不要开场白。确实有要用户确认的事，才在代码块后面写，越短越好。')
  return parts.join('\n\n')
}

export const EXTRACT_SYSTEM = '你是写作风格分析器。只输出 JSON，不要输出任何别的文字。'
export function extractPrompt(rulesText, draft, final, comments = []) {
  const notes = comments.filter(c => c?.note).map((c, i) => `${i + 1}. 针对「${c.quote}」：${c.note}`).join('\n')
  return `用户刚改完一份 AI 初稿。请从“初稿 → 终稿”的差异里学习用户的写法。

分两步做：
第一步：列出属于内容改动的差异（事实、数字、日期、立场、提到的对象、删掉的开场白或结尾说明），这些一律丢弃，不能变成规则。
第二步：只从剩下的表达方式差异里，提炼最多 2 条可以迁移到其他题目的写作规则。每条必须带初稿原句和终稿原句。如果没有表达方式上的差异，candidates 留空。
规则用大白话写，像朋友提醒一句，不超过 25 个字，不用“主语、宾语、副词、前置、句式”这类语法术语，不写“让……更……”这种解释。例如：“开头直接说事，不写今天”“结尾用一句短反问”。
终稿是什么语言，规则就用什么语言写（终稿是英文就写英文规则，同样要口语、简短）。
然后对照“已有规则”，指出每条候选与哪些已有规则方向相反（冲突）。只列真正相反的，不相关的不列。

输出 JSON：
{"discarded": ["被丢弃的内容改动"], "candidates": [{"rule": "一句话规则", "before": "初稿原句", "after": "终稿原句", "conflicts": [{"rule_id": "已有规则的 id", "why": "一句理由"}]}]}

<已有规则>
${rulesText || '（暂无）'}
</已有规则>

<初稿>
${draft}
</初稿>

<终稿>
${final}
</终稿>${notes === '' ? '' : `

<用户的批注>
这是用户改稿时自己写下的意见，是他为什么这样改的第一手说明。提炼规则时优先依据它；批注说的是写法的，即使终稿里没有对应的改动，也可以据此提炼规则，这时 before 填被批注的原句，after 留空。
${notes}
</用户的批注>`}`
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
