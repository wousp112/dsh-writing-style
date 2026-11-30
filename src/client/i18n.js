// 界面语言。源码里的文案是中文；浏览器首选语言不是中文时，在渲染层换成英文。
// 用户自己的内容（真稿、写法、卡名）不在词典里，原样显示。

const EXACT = {
  '语言风格卡': 'Style Card',
  '让 DSH 学你的写法': 'Teach DSH how you write',
  '从你亲手写过的文字里学': 'It learns from things you wrote yourself',
  '从你亲手写过的文字和每次改稿里学你的写法': 'Learns how you write from your own texts and your edits',
  '还没有学到你的写法': 'Nothing learned about your writing yet',
  '自动查找': 'Find automatically',
  '手动导入': 'Import manually',
  '也可以跳过。让它替你写点东西，再点回复下方的「改稿并记住」': 'Or skip this. Ask it to write something, then click “Edit & remember” under the reply',
  '改稿并记住': 'Edit & remember',
  '改成你会发出去的样子': 'Edit it into what you would send',
  '复制终稿 & 记住改法': 'Copy & remember',
  '还原初稿': 'Reset to draft',
  '再复制一次': 'Copy again',
  '没能复制，请再试一次或手动全选复制': 'Could not copy. Try again, or select all and copy by hand',
  '终稿': 'Final text',
  '关闭': 'Close',
  '已复制终稿，正在看你改了什么…': 'Copied. Looking at what you changed…',
  '正在看你改了什么…': 'Looking at what you changed…',
  '没能提炼这次的改法': 'Could not learn from this edit',
  '已复制终稿': 'Copied',
  '已复制。这次改的是内容，没有新写法': 'Copied. You changed content, not style',
  '加入风格卡': 'Add to card',
  '忽略': 'Ignore',
  '全部加入': 'Add all',
  '会替换你之前的这条，可随时恢复': 'Replaces this earlier rule. You can restore it any time',
  '写法': 'Rules',
  '真稿': 'Your writing',
  '等你确认': 'Waiting for you',
  '让它替你写点东西，再点回复下方的「改稿并记住」，这里就会有第一条': 'Ask it to write something, then click “Edit & remember” under the reply. Your first rule will appear here',
  '有几篇你亲手写过的文字，它会学得更快': 'It learns faster with a few things you wrote yourself',
  '编辑': 'Edit',
  '删除': 'Delete',
  '恢复': 'Restore',
  '保存': 'Save',
  '取消': 'Cancel',
  '收起': 'Hide',
  '查看': 'Show',
  '移除': 'Remove',
  '你删除了这条': 'You deleted this',
  '新建一张卡': 'New card',
  '改名': 'Rename',
  '编辑这张卡': 'Edit this card',
  '数据在本机，复制路径': 'Stored on this machine. Copy path',
  '已复制路径': 'Path copied',
  '名称': 'Name',
  '什么时候用': 'Use it for',
  '什么时候不用': 'Not for',
  '英文职场邮件': 'Work email',
  '给同事和客户写英文邮件': 'Emails to colleagues and clients',
  '中文帖子、代码': 'Posts, code',
  '新卡的名称，比如 英文职场邮件': 'Name of the new card, for example Work email',
  '创建': 'Create',
  '设为默认': 'Make default',
  '删除这张卡': 'Delete this card',
  '确认删除': 'Delete',
  '不删': 'Keep',
  '风格卡：自动': 'Style card: auto',
  '这个会话用哪张风格卡': 'Style card for this session',
  '这个会话写稿时用哪张语言风格卡': 'Which style card this session writes with',
  '自动': 'Auto',
  '按内容挑': 'Picked by content',
  '导入': 'Import',
  '选择文件': 'Choose files',
  '返回': 'Back',
  '正在导入…': 'Importing…',
  '粘贴你写过的文字': 'Paste things you wrote',
  '粘贴到这里，或把 .md / .txt 文件拖进来\n多篇之间用单独一行 --- 隔开': 'Paste here, or drop .md / .txt files\nSeparate pieces with a line containing only ---',
  '没能自动检查，请勾选要导入的段落': 'Could not check automatically. Tick what to import',
  '像是转发或引用': 'Looks forwarded or quoted',
  '像是 AI 写的': 'Looks AI-written',
  '正在查找…': 'Looking…',
  '开始': 'Start',
  '其他文件夹': 'Another folder',
  '文件夹的完整路径': 'Full path of the folder',
  '只在本机读取。挑选时会把每篇的开头发给你当前的模型': 'Files are read on this machine. To pick, the opening of each piece is sent to your current model',
  '没有在常见位置找到文字。可以指定一个文件夹，或手动导入': 'Nothing found in the usual places. Name a folder, or import manually',
  '这些地方没有找到合适的文字': 'Nothing suitable found there',
  '没能自动挑选，请自己勾选': 'Could not pick automatically. Tick the ones you want',
  '插件刚更新，重启 DeepSeek Harness 后生效': 'The plugin was just updated. Restart DeepSeek Harness to finish',
  '换一批': 'Another batch',
  '没有找到你写过的文字': 'Nothing you wrote was found',
  '全选': 'All',
  '全不选': 'None',
  // Host 给的固定名字
  '备忘录': 'Apple Notes',
  '文档': 'Documents',
  '桌面': 'Desktop',
  '文档和桌面': 'Documents & Desktop',
  '文件夹': 'Folder',
  '我的语言风格': 'My writing style',
}

/** 带数字或名字的文案。 */
const PATTERNS = [
  [/^(\d+) 篇里有 (\d+) 篇像你写的，已选中$/, (m) => `${m[2]} of ${m[1]} read like you and are selected`],
  [/^看了 (\d+) 篇，挑出 (\d+) 篇$/, (m) => `Looked at ${m[1]}, picked ${m[2]}`],
  [/^看了 (\d+) 篇，没有挑出像你写的$/, (m) => `Looked at ${m[1]}, none read like you`],
  [/^其余 (\d+) 篇$/, (m) => `${m[1]} more`],
  [/^备忘录 · (.+)$/, (m) => `Apple Notes · ${m[1]}`],
  [/^正在挑选 (\d+) \/ (\d+)$/, (m) => `Picking ${m[1]} / ${m[2]}`],
  [/^(\d+) 篇$/, (m) => `${m[1]} found`],
  [/^导入 (\d+) [篇段]$/, (m) => `Import ${m[1]}`],
  [/^共 (\d+) 字，这里显示开头$/, (m) => `${m[1]} characters, showing the beginning`],
  [/^共 (\d+) 字$/, (m) => `${m[1]} characters`],
  [/^学到 (\d+) 条写法$/, (m) => (m[1] === '1' ? 'Learned 1 rule' : `Learned ${m[1]} rules`)],
  [/^已停用 (\d+) 条$/, (m) => `${m[1]} inactive`],
  [/^有 (\d+) 段不像你本人写的，默认不导入$/, (m) => `${m[1]} do not read like you and are left out`],
  [/^来自 (\d+) 月 (\d+) 日的一次改稿$/, (m) => `From an edit on ${m[1]}/${m[2]}`],
  [/^用于(.+)$/, (m) => `For: ${m[1]}`],
  [/^被这条替代：(.+)$/, (m) => `Replaced by: ${m[1]}`],
  [/^记到「(.+)」$/, (m) => `Saved to “${tr(m[1])}”`],
  [/^请求失败（(\d+)）$/, (m) => `Request failed (${m[1]})`],
]

export function isChinese() {
  try {
    const langs = navigator.languages?.length ? navigator.languages : [navigator.language]
    return /^zh(?:-|$)/i.test(langs[0] ?? '')
  } catch { return true }
}

/** 翻译一段界面文案。词典里没有的原样返回。 */
export function tr(text) {
  if (typeof text !== 'string' || text === '' || isChinese()) return text
  if (Object.hasOwn(EXACT, text)) return EXACT[text]
  for (const [re, fn] of PATTERNS) {
    const m = re.exec(text)
    if (m) return fn(m)
  }
  return text
}

const TEXT_PROPS = ['placeholder', 'aria-label', 'title', 'label', 'closeLabel']

/** 包一层 createElement：字符串子节点和几个文字属性过一遍翻译。 */
export function localize(createElement) {
  const child = c => (typeof c === 'string' ? tr(c) : Array.isArray(c) ? c.map(child) : c)
  return (type, props, ...children) => {
    let next = props
    if (props && !isChinese()) {
      for (const key of TEXT_PROPS) {
        if (typeof props[key] === 'string') { if (next === props) next = { ...props }; next[key] = tr(props[key]) }
      }
    }
    return createElement(type, next, ...children.map(child))
  }
}
