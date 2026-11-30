// 自动查找的来源探测测试。全部在系统临时目录里造虚构文件。
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { deflateRawSync, gzipSync } from 'node:zlib'
import { createSources, detectSources, docxText, isDataless, listFolder, noteText, readCandidates, readText, walk } from '../src/host/sources.js'

const LONG = '周末把旧电脑重装了一遍。本来只想清个缓存，结果越清越多，干脆全格了。'.repeat(4)
const put = (path, text) => { mkdirSync(join(path, '..'), { recursive: true }); writeFileSync(path, text) }

/** 造一个只含 word/document.xml 的最小 docx（zip）。 */
function makeDocx(xml, { store = false } = {}) {
  const name = Buffer.from('word/document.xml')
  const raw = Buffer.from(xml)
  const data = store ? raw : deflateRawSync(raw)
  const local = Buffer.alloc(30)
  local.writeUInt32LE(0x04034b50, 0); local.writeUInt16LE(store ? 0 : 8, 8)
  local.writeUInt32LE(data.length, 18); local.writeUInt32LE(raw.length, 22); local.writeUInt16LE(name.length, 26)
  const central = Buffer.alloc(46)
  central.writeUInt32LE(0x02014b50, 0); central.writeUInt16LE(store ? 0 : 8, 10)
  central.writeUInt32LE(data.length, 20); central.writeUInt32LE(raw.length, 24); central.writeUInt16LE(name.length, 28); central.writeUInt32LE(0, 42)
  const end = Buffer.alloc(22)
  const cdStart = local.length + name.length + data.length
  end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(1, 8); end.writeUInt16LE(1, 10)
  end.writeUInt32LE(central.length + name.length, 12); end.writeUInt32LE(cdStart, 16)
  return Buffer.concat([local, name, data, central, name, end])
}

test('docx：取出正文，段落换行，实体还原；压缩和不压缩都行；坏文件返回空', () => {
  const xml = '<w:document><w:body><w:p><w:r><w:t>第一段 A &amp; B</w:t></w:r></w:p><w:p><w:r><w:t>第二段</w:t></w:r></w:p></w:body></w:document>'
  assert.equal(docxText(makeDocx(xml)), '第一段 A & B\n第二段')
  assert.equal(docxText(makeDocx(xml, { store: true })), '第一段 A & B\n第二段')
  assert.equal(docxText(Buffer.from('这不是 zip')), '')
})

test('读文件：去掉 front matter；不存在或太大的文件返回空', () => {
  const dir = mkdtempSync(join(tmpdir(), 'sc-src-'))
  put(join(dir, 'a.md'), '---\ntitle: x\ntags: [a]\n---\n' + LONG)
  assert.equal(readText(join(dir, 'a.md')), LONG)
  assert.equal(readText(join(dir, '没有.md')), '')
})

test('遍历：跳过隐藏目录、代码仓库、README 和不认识的扩展名', () => {
  const dir = mkdtempSync(join(tmpdir(), 'sc-src-'))
  put(join(dir, '随笔', '重装电脑.md'), LONG)
  put(join(dir, '随笔', '照片.png'), 'x')
  put(join(dir, '.obsidian', 'workspace.md'), LONG)
  put(join(dir, 'my-app', 'package.json'), '{}')
  put(join(dir, 'my-app', 'docs', 'design.md'), LONG)
  put(join(dir, '随笔', 'README.md'), LONG)
  put(join(dir, 'node_modules', 'x', 'a.md'), LONG)
  assert.deepEqual(walk(dir).map(e => e.path.slice(dir.length + 1)), [join('随笔', '重装电脑.md')])
})

test('来源：只列有内容的；Obsidian 库从它的配置文件里找，且不被文档来源重复计算', async () => {
  const base = mkdtempSync(join(tmpdir(), 'sc-home-'))
  const vault = join(base, 'Documents', '我的笔记')
  put(join(vault, '日记.md'), LONG)
  put(join(vault, '太短.md'), '嗯')
  put(join(vault, '.git', 'HEAD'), 'ref') // 笔记库常是 git 仓库，不能因此跳过
  put(join(base, 'Documents', '周报.txt'), LONG + '这是另一篇')
  put(join(base, 'Library', 'Application Support', 'obsidian', 'obsidian.json'), JSON.stringify({ vaults: { a: { path: vault }, b: { path: join(base, '不存在') } } }))
  mkdirSync(join(base, 'Desktop'), { recursive: true })

  const found = detectSources(createSources({ base, env: {} }))
  assert.deepEqual(found.map(s => [s.id, s.count]), [['obsidian', 1], ['documents', 1]])
  const docs = await createSources({ base, env: {} }).find(s => s.id === 'documents').list(10)
  assert.deepEqual(docs.map(c => c.title), ['周报'])
})

test('什么都没有的机器：来源清单为空，不抛错', () => {
  const base = mkdtempSync(join(tmpdir(), 'sc-empty-'))
  assert.deepEqual(detectSources(createSources({ base, env: {} })), [])
})

test('自选文件夹：不存在时给出明确错误', async () => {
  await assert.rejects(() => listFolder(join(tmpdir(), 'sc-不存在-' + Date.now())), /找不到这个文件夹/)
  const dir = mkdtempSync(join(tmpdir(), 'sc-folder-'))
  put(join(dir, '想法.txt'), LONG)
  assert.deepEqual((await listFolder(dir)).map(c => c.title), ['想法'])
})

test('备忘录：从 gzip 压缩的 protobuf 里取正文，去掉附件占位符；坏数据返回空', () => {
  const lp = (num, body) => { // 长度前缀字段
    const len = []
    let n = body.length
    do { len.push((n & 0x7f) | (n > 0x7f ? 0x80 : 0)); n >>>= 7 } while (n > 0)
    return Buffer.concat([Buffer.from([(num << 3) | 2, ...len]), body])
  }
  const varintField = (num, v) => Buffer.from([(num << 3) | 0, v])
  const body = '今天把周报工具又砍了一半\uFFFC\n说实话 之前做得太贪了'.repeat(8)
  const note = lp(3, Buffer.concat([lp(2, Buffer.from(body)), lp(5, Buffer.from('样式数据'))]))
  const doc = Buffer.concat([varintField(1, 0), lp(2, Buffer.concat([varintField(1, 0), varintField(2, 0), note]))])
  assert.equal(noteText(gzipSync(doc)), body.replace(/\uFFFC/g, ''))
  assert.equal(noteText(Buffer.from('不是 gzip')), '')
  assert.equal(noteText(gzipSync(Buffer.from([0xff, 0xff, 0xff]))), '')
})

test('没下载到本机的云盘占位文件不算候选', () => {
  assert.equal(isDataless({ size: 4096, blocks: 0 }), true)
  assert.equal(isDataless({ size: 4096, blocks: 8 }), false)
  assert.equal(isDataless({ size: 0, blocks: 0 }), false)
  assert.equal(isDataless({ size: 4096, blocks: undefined }), false, 'Windows 上没有 blocks，按在本机处理')
})

test('读内容：只读最近的若干篇，读够就停；时间用完也停', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'sc-read-'))
  const { utimesSync } = await import('node:fs')
  for (let i = 1; i <= 6; i++) { const p = join(dir, `第${i}篇.md`); put(p, LONG + i); utimesSync(p, new Date(2026, 0, i), new Date(2026, 0, i)) }
  const entries = walk(dir)
  assert.equal(entries.length, 6)
  assert.deepEqual((await readCandidates(entries, 'folder', 2)).map(c => c.title), ['第6篇', '第5篇'])
  assert.deepEqual(await readCandidates(entries, 'folder', 10, { budgetMs: -1 }), [], '时间上限已过就一篇都不读')
})

test('数篇数不读文件内容', () => {
  const base = mkdtempSync(join(tmpdir(), 'sc-count-'))
  put(join(base, 'Documents', '一篇.md'), LONG)
  const docs = createSources({ base, env: {} }).find(s => s.id === 'documents')
  assert.equal(docs.count(), 1)
  assert.equal(typeof docs.count(), 'number')
})

test('每篇候选带上具体在哪：文档还是桌面、哪个笔记库', async () => {
  const base = mkdtempSync(join(tmpdir(), 'sc-where-'))
  const vault = join(base, 'Notes', '读书笔记')
  put(join(vault, '一篇.md'), LONG)
  put(join(base, 'Library', 'Application Support', 'obsidian', 'obsidian.json'), JSON.stringify({ vaults: { a: { path: vault } } }))
  put(join(base, 'Documents', '周报.txt'), LONG + '文档里的')
  put(join(base, 'Desktop', '随手记.md'), LONG + '桌面上的')
  const sources = createSources({ base, env: {} })
  const where = async id => (await sources.find(s => s.id === id).list(10)).map(c => [c.title, c.where])
  assert.deepEqual(await where('obsidian'), [['一篇', 'Obsidian · 读书笔记']])
  assert.deepEqual((await where('documents')).sort(), [['周报', '文档'], ['随手记', '桌面']])
  const dir = mkdtempSync(join(tmpdir(), 'sc-我的稿子-'))
  put(join(dir, '想法.txt'), LONG)
  assert.equal((await listFolder(dir))[0].where, dir.split('/').pop())
})
