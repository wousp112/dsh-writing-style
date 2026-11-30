// 界面语言。源码里的文案是中文；浏览器首选语言不是中文时，在渲染层换成英文。
// 用户自己的内容（范文、写法、卡名）不在词典里，原样显示。

const EXACT = {
  '语言风格卡': 'Style Card',
  '让 DSH 学你的写法': 'Teach DSH how you write',
  '从你亲手写过的文字里学': 'It learns from things you wrote yourself',
  '从你写过的文字和每次改稿中学习你的写法': 'Learns how you write from your own texts and your edits',
  '还没有学到你的写法': 'Nothing learned about your writing yet',
  '自动查找': 'Find automatically',
  '手动导入': 'Import manually',
  '也可以跳过，在会话里让它写一篇，直接改它的稿': 'Or skip this: ask it to write something, then edit its draft',
  '改稿': 'Edit',
  '成稿': 'Draft',
  '批注': 'Comment',
  '这里想怎么改': 'What should change here',
  '添加': 'Add',
  '删除批注': 'Remove comment',
  '直接修改，或选中文字添加批注': 'Edit directly, or select text to add a comment',
  '按批注修改': 'Revise from comments',
  '正在修改…': 'Revising…',
  '撤销': 'Undo',
  '这篇稿已经关闭': 'This draft is closed',
  '已复制终稿。这次改的是内容，没有新写法': 'Copied. You changed content, not style',
  '改成你会发出的版本': 'Edit it into what you would send',
  '复制终稿 & 记住改法': 'Copy & remember',
  '还原初稿': 'Reset to draft',
  '重新复制': 'Copy again',
  '无法复制，请重试或手动全选复制': 'Could not copy. Try again, or select all and copy by hand',
  '终稿': 'Final text',
  '关闭': 'Close',
  '已复制终稿，正在分析你的修改…': 'Copied. Looking at what you changed…',
  '正在分析你的修改…': 'Looking at what you changed…',
  '无法提炼这次的改法': 'Could not learn from this edit',
  '已复制终稿': 'Copied',
  '加入风格卡': 'Add to card',
  '忽略': 'Ignore',
  '重试': 'Try again',
  '全部忽略': 'Ignore all',
  '；': '; ',
  '已复制终稿。这次的改法风格卡里都有了': 'Copied. The card already has what you changed',
  '将替换下面这条写法，可随时恢复': 'Replaces this earlier rule. You can restore it any time',
  '写法': 'Rules',
  '范文': 'Your writing',
  '待确认': 'To confirm',
  '还没有写法。在会话里改它写的稿，学到的写法会显示在这里': 'No rules yet. Edit a draft it writes and what it learns will appear here',
  '还没有范文。导入你写过的文字，会显示在这里': 'No writing yet. Import things you wrote and they will appear here',
  '编辑': 'Edit',
  '删除': 'Delete',
  '恢复': 'Restore',
  '保存': 'Save',
  '取消': 'Cancel',
  '收起': 'Hide',
  '移除': 'Remove',
  '已删除': 'Deleted',
  '新建': 'New',
  '新建风格卡': 'New style card',
  '编辑风格卡': 'Edit style card',
  '更多': 'More',
  '风格卡': 'Style cards',
  '复制数据路径': 'Copy data path',
  '复制成功': 'Copied',
  '本机文件': 'Local file',
  '无法复制': 'Could not copy',
  '名称': 'Name',
  '适用场景': 'Use it for',
  '不适用场景': 'Not for',
  '例如：英文职场邮件': 'e.g. Work email',
  '例如：给同事和客户写英文邮件': 'e.g. Emails to colleagues and clients',
  '例如：中文帖子、代码': 'e.g. Posts, code',
  '删除后，其中的写法和范文将一并移除。': 'Its rules and writing will be removed with it.',
  '创建': 'Create',
  '设为默认': 'Make default',
  '确认删除': 'Delete',
  '风格卡：自动': 'Style card: auto',
  '本会话使用的风格卡': 'Style card for this session',
  '选择本会话使用的风格卡': 'Choose the style card for this session',
  '自动': 'Auto',
  '按内容自动选择': 'Picked by content',
  '导入': 'Import',
  '选择文件': 'Choose files',
  '返回': 'Back',
  '正在导入…': 'Importing…',
  '粘贴你写过的文字': 'Paste things you wrote',
  '粘贴文字，或拖入 .md / .txt 文件\n多篇之间用单独一行 --- 分隔': 'Paste here, or drop .md / .txt files\nSeparate pieces with a line containing only ---',
  '无法自动检查，请手动勾选要导入的段落': 'Could not check automatically. Tick what to import',
  '疑似转发或引用': 'Looks forwarded or quoted',
  '疑似 AI 生成': 'Looks AI-written',
  '正在查找…': 'Looking…',
  '开始': 'Start',
  '其他文件夹': 'Another folder',
  '文件夹的完整路径': 'Full path of the folder',
  '只在本机读取。挑选时会把每篇的开头发给你当前的模型': 'Files are read on this machine. To pick, the opening of each piece is sent to your current model',
  '没有在常见位置找到文字。可以指定一个文件夹，或手动导入': 'Nothing found in the usual places. Name a folder, or import manually',
  '这些地方没有找到合适的文字': 'Nothing suitable found there',
  '无法自动挑选，请手动勾选': 'Could not pick automatically. Tick the ones you want',
  '插件已更新，重启 DeepSeek Harness 后生效': 'The plugin was just updated. Restart DeepSeek Harness to finish',
  '换一批': 'Another batch',
  '没有找到你写过的文字': 'Nothing you wrote was found',
  '全选': 'All',
  '取消全选': 'None',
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
  [/^看了 (\d+) 篇，没有找到像你写的$/, (m) => `Looked at ${m[1]}, none read like you`],
  [/^展开其余 (\d+) 篇$/, (m) => `${m[1]} more`],
  [/^备忘录 · (.+)$/, (m) => `Apple Notes · ${m[1]}`],
  [/^正在挑选 (\d+) \/ (\d+)$/, (m) => `Picking ${m[1]} / ${m[2]}`],
  [/^(\d+) 篇$/, (m) => `${m[1]} found`],
  [/^导入 (\d+) [篇段]$/, (m) => `Import ${m[1]}`],
  [/^共 (\d+) 字，这里显示开头$/, (m) => `${m[1]} characters, showing the beginning`],
  [/^共 (\d+) 字$/, (m) => `${m[1]} characters`],
  [/^第 (\d+) 稿$/, (m) => `Draft ${m[1]}`],
  [/^已按 (\d+) 条批注修改$/, (m) => (m[1] === '1' ? 'Revised from 1 comment' : `Revised from ${m[1]} comments`)],
  [/^已复制终稿，学到 (\d+) 条写法$/, (m) => (m[1] === '1' ? 'Copied. Learned 1 rule' : `Copied. Learned ${m[1]} rules`)],
  [/^无法提炼这次的改法：(.+)$/, (m) => `Could not learn from this edit: ${m[1]}`],
  [/^学到 (\d+) 条写法$/, (m) => (m[1] === '1' ? 'Learned 1 rule' : `Learned ${m[1]} rules`)],
  [/^正在逐句对比 (\d+) 句改动，大约半分钟$/, (m) => `Going through ${m[1]} changed sentences, about half a minute`],
  [/^已加入 (\d+) 条写法$/, (m) => (m[1] === '1' ? 'Added 1 rule' : `Added ${m[1]} rules`)],
  [/^共 (\d+) 处改动$/, (m) => (m[1] === '1' ? '1 change' : `${m[1]} changes`)],
  [/^共 (\d+) 处改动，(\d+) 处改的是内容$/, (m) => `${m[1]} changes, ${m[2]} of them content`],
  [/^(\d+) 条风格卡里已有$/, (m) => `${m[1]} already on the card`],
  [/^(\d+) 处$/, (m) => `×${m[1]}`],
  [/^已停用 (\d+) 条$/, (m) => `${m[1]} inactive`],
  [/^有 (\d+) 段疑似不是你写的，默认不导入$/, (m) => `${m[1]} do not read like you and are left out`],
  [/^来自 (\d+) 月 (\d+) 日的一次改稿$/, (m) => `From an edit on ${m[1]}/${m[2]}`],
  [/^适用场景：(.+)$/, (m) => `For: ${m[1]}`],
  [/^已被替代：(.+)$/, (m) => `Replaced by: ${m[1]}`],
  [/^将加入「(.+)」$/, (m) => `Goes to “${tr(m[1])}”`],
  [/^删除「(.+)」？$/, (m) => `Delete “${tr(m[1])}”?`],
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

const TEXT_PROPS = ['placeholder', 'aria-label', 'title', 'label', 'closeLabel', 'description']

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
