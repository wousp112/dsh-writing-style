// 从回复里取成稿、给批注定位的测试。全部是虚构内容。
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { commentRanges, extractDrafts, isDelivery, looksLikeCode } from '../src/shared/draft.js'

test('成稿在代码块里：只取代码块里的，开场白和后面的说明都不要', () => {
  const reply = [
    '写好了。我先读了仓库，里面的数字都用的是实测记录。',
    '',
    '```',
    '你让 AI 写的东西，改到像自己说的，花的时间比写还多。',
    '',
    '这周我做了个插件专门管这个。',
    '```',
    '',
    '配图建议用仓库里的那张。',
    '',
    '有三处想请你确认一下：',
    '- 这个准度够不够',
  ].join('\n')
  assert.deepEqual(extractDrafts(reply), ['你让 AI 写的东西，改到像自己说的，花的时间比写还多。\n\n这周我做了个插件专门管这个。'])
})

test('给了两个版本：两份都取出来；写代码的代码块不算成稿', () => {
  const reply = '版本一：\n```text\n第一版正文\n```\n版本二：\n~~~\n第二版正文\n~~~\n安装命令：\n```bash\nnpm i x\n```'
  assert.deepEqual(extractDrafts(reply), ['第一版正文', '第二版正文'])
  // 只有写代码的代码块：没有可当成稿的块，整条回复当成稿
  assert.equal(extractDrafts('运行这个：\n```bash\nnpm test\n```').length, 1)
})

test('没有代码块：整条回复就是成稿，只去掉以冒号结尾的那句引子', () => {
  assert.deepEqual(extractDrafts('以下是帖子：\n今天把周报工具又砍了一半功能\n说实话 之前做得太贪了'), ['今天把周报工具又砍了一半功能\n说实话 之前做得太贪了'])
  // 第一行不是引子：原样保留
  assert.deepEqual(extractDrafts('今天把周报工具又砍了一半功能\n说实话 之前做得太贪了'), ['今天把周报工具又砍了一半功能\n说实话 之前做得太贪了'])
  // 只有一行、以冒号结尾：那就是全部内容，不能删空
  assert.deepEqual(extractDrafts('一句话：'), ['一句话：'])
  assert.deepEqual(extractDrafts('   '), [])
})

test('批注定位：找得到的标出来，重叠的并在一起，正文改掉之后找不到的不标', () => {
  const text = '今天把周报工具又砍了一半功能，说实话之前做得太贪了。'
  assert.deepEqual(commentRanges(text, [{ quote: '说实话' }, { quote: '周报工具' }]), [[3, 7], [15, 18]])
  assert.deepEqual(commentRanges(text, [{ quote: '周报工具又砍' }, { quote: '又砍了一半' }]), [[3, 12]])
  assert.deepEqual(commentRanges(text, [{ quote: '已经被改掉的一句' }, { quote: '' }]), [])
})

test('要不要自动打开：只有回复里单独放着成稿才算交稿', () => {
  const draft = '改短了：\n```\n周报工具只剩一个输入框了。删的时候手有点抖，删完发现没人来问。\n```'
  // 这一轮读了卡，回复里有成稿
  assert.equal(isDelivery(draft, { loadedNow: true }), true)
  // 读了卡，但只是在反问或解释：没有成稿，不打开
  assert.equal(isDelivery('你想发在哪个平台？朋友圈还是公众号？', { loadedNow: true }), false)
  // 读过卡之后接着改：单独给了新的一稿
  assert.equal(isDelivery(draft), true)
  // 帖子里带一行安装命令，仍然是稿
  assert.equal(isDelivery('```\n这周我做了个插件，专门管文风。\n装法就一行：\ndsh plugin add github:someone/some-plugin\n想试的可以装一下。\n```'), true)
  // 英文稿
  assert.equal(isDelivery('```\nShipped the weekly report tool again. It is down to one input box now.\n```'), true)
  // 读过卡之后问别的：命令、代码、配置、日志都不是稿
  assert.equal(isDelivery('查端口占用用这个：\n```\nlsof -i :3000\n```'), false)
  assert.equal(isDelivery('配置长这样：\n```\n{\n  "name": "demo",\n  "version": "1.0.0"\n}\n```'), false)
  assert.equal(isDelivery('日志：\n```\n2026-11-30 10:00:01 ERROR connect ECONNREFUSED\n2026-11-30 10:00:02 retrying\n```'), false)
  assert.equal(isDelivery('```bash\nnpm test\n```'), false)
  assert.equal(isDelivery('这个问题的原因是缓存没清。'), false)
  assert.equal(looksLikeCode('const a = 1\nreturn a + 1'), true)
  assert.equal(looksLikeCode('今天把周报工具又砍了一半功能\n说实话 之前做得太贪了'), false)
})
