// 自动查找：在本机找用户可能亲手写过的文字。
// 每个来源是一个小模块，回答三件事：这台机器上有没有我（places）、大概有多少篇（count）、列出最近的若干篇（list）。
// 这里只读文件，不调模型，不联网。路径都从系统接口取，不写死某个用户或某个系统。
//
// 两条硬规矩（都是在真实机器上踩过的）：
// 1. 不碰云盘里还没下载到本机的占位文件。读它会触发下载，而且可能等很久。
// 2. 数篇数时不读文件内容；读内容一律异步、只读最近的若干篇、有时间上限。Host 是单线程的，卡住它整个 DSH 都没反应。
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import { homedir } from 'node:os'
import { basename, extname, join } from 'node:path'
import { gunzipSync, inflateRawSync } from 'node:zlib'
import { spread } from '../shared/pick.js'

const TEXT_EXT = new Set(['.md', '.markdown', '.txt', '.docx'])
/** 太短学不到写法，太长多半不是随手写的东西。按字符数。 */
const MIN_CHARS = 80
const MAX_CHARS = 20000
/** 按字节的粗筛，不用读内容：80 个英文字符是 80 字节；2 万个汉字约 60KB。docx 是压缩包，放宽到 2MB。 */
const MIN_BYTES = 80
const MAX_TEXT_BYTES = 80 * 1024
const MAX_DOCX_BYTES = 2 * 1024 * 1024
const MAX_DEPTH = 5
const MAX_FILES_PER_SOURCE = 400
/** 一次遍历最多看这么多个目录项，防止在巨大的目录树里转很久。 */
const MAX_VISITED = 20000
/** 读一个来源的内容最多花这么久。 */
const READ_BUDGET_MS = 4000
const SKIP_DIRS = new Set(['node_modules', 'Library', 'AppData', 'Applications', 'dist', 'build', 'target', 'vendor', 'venv', '__pycache__', 'templates', 'Templates', '模板'])
const SKIP_NAMES = /^(readme|changelog|license|licence|contributing|agents|claude|todo|notes?-template)\b/i
/** 目录里有这些文件，说明是代码仓库，里面的文档不是个人写作。 */
const REPO_MARKERS = ['.git', 'package.json', 'pyproject.toml', 'Cargo.toml', 'go.mod', 'pom.xml']

// ---------- 读文件 ----------

/** 从 .docx 里取正文。docx 是 zip，正文在 word/document.xml。只支持最常见的 deflate 和不压缩。 */
export function docxText(buffer) {
  // 从末尾找中央目录结束记录，再逐条读中央目录。
  let eocd = -1
  for (let i = buffer.length - 22; i >= Math.max(0, buffer.length - 66000); i--) {
    if (buffer.readUInt32LE(i) === 0x06054b50) { eocd = i; break }
  }
  if (eocd < 0) return ''
  const count = buffer.readUInt16LE(eocd + 10)
  let p = buffer.readUInt32LE(eocd + 16)
  for (let n = 0; n < count && p + 46 <= buffer.length; n++) {
    if (buffer.readUInt32LE(p) !== 0x02014b50) break
    const method = buffer.readUInt16LE(p + 10)
    const size = buffer.readUInt32LE(p + 20)
    const nameLen = buffer.readUInt16LE(p + 28)
    const extraLen = buffer.readUInt16LE(p + 30)
    const commentLen = buffer.readUInt16LE(p + 32)
    const local = buffer.readUInt32LE(p + 42)
    const name = buffer.toString('utf8', p + 46, p + 46 + nameLen)
    if (name === 'word/document.xml') {
      const start = local + 30 + buffer.readUInt16LE(local + 26) + buffer.readUInt16LE(local + 28)
      const raw = buffer.subarray(start, start + size)
      const xml = (method === 0 ? raw : inflateRawSync(raw)).toString('utf8')
      return xml
        .replace(/<w:tab\b[^>]*\/>/g, '\t').replace(/<w:br\b[^>]*\/>/g, '\n').replace(/<\/w:p>/g, '\n')
        .replace(/<[^>]+>/g, '')
        .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&')
        .replace(/\n{3,}/g, '\n\n').trim()
    }
    p += 46 + nameLen + extraLen + commentLen
  }
  return ''
}

/** 去掉 Markdown 文件开头的 front matter，它不是正文。 */
const stripFrontMatter = text => text.replace(/^﻿?---\r?\n[\s\S]*?\r?\n---\r?\n/, '')

/** 把读到的字节变成正文。不合格返回空串。 */
function decode(path, buffer) {
  try {
    const text = extname(path).toLowerCase() === '.docx' ? docxText(buffer) : stripFrontMatter(buffer.toString('utf8'))
    const clean = text.replace(/\r\n/g, '\n').trim()
    // 含大量替换字符，说明不是 UTF-8 文本。
    if ((clean.match(/�/g) ?? []).length > 5) return ''
    return clean
  } catch { return '' }
}

/**
 * 文件是不是云盘（iCloud 等）里还没下载到本机的占位符：有大小，但磁盘上一个块都没占。
 * Windows 上 blocks 是 undefined，这里判断不出来，按“在本机”处理。
 */
export const isDataless = stat => stat.size > 0 && stat.blocks === 0

/** 按大小和是否在本机做粗筛，不读内容。 */
function eligible(path, stat) {
  if (!stat.isFile() || isDataless(stat) || stat.size < MIN_BYTES) return false
  return stat.size <= (extname(path).toLowerCase() === '.docx' ? MAX_DOCX_BYTES : MAX_TEXT_BYTES)
}

/** 同步读一个文件的正文。只给小范围使用（测试、单个文件），批量读用 readCandidates。 */
export function readText(path) {
  try {
    const stat = statSync(path)
    if (!eligible(path, stat)) return ''
    return decode(path, readFileSync(path))
  } catch { return '' }
}

// ---------- 遍历 ----------

const isRepo = dir => REPO_MARKERS.some(m => existsSync(join(dir, m)))

/**
 * 遍历一个目录，返回像个人写作的文件：[{ path, size, mtime }]。只看文件信息，不读内容。
 * 不进隐藏目录和代码仓库，不收没下载到本机的文件。
 */
export function walk(root, { skipRepos = true } = {}) {
  const found = []
  let visited = 0
  const visit = (dir, depth) => {
    if (found.length >= MAX_FILES_PER_SOURCE || depth > MAX_DEPTH || visited >= MAX_VISITED) return
    if (skipRepos && isRepo(dir)) return
    let entries
    try { entries = readdirSync(dir, { withFileTypes: true }) } catch { return }
    for (const entry of entries) {
      if (found.length >= MAX_FILES_PER_SOURCE || ++visited >= MAX_VISITED) return
      if (entry.name.startsWith('.') || entry.name.startsWith('~$')) continue
      const path = join(dir, entry.name)
      if (entry.isDirectory()) {
        if (!SKIP_DIRS.has(entry.name)) visit(path, depth + 1)
      } else if (entry.isFile() && TEXT_EXT.has(extname(entry.name).toLowerCase()) && !SKIP_NAMES.test(entry.name)) {
        try {
          const stat = statSync(path)
          if (eligible(path, stat)) found.push({ path, size: stat.size, mtime: stat.mtimeMs })
        } catch { /* 读不到信息的跳过 */ }
      }
    }
  }
  visit(root, 0)
  return found
}

/**
 * 新旧分散地挑一批文件读内容，凑够 limit 篇或超过时间上限就停。
 * 多挑一倍再读，因为有些读出来太短或太长会被筛掉。异步读，一篇一篇来，不卡住 Host。
 * round 用来换一批。
 */
export async function readCandidates(entries, sourceId, limit, { budgetMs = READ_BUDGET_MS, round = 0 } = {}) {
  const deadline = Date.now() + budgetMs
  const rows = []
  for (const entry of spread([...entries].sort((a, b) => b.mtime - a.mtime), limit * 2, round)) {
    if (rows.length >= limit || Date.now() > deadline) break
    let text = ''
    try { text = decode(entry.path, await readFile(entry.path)) } catch { /* 读不了的跳过 */ }
    if (text.length < MIN_CHARS || text.length > MAX_CHARS) continue
    rows.push({ source: sourceId, where: entry.where, path: entry.path, title: basename(entry.path, extname(entry.path)), text, mtime: entry.mtime })
  }
  return rows
}

// ---------- 来源 ----------

const home = () => homedir()
const existing = dirs => dirs.filter(d => { try { return statSync(d).isDirectory() } catch { return false } })

/** 系统的文档和桌面文件夹，含常见的中文名和 OneDrive 重定向位置。 */
function documentRoots(base = home()) {
  const names = ['Documents', 'Desktop', '文档', '桌面']
  const roots = [base, join(base, 'OneDrive')].flatMap(b => names.map(n => join(b, n)))
  return existing(roots)
}

/** 系统文件夹在界面上的叫法。 */
const placeName = dir => ({ Documents: '文档', Desktop: '桌面' })[basename(dir)] ?? basename(dir)

/** Obsidian 在自己的配置文件里登记了所有库的位置。 */
function obsidianVaults(base = home(), env = process.env) {
  const configs = [
    join(base, 'Library', 'Application Support', 'obsidian', 'obsidian.json'),
    env.APPDATA ? join(env.APPDATA, 'obsidian', 'obsidian.json') : '',
    join(env.XDG_CONFIG_HOME || join(base, '.config'), 'obsidian', 'obsidian.json'),
  ].filter(Boolean)
  const vaults = new Set()
  for (const file of configs) {
    try {
      const parsed = JSON.parse(readFileSync(file, 'utf8'))
      for (const v of Object.values(parsed.vaults ?? {})) if (typeof v?.path === 'string') vaults.add(v.path)
    } catch { /* 没装或读不了 */ }
  }
  return existing([...vaults])
}

// ---------- Apple 备忘录（仅 macOS） ----------

/** 在 protobuf 里取第一个指定编号的“长度前缀”字段。读不懂就返回 null。 */
function pbField(buf, want) {
  let i = 0
  const varint = () => {
    let value = 0, shift = 0, byte
    do {
      if (i >= buf.length) return -1
      byte = buf[i++]
      value += (byte & 0x7f) * 2 ** shift
      shift += 7
    } while (byte & 0x80)
    return value
  }
  while (i < buf.length) {
    const key = varint()
    if (key < 0) return null
    const num = Math.floor(key / 8), type = key % 8
    if (type === 2) {
      const len = varint()
      if (len < 0 || i + len > buf.length) return null
      if (num === want) return buf.subarray(i, i + len)
      i += len
    } else if (type === 0) { if (varint() < 0) return null } else if (type === 1) i += 8
    else if (type === 5) i += 4
    else return null
  }
  return null
}

/** 一条备忘录的正文。数据是 gzip 压缩的 protobuf，正文在 字段2 → 字段3 → 字段2。 */
export function noteText(data) {
  try {
    const buf = Buffer.from(data)
    if (buf[0] !== 0x1f || buf[1] !== 0x8b) return ''
    const text = pbField(pbField(pbField(gunzipSync(buf), 2) ?? Buffer.alloc(0), 3) ?? Buffer.alloc(0), 2)
    // U+FFFC 是图片、附件的占位符。
    return text ? text.toString('utf8').replace(/￼/g, '').replace(/\n{3,}/g, '\n\n').trim() : ''
  } catch { return '' }
}

const notesDbPath = base => join(base, 'Library', 'Group Containers', 'group.com.apple.notes', 'NoteStore.sqlite')

/** 读备忘录。跳过“最近删除”和加锁的。读不了（没权限、系统不支持）就返回空。数据库在本机，一次查询几十毫秒。 */
function listNotes(base) {
  const sqlite = process.getBuiltinModule?.('node:sqlite')
  if (!sqlite?.DatabaseSync) return []
  let db
  try {
    db = new sqlite.DatabaseSync(notesDbPath(base), { readOnly: true })
    const rows = db.prepare(`
      SELECT n.ZTITLE1 AS title, n.ZMODIFICATIONDATE1 AS modified, f.ZTITLE2 AS folder, d.ZDATA AS data
      FROM ZICCLOUDSYNCINGOBJECT n
      JOIN ZICNOTEDATA d ON d.Z_PK = n.ZNOTEDATA
      LEFT JOIN ZICCLOUDSYNCINGOBJECT f ON f.Z_PK = n.ZFOLDER
      WHERE n.ZNOTEDATA IS NOT NULL AND d.ZDATA IS NOT NULL
        AND COALESCE(n.ZMARKEDFORDELETION, 0) = 0 AND COALESCE(n.ZISPASSWORDPROTECTED, 0) = 0
        AND COALESCE(f.ZFOLDERTYPE, 0) != 1
      ORDER BY n.ZMODIFICATIONDATE1 DESC LIMIT ${MAX_FILES_PER_SOURCE}`).all()
    const out = []
    for (const r of rows) {
      const text = noteText(r.data)
      if (text.length < MIN_CHARS || text.length > MAX_CHARS) continue
      // 时间是从 2001-01-01 起算的秒数。
      const mtime = (Number(r.modified ?? 0) + 978307200) * 1000
      out.push({ source: 'notes', where: r.folder ? `备忘录 · ${r.folder}` : '备忘录', path: `备忘录 / ${r.folder || '备忘录'}`, title: String(r.title || text.split('\n')[0]).slice(0, 60), text, mtime })
    }
    return out
  } catch { return [] } finally { try { db?.close() } catch { /* 已关 */ } }
}

/**
 * 建来源表。base、env 可注入，方便测试。
 * 每个来源：{ id, name, places(): string[], count(): number, list(limit, round): Promise<候选[]> }
 * count 只看文件信息，是个大概数；list 才读内容。
 */
export function createSources({ base = home(), env = process.env } = {}) {
  const vaults = () => obsidianVaults(base, env)
  const inVault = file => vaults().some(v => file.startsWith(v + '/') || file.startsWith(v + '\\'))
  // 界面上要写清每篇具体在哪：哪个笔记库、文档还是桌面。
  const tag = (entries, where) => entries.map(e => ({ ...e, where }))
  const obsidianEntries = () => vaults().flatMap(p => tag(walk(p, { skipRepos: false }), `Obsidian · ${basename(p)}`)) // 笔记库本身常是 git 仓库，不能按“代码仓库”跳过
  const documentPlaces = () => { const vs = vaults(); return documentRoots(base).filter(d => !vs.includes(d)) }
  // Obsidian 库如果放在文档里，归 Obsidian，不重复算。
  const documentEntries = () => documentPlaces().flatMap(p => tag(walk(p), placeName(p))).filter(e => !inVault(e.path))
  return [
    {
      id: 'notes', name: '备忘录',
      places: () => (process.platform === 'darwin' && existsSync(notesDbPath(base)) ? ['备忘录'] : []),
      count: () => listNotes(base).length,
      list: async (limit, round = 0) => spread(listNotes(base), limit, round),
    },
    {
      id: 'obsidian', name: 'Obsidian',
      places: vaults,
      count: () => obsidianEntries().length,
      list: (limit, round = 0) => readCandidates(obsidianEntries(), 'obsidian', limit, { round }),
    },
    {
      id: 'documents', name: '文档和桌面',
      places: documentPlaces,
      count: () => documentEntries().length,
      list: (limit, round = 0) => readCandidates(documentEntries(), 'documents', limit, { round }),
    },
  ]
}

/** 用户自己指定的文件夹。 */
export async function listFolder(dir, limit = MAX_FILES_PER_SOURCE) {
  if (existing([dir]).length === 0) throw new Error('找不到这个文件夹')
  return readCandidates(walk(dir, { skipRepos: false }).map(e => ({ ...e, where: basename(dir) })), 'folder', limit)
}

/** 给界面看的来源清单：只列这台机器上真的有内容的。只数文件，不读内容。 */
export function detectSources(sources) {
  const out = []
  for (const s of sources) {
    let places = []
    try { places = s.places() } catch { /* 当作没有 */ }
    if (places.length === 0) continue
    let count = 0
    try { count = s.count() } catch { /* 当作 0 */ }
    if (count > 0) out.push({ id: s.id, name: s.name, places, count })
  }
  return out
}
