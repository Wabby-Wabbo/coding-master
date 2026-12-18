import assert from 'node:assert/strict'
import path from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

import { loadFoundation } from '../lib/foundation.js'
import { createRpcHandler } from '../lib/rpc.js'
import { createService } from '../lib/service.js'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const foundation = loadFoundation(root)

const categories = [{ id: 'one', name: { en: 'One', zh: '一' } }]
const tools = [
  {
    id: 'alpha', name: 'Alpha', category: 'one', description: { en: 'Alpha tool', zh: '阿尔法工具' },
    command: 'alpha', docsUrl: 'https://example.com/alpha', installCommand: null, installNote: { en: 'Install alpha', zh: '安装阿尔法' },
  },
  {
    id: 'beta', name: 'Beta', category: 'one', description: { en: 'Beta tool', zh: '贝塔工具' },
    command: 'beta', docsUrl: 'https://example.com/beta', installCommand: 'npm install -g beta', installNote: null,
  },
]

function scanResults(definitions) {
  return definitions.map(definition => definition.id === 'alpha'
    ? { id: 'alpha', command: 'alpha', status: 'detected', executable: '/usr/bin/alpha', version: '1.2.3', error: null }
    : { id: 'beta', command: 'beta', status: 'missing', executable: null, version: null, error: null })
}

function makeService(overrides = {}) {
  const calls = []
  const service = createService({
    tools, categories, foundation,
    scan: async (definitions, options) => {
      calls.push({ definitions, options })
      return scanResults(definitions)
    },
    subprocess: { fake: true },
    cwd: '/home/tester',
    timeoutMs: 1234,
    ttlMs: 60000,
    pluginVersion: '0.1.0',
    activeInPrompt: true,
    ...overrides,
  })
  return { service, calls }
}

test('service builds a localized overview and honors cache hits, expiry, and forced refresh', async () => {
  let now = 1_000_000
  const { service, calls } = makeService({ now: () => now })

  const first = await service.overview()
  assert.equal(first.summary.total, 2)
  assert.equal(first.summary.detected, 1)
  assert.equal(first.summary.missing, 1)
  assert.equal(first.summary.errors, 0)
  assert.equal(first.cache.hit, false)
  assert.equal(first.cache.ttlMs, 60000)
  assert.equal(first.scannedAt, new Date(1_000_000).toISOString())
  assert.equal(first.tools[0].description.zh, '阿尔法工具')
  assert.equal(first.tools[1].installCommand, 'npm install -g beta')
  assert.equal(first.foundation.activeInPrompt, true)
  assert.equal(first.foundation.guides.length, 16)
  assert.equal(first.categories[0].count, 2)
  assert.equal(first.plugin.name, 'coding-master')
  assert.equal(calls.length, 1)
  assert.equal(calls[0].options.subprocess.fake, true)
  assert.equal(calls[0].options.cwd, '/home/tester')
  assert.equal(calls[0].options.timeoutMs, 1234)

  const cached = await service.overview()
  assert.equal(cached.cache.hit, true)
  assert.equal(calls.length, 1)
  assert.equal(cached.tools[0].status, 'detected')

  now += 60001
  const expired = await service.overview()
  assert.equal(expired.cache.hit, false)
  assert.equal(calls.length, 2)
  assert.equal(expired.scannedAt, new Date(now).toISOString())

  const forced = await service.overview({ refresh: true })
  assert.equal(forced.cache.hit, false)
  assert.equal(calls.length, 3)
})

test('service shares one in-flight scan across concurrent callers and keeps scanning after a caller aborts', async () => {
  let release
  let scanCalls = 0
  const gate = new Promise(resolve => { release = resolve })
  const { service } = makeService({
    ttlMs: 0,
    scan: async (definitions) => {
      scanCalls += 1
      await gate
      return scanResults(definitions)
    },
  })

  const controller = new AbortController()
  const cancelled = service.overview({ signal: controller.signal })
  const joined = service.overview({ refresh: true })
  assert.equal(scanCalls, 1)
  controller.abort(new Error('caller went away'))
  await assert.rejects(cancelled, /caller went away/)
  release()
  const value = await joined
  assert.equal(value.summary.detected, 1)
  assert.equal(value.cache.hit, false)
  assert.equal(scanCalls, 1)

  const later = await service.overview()
  assert.equal(scanCalls, 2)
  assert.equal(later.cache.hit, false)
})

test('service rejects a malformed scan instead of publishing a partial snapshot', async () => {
  const { service } = makeService({ scan: async () => [] })
  await assert.rejects(service.overview(), /omitted tool/)
})

test('RPC exposes only the bounded overview and guide vocabulary', async () => {
  const { service } = makeService({ now: () => 2_000_000 })
  const handle = createRpcHandler({ overview: service.overview, guide: service.guide })

  const overview = await handle('overview', { refresh: false })
  assert.equal(overview.ok, true)
  assert.equal(overview.value.summary.total, 2)
  assert.equal(overview.value.cache.hit, false)

  const guide = await handle('guide', { id: 'rule-yagni' })
  assert.equal(guide.ok, true)
  assert.equal(guide.value.id, 'rule-yagni')
  assert.match(guide.value.markdown, /YAGNI/)
  assert.equal(guide.value.file, 'rules/yagni.md')

  const badKey = await handle('overview', { refresh: false, unexpected: true })
  assert.equal(badKey.ok, false)
  assert.equal(badKey.error.code, 'coding-master/invalid_request')

  const badRefresh = await handle('overview', { refresh: 'yes' })
  assert.equal(badRefresh.error.code, 'coding-master/invalid_request')

  const missingId = await handle('guide', {})
  assert.equal(missingId.error.code, 'coding-master/invalid_request')

  const unknownGuide = await handle('guide', { id: 'does-not-exist' })
  assert.equal(unknownGuide.error.code, 'coding-master/guide_not_found')
  assert.deepEqual(unknownGuide.error.details, { id: 'does-not-exist' })

  const unknownEndpoint = await handle('install', { id: 'anything' })
  assert.equal(unknownEndpoint.error.code, 'coding-master/not_found')
})

test('RPC folds operation failures and cancellation into stable failures', async () => {
  const failing = createRpcHandler({
    overview: async () => { throw new Error('scan exploded') },
    guide: () => null,
  })
  const failed = await failing('overview', {})
  assert.equal(failed.ok, false)
  assert.equal(failed.error.code, 'coding-master/internal')
  assert.match(failed.error.message, /scan exploded/)

  const controller = new AbortController()
  controller.abort(new Error('cancelled'))
  const cancelled = await failing('overview', {}, controller.signal)
  assert.equal(cancelled.ok, false)
  assert.equal(cancelled.error.code, 'coding-master/cancelled')
})
