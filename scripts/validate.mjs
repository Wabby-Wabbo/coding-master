#!/usr/bin/env node
import { existsSync, readFileSync, statSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import vm from 'node:vm'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const errors = []

function check(condition, message) {
  if (!condition) errors.push(message)
}

function readJson(relativePath) {
  const target = path.join(root, relativePath)
  try {
    return JSON.parse(readFileSync(target, 'utf8'))
  } catch (error) {
    errors.push(`${relativePath}: cannot read JSON (${error instanceof Error ? error.message : String(error)})`)
    return null
  }
}

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0
}

const pkg = readJson('package.json')
if (pkg !== null) {
  check(pkg.name === 'coding-master', 'package.json name must be coding-master')
  check(/^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/.test(pkg.version ?? ''), 'package.json needs a semantic version')
  check(pkg.type === 'module', 'package.json type must be module')
  check(pkg.license === 'MIT', 'package.json license must be MIT')
  check(isNonEmptyString(pkg.description), 'package.json description is required')
  check(typeof pkg.engines?.dsh === 'string' && pkg.engines.dsh.startsWith('^0.3.0-rc.3'), 'engines.dsh must declare compatibility with the validated DSH runtime (^0.3.0-rc.3)')
  check(pkg.dsh?.bundle?.patch === './cordis.patch.yml', 'dsh.bundle.patch must point at ./cordis.patch.yml')
  check(pkg.dsh?.client?.platform === 'web', 'dsh.client.platform must be web')
  check(pkg.dsh?.client?.immediately === true, 'dsh.client.immediately must be true for early sidebar registration')
  check(Array.isArray(pkg.dsh?.client?.inject) && pkg.dsh.client.inject.includes('@deepseek-ai/dsh-client-connection'), 'dsh.client.inject must order the connection package')
  for (const [key, relative] of Object.entries(pkg.exports ?? {})) {
    if (key.includes('*')) continue
    check(isNonEmptyString(relative) && existsSync(path.join(root, relative)), `package.json export ${key} points at a missing file: ${String(relative)}`)
  }
}

const requiredFiles = [
  'index.js', 'client.js', 'cordis.patch.yml', 'icon.svg', 'README.md', 'LICENSE',
  'THIRD_PARTY_NOTICES.md', 'CHANGELOG.md', 'locale/en.json', 'locale/zh.json',
  'starter/index.json', 'starter/foundation.md', 'starter/THIRD_PARTY_NOTICES.md',
  'docs/ARCHITECTURE.md', 'docs/ROADMAP.md', 'scripts/build.mjs',
  '.github/workflows/ci.yml', '.github/PULL_REQUEST_TEMPLATE.md', '.github/dependabot.yml',
  'CONTRIBUTING.md', 'SECURITY.md', 'package-lock.json',
]
for (const relative of requiredFiles) {
  check(existsSync(path.join(root, relative)), `required file is missing: ${relative}`)
}

const patch = readFileSync(path.join(root, 'cordis.patch.yml'), 'utf8')
check(/^\s*- insert:/m.test(patch), 'cordis.patch.yml must contain an insert list')
check(/id:\s*coding-master\b/.test(patch), 'cordis.patch.yml must insert the coding-master row id')
check(/name:\s*['"]?coding-master['"]?\s*$/m.test(patch), 'cordis.patch.yml row name must be coding-master')
check(/config:\s*\{\}/.test(patch), 'cordis.patch.yml must start from an empty config (plugin defaults apply)')

const locales = {}
for (const locale of ['en', 'zh']) {
  const data = readJson(`locale/${locale}.json`)
  locales[locale] = data
  check(isNonEmptyString(data?.meta?.title), `locale/${locale}.json meta.title is required`)
  check(isNonEmptyString(data?.meta?.description), `locale/${locale}.json meta.description is required`)
  check(data?.meta?.detail === undefined, `locale/${locale}.json must omit meta.detail when there is no feature image`)
}
if (locales.en?.meta && locales.zh?.meta) {
  check(locales.en.meta.title === locales.zh.meta.title, 'the plugin title should stay identical across locales')
  check(locales.en.meta.description !== locales.zh.meta.description, 'the zh description must be localized')
}

const icon = readFileSync(path.join(root, 'icon.svg'), 'utf8')
check(icon.length <= 256 * 1024, 'icon.svg must stay below 256 KiB')
check(/<svg\b/.test(icon) && /viewBox="0 0 36 36"/.test(icon) && /width="36"/.test(icon) && /height="36"/.test(icon), 'icon.svg must be a 36x36 viewBox artwork')
check(!/<(script|style|image|foreignObject|text)\b/i.test(icon), 'icon.svg must be self-contained vector geometry without scripts, styles, images, foreignObject, or text')
check(!/\son[a-z]+\s*=/i.test(icon), 'icon.svg must not contain event handlers')
check(!/https?:\/\//i.test(icon.replace(/xmlns="http:\/\/www\.w3\.org\/2000\/svg"/g, '')), 'icon.svg must not reference remote resources')

let registry
let foundationModule
let detectorModule
const hostModules = ['index.js', 'lib/registry.js', 'lib/detector.js', 'lib/foundation.js', 'lib/service.js', 'lib/rpc.js', 'lib/tool.js']
try {
  new vm.Script(readFileSync(path.join(root, 'client.js'), 'utf8'), { filename: 'client.js' })
} catch (error) {
  errors.push(`syntax check failed for client.js: ${error instanceof Error ? error.message : String(error)}`)
}
for (const relative of hostModules) {
  try {
    await import(pathToFileURL(path.join(root, relative)).href)
  } catch (error) {
    errors.push(`cannot import ${relative}: ${error instanceof Error ? error.message : String(error)}`)
  }
}
try {
  registry = await import(pathToFileURL(path.join(root, 'lib/registry.js')).href)
  foundationModule = await import(pathToFileURL(path.join(root, 'lib/foundation.js')).href)
  detectorModule = await import(pathToFileURL(path.join(root, 'lib/detector.js')).href)
} catch (error) {
  errors.push(`cannot import source modules: ${error instanceof Error ? error.stack ?? error.message : String(error)}`)
}

if (registry !== undefined) {
  const { CATEGORIES, TOOLS, CATEGORY_IDS, PLUGIN_ID, RPC_CHANNEL } = registry
  check(PLUGIN_ID === 'coding-master', 'lib/registry.js PLUGIN_ID must be coding-master')
  check(RPC_CHANNEL === '/coding-master', 'RPC_CHANNEL must be /coding-master')
  check(Array.isArray(CATEGORIES) && CATEGORIES.length === 3, 'registry should expose three categories in this release')
  const categoryIds = new Set()
  for (const category of CATEGORIES ?? []) {
    check(isNonEmptyString(category.id) && !categoryIds.has(category.id), `duplicate or invalid category id: ${String(category.id)}`)
    categoryIds.add(category.id)
    for (const locale of ['en', 'zh']) {
      check(isNonEmptyString(category.name?.[locale]), `category ${String(category.id)} needs a ${locale} label`)
    }
  }
  check(new Set(CATEGORY_IDS).size === CATEGORY_IDS.length, 'CATEGORY_IDS contains duplicates')
  check(TOOLS.length === 13, `expected 13 registered tools in this release, found ${TOOLS.length}`)
  const ids = new Set()
  for (const tool of TOOLS ?? []) {
    check(/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(tool.id ?? '') && !ids.has(tool.id), `invalid or duplicate tool id: ${String(tool.id)}`)
    ids.add(tool.id)
    check(isNonEmptyString(tool.name), `tool ${tool.id} needs a name`)
    check(categoryIds.has(tool.category), `tool ${tool.id} references unknown category ${String(tool.category)}`)
    for (const locale of ['en', 'zh']) {
      check(isNonEmptyString(tool.description?.[locale]), `tool ${tool.id} needs a ${locale} description`)
    }
    check(detectorModule?.hasSafeInvocation(tool), `tool ${tool.id} has an unsafe or malformed invocation`)
    check(typeof tool.docsUrl === 'string' && /^https:\/\//.test(tool.docsUrl), `tool ${tool.id} needs an https docsUrl`)
    check(tool.installCommand === null || isNonEmptyString(tool.installCommand), `tool ${tool.id} installCommand must be a string or null`)
    if (tool.installCommand === null) {
      for (const locale of ['en', 'zh']) {
        check(isNonEmptyString(tool.installNote?.[locale]), `tool ${tool.id} needs a ${locale} installNote when installCommand is null`)
      }
    }
  }
  for (const categoryId of categoryIds) {
    check([...ids].some(() => TOOLS.some(tool => tool.category === categoryId)), `category ${categoryId} is unused`)
  }
}

if (foundationModule !== undefined) {
  try {
    const foundation = foundationModule.loadFoundation(root)
    check(foundation.version === '0.1.0', 'foundation pack version should be 0.1.0')
    check(foundation.upstream.commit === '051d8952dc7bb3f17b7d7af25d2bcc1be9049c94', 'foundation must pin the inspected upstream commit')
    check(foundation.upstream.license === 'MIT', 'foundation upstream license must be MIT')
    check(foundation.guides.length === 16, `expected 16 foundation guides, found ${foundation.guides.length}`)
    check(foundation.guides.filter(guide => guide.kind === 'rule').length === 7, 'foundation must expose seven rules')
    check(foundation.guides.filter(guide => guide.kind === 'playbook').length === 9, 'foundation must expose nine playbooks')
    check(foundation.foundationText.length <= 4000, 'foundation prompt is too large')
    const ids = new Set(foundation.guides.map(guide => guide.id))
    for (const expected of ['rule-yagni', 'rule-security', 'rule-testing', 'playbook-planner', 'playbook-code-reviewer', 'playbook-security-reviewer', 'playbook-tdd-guide']) {
      check(ids.has(expected), `expected foundation guide is missing: ${expected}`)
    }
    const notice = readFileSync(path.join(root, 'starter/THIRD_PARTY_NOTICES.md'), 'utf8')
    check(notice.includes('Copyright (c) 2026 YuhaoLin2005') && notice.includes('MIT License'), 'third-party notice must retain the upstream MIT copyright')
    check(notice.includes(foundation.upstream.commit), 'third-party notice must name the pinned upstream commit')
  } catch (error) {
    errors.push(`foundation validation failed: ${error instanceof Error ? error.message : String(error)}`)
  }
}

for (const relative of ['icon.svg', 'index.js', 'client.js', 'package.json']) {
  const full = path.join(root, relative)
  if (existsSync(full)) check(statSync(full).size > 0, `${relative} must not be empty`)
}

if (errors.length > 0) {
  console.error(`coding-master validation failed (${errors.length} issue${errors.length === 1 ? '' : 's'}):`)
  for (const error of errors) console.error(`- ${error}`)
  process.exit(1)
}

console.log(`coding-master validation passed (${registry.TOOLS.length} tools, ${foundationModule.loadFoundation(root).guides.length} guides).`)
