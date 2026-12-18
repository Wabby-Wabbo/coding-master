import assert from 'node:assert/strict'
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

import { getGuide, loadFoundation, publicGuide, publicFoundation } from '../lib/foundation.js'
import { CATEGORIES, TOOLS, getCategory } from '../lib/registry.js'
import {
  createCodingMasterTool,
  normalizeToolArgs,
  renderGuideIndex,
  renderOverviewText,
} from '../lib/tool.js'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const foundation = loadFoundation(root)

test('foundation index loads all 16 guides with the pinned upstream provenance', () => {
  assert.equal(foundation.version, '0.1.0')
  assert.equal(foundation.guides.length, 16)
  assert.equal(foundation.guides.filter(guide => guide.kind === 'rule').length, 7)
  assert.equal(foundation.guides.filter(guide => guide.kind === 'playbook').length, 9)
  assert.equal(new Set(foundation.guides.map(guide => guide.id)).size, 16)
  assert.equal(foundation.upstream.commit, '051d8952dc7bb3f17b7d7af25d2bcc1be9049c94')
  assert.equal(foundation.upstream.license, 'MIT')
  assert.equal(foundation.foundationText.startsWith('# Coding Master foundation'), true)
  assert.ok(foundation.foundationText.length <= 1600)
  for (const guide of foundation.guides) {
    assert.ok(guide.markdown.length > 200)
    assert.equal(path.isAbsolute(guide.file), false)
    assert.equal(guide.file.includes('..'), false)
    assert.equal(guide.truncated, false)
  }
  const review = getGuide(foundation, 'playbook-code-reviewer')
  assert.match(review.markdown, /file:line/)
  const yagni = getGuide(foundation, 'rule-yagni')
  assert.match(yagni.markdown, /YAGNI|六/)
  assert.equal(getGuide(foundation, 'not-a-guide'), null)
})

test('foundation loader rejects guide paths that escape the starter directory', () => {
  const workspace = mkdtempSync(path.join(tmpdir(), 'coding-master-foundation-'))
  try {
    mkdirSync(path.join(workspace, 'starter', 'rules'), { recursive: true })
    writeFileSync(path.join(workspace, 'secret.md'), '# secret')
    writeFileSync(path.join(workspace, 'starter', 'foundation.md'), '# Prompt')
    writeFileSync(path.join(workspace, 'starter', 'index.json'), JSON.stringify({
      version: '0.1.0',
      title: 'Test',
      upstream: foundation.upstream,
      guides: [{
        id: 'rule-escape', kind: 'rule', title: { en: 'Escape', zh: '逃逸' },
        summary: { en: 'Escape', zh: '逃逸' }, file: '../secret.md',
      }],
    }))
    assert.throws(() => loadFoundation(workspace), /escapes the starter directory/)
  } finally {
    rmSync(workspace, { recursive: true, force: true })
  }
})

test('registry exposes unique tools in three known categories with safe HTTPS docs', () => {
  assert.deepEqual(CATEGORIES.map(category => category.id), ['agents', 'intelligence', 'toolchain'])
  assert.equal(TOOLS.length, 13)
  assert.equal(new Set(TOOLS.map(tool => tool.id)).size, 13)
  for (const tool of TOOLS) {
    assert.ok(getCategory(tool.category) !== undefined)
    assert.match(tool.docsUrl, /^https:\/\//)
    assert.ok(tool.description.en.length > 10)
    assert.ok(tool.description.zh.length > 5)
    assert.equal(tool.installCommand === null || typeof tool.installCommand === 'string', true)
  }
  assert.ok(TOOLS.some(tool => tool.id === 'claude-code'))
  assert.ok(TOOLS.some(tool => tool.id === 'rtk'))
  assert.ok(TOOLS.some(tool => tool.id === 'ast-grep'))
})

function overviewFixture() {
  return {
    schemaVersion: 1,
    plugin: { name: 'coding-master', version: '0.1.0' },
    foundation: publicFoundation(foundation, { activeInPrompt: true }),
    categories: [
      { id: 'agents', name: { en: 'AI coding agents', zh: 'AI 编程代理' }, count: 2 },
      { id: 'toolchain', name: { en: 'Delivery toolchain', zh: '交付工具链' }, count: 1 },
    ],
    tools: [
      {
        id: 'claude-code', name: 'Claude Code', category: 'agents', command: 'claude',
        description: { en: 'Claude tool', zh: 'Claude 工具' }, docsUrl: 'https://code.claude.com/docs/en/overview',
        installCommand: 'npm install -g @anthropic-ai/claude-code', installNote: null,
        status: 'detected', executable: '/usr/bin/claude', version: '2.1.3', error: null,
      },
      {
        id: 'aider', name: 'Aider', category: 'agents', command: 'aider',
        description: { en: 'Aider tool', zh: 'Aider 工具' }, docsUrl: 'https://aider.chat/docs/install.html',
        installCommand: null, installNote: { en: 'Use the official installer.', zh: '使用官方安装程序。' },
        status: 'missing', executable: null, version: null, error: null,
      },
      {
        id: 'git', name: 'Git', category: 'toolchain', command: 'git',
        description: { en: 'Git tool', zh: 'Git 工具' }, docsUrl: 'https://git-scm.com/downloads',
        installCommand: null, installNote: { en: 'Install Git.', zh: '安装 Git。' },
        status: 'error', executable: '/usr/bin/git', version: null, error: 'version check timed out after 1500 ms',
      },
    ],
    summary: { total: 3, detected: 1, missing: 1, errors: 1 },
    scannedAt: '2026-12-18T08:00:00.000Z',
    cache: { hit: false, ttlMs: 60000, expiresAt: '2026-12-18T08:01:00.000Z' },
  }
}

test('model overview stays concise and exposes every guide id and next action', () => {
  const data = overviewFixture()
  const text = renderOverviewText(data)
  assert.match(text, /1 of 3 registered coding tools detected/)
  assert.match(text, /1 not detected; 1 check errors/)
  assert.match(text, /Claude Code \[claude\]: detected 2.1\.3/)
  assert.match(text, /Aider \[aider\]: not detected\. Setup: Use the official installer\./)
  assert.match(text, /Git \[git\]: check failed — version check timed out/)
  assert.match(text, /Foundation 0\.1\.0 \(MIT\): system-prompt section active; 16 guides/)
  assert.match(text, /Guide ids: rule-yagni, rule-code-quality/)
  assert.match(text, /action="refresh"/)
  assert.equal(text.includes('##'), false)
  const index = renderGuideIndex(foundation, true)
  assert.match(index, /playbook-code-reviewer — Code reviewer/)
  assert.match(index, /Upstream: https:\/\/github\.com\/YuhaoLin2005\/deepseek-claude-code-starter/)
})

test('normalizeToolArgs rejects unknown fields, actions, and misplaced or empty ids', () => {
  assert.deepEqual(normalizeToolArgs({ action: 'overview' }), { action: 'overview' })
  assert.deepEqual(normalizeToolArgs({ action: 'guide' }), { action: 'guide' })
  assert.deepEqual(normalizeToolArgs({ action: 'guide', id: ' rule-yagni ' }), { action: 'guide', id: 'rule-yagni' })
  assert.throws(() => normalizeToolArgs(null), /object/)
  assert.throws(() => normalizeToolArgs({ action: 'install' }), /action must be/)
  assert.throws(() => normalizeToolArgs({ action: 'overview', id: 'rule-yagni' }), /only accepted/)
  assert.throws(() => normalizeToolArgs({ action: 'guide', id: '  ' }), /non-empty guide id/)
  assert.throws(() => normalizeToolArgs({ action: 'guide', extra: true }), /unknown field/)
})

test('coding_master tool shares the service operations for overview, refresh, guide index, and one guide', async () => {
  const data = overviewFixture()
  const requests = []
  const overview = async (request) => {
    requests.push(request)
    return data
  }
  const guide = id => {
    const found = getGuide(foundation, id)
    return found === null ? null : publicGuide(found)
  }
  const tool = createCodingMasterTool({
    foundation, activeInPrompt: true, overview, guide, timeoutMs: 1500,
  })
  const signal = new AbortController().signal
  const exec = { signal }

  assert.equal(tool.name, 'coding_master')
  assert.equal(tool.host, 'independent')
  assert.equal(tool.timeoutMs, 5500)
  assert.deepEqual(tool.parameters.required, ['action'])
  assert.equal(tool.output.schema.type, 'object')
  assert.equal('guidance' in tool, false)

  const overviewResult = await tool.execute({ action: 'overview' }, exec)
  assert.equal(overviewResult.text, renderOverviewText(data))
  assert.deepEqual(overviewResult.data, data)
  assert.deepEqual(requests[0], { refresh: false, signal })

  await tool.execute({ action: 'refresh' }, exec)
  assert.deepEqual(requests[1], { refresh: true, signal })

  const index = await tool.execute({ action: 'guide' }, exec)
  assert.equal(index.data.guides.length, 16)
  assert.match(index.text, /rule-yagni/)

  const loaded = await tool.execute({ action: 'guide', id: 'playbook-code-reviewer' }, exec)
  assert.equal(loaded.data.id, 'playbook-code-reviewer')
  assert.equal(loaded.data.kind, 'playbook')
  assert.match(loaded.text, /Coding Master foundation guide: playbook-code-reviewer/)
  assert.equal(loaded.text, `Coding Master foundation guide: playbook-code-reviewer (playbook)\n\n${getGuide(foundation, 'playbook-code-reviewer').markdown}`)

  const rendered = tool.output.render({ action: 'overview' }, overviewResult)
  assert.deepEqual(rendered, [{ type: 'text', text: overviewResult.text }])
  await assert.rejects(tool.execute({ action: 'guide', id: 'missing-guide' }, exec), /Unknown Coding Master guide id/)
  await assert.rejects(tool.execute({ action: 'nope' }, exec), /action must be/)
})
