/** Load and validate the adapted starter pack bundled with the plugin. */

import { readFileSync, statSync } from 'node:fs'
import path from 'node:path'

const GUIDE_ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const GUIDE_KINDS = new Set(['rule', 'playbook'])

function assert(condition, message) {
  if (!condition) throw new Error(`coding-master foundation: ${message}`)
}

function isInside(root, candidate) {
  const relative = path.relative(root, candidate)
  return relative.length > 0 && !relative.startsWith('..') && !path.isAbsolute(relative)
}

function assertLocalized(value, label) {
  assert(value !== null && typeof value === 'object' && !Array.isArray(value), `${label} must be a localized object`)
  for (const locale of ['en', 'zh']) {
    assert(typeof value[locale] === 'string' && value[locale].trim().length > 0, `${label}.${locale} must be a non-empty string`)
  }
}

function assertUpstream(upstream) {
  assert(upstream !== null && typeof upstream === 'object', 'index.upstream must be an object')
  assert(typeof upstream.name === 'string' && upstream.name.length > 0, 'index.upstream.name is required')
  assert(typeof upstream.repository === 'string' && /^https:\/\//.test(upstream.repository), 'index.upstream.repository must be an https URL')
  assert(typeof upstream.commit === 'string' && /^[0-9a-f]{40}$/.test(upstream.commit), 'index.upstream.commit must be a full commit SHA')
  assert(upstream.license === 'MIT', 'index.upstream.license must be MIT')
  assert(typeof upstream.adaptedAt === 'string' && upstream.adaptedAt.length > 0, 'index.upstream.adaptedAt is required')
}

/**
 * Read the starter index and every referenced guide from inside the package.
 * Paths are validated against traversal; a missing or malformed guide fails activation.
 * @param {string} packageRoot absolute plugin package directory
 * @param {{maxGuideChars?: number}} options per-guide truncation limit
 * @returns {{
 *   version: string,
 *   title: string,
 *   upstream: Record<string, unknown>,
 *   starterRoot: string,
 *   foundationText: string,
 *   guides: Array<{
 *     id: string, kind: 'rule' | 'playbook', title: {en: string, zh: string},
 *     summary: {en: string, zh: string}, file: string, markdown: string, truncated: boolean
 *   }>
 * }} loaded foundation pack
 */
export function loadFoundation(packageRoot, options = {}) {
  const maxGuideChars = options.maxGuideChars ?? 24000
  assert(Number.isSafeInteger(maxGuideChars) && maxGuideChars >= 1000, 'maxGuideChars must be an integer of at least 1000')

  const starterRoot = path.resolve(packageRoot, 'starter')
  const indexPath = path.join(starterRoot, 'index.json')
  let index
  try {
    index = JSON.parse(readFileSync(indexPath, 'utf8'))
  } catch (error) {
    throw new Error(`coding-master foundation: cannot read starter/index.json: ${error instanceof Error ? error.message : String(error)}`)
  }

  assert(typeof index?.version === 'string' && index.version.length > 0, 'index.version is required')
  assert(typeof index.title === 'string' && index.title.length > 0, 'index.title is required')
  assertUpstream(index.upstream)
  assert(Array.isArray(index.guides) && index.guides.length > 0, 'index.guides must be a non-empty array')

  const seen = new Set()
  const guides = index.guides.map((entry, position) => {
    const where = `guides[${String(position)}]`
    assert(entry !== null && typeof entry === 'object', `${where} must be an object`)
    assert(typeof entry.id === 'string' && GUIDE_ID.test(entry.id), `${where}.id is invalid`)
    assert(!seen.has(entry.id), `duplicate guide id ${JSON.stringify(entry.id)}`)
    seen.add(entry.id)
    assert(GUIDE_KINDS.has(entry.kind), `${where}.kind must be rule or playbook`)
    assertLocalized(entry.title, `${where}.title`)
    assertLocalized(entry.summary, `${where}.summary`)
    assert(typeof entry.file === 'string' && entry.file.endsWith('.md'), `${where}.file must be a markdown path`)

    const target = path.resolve(starterRoot, entry.file)
    assert(isInside(starterRoot, target), `${where}.file escapes the starter directory`)
    let stat
    try {
      stat = statSync(target)
    } catch {
      throw new Error(`coding-master foundation: guide file ${JSON.stringify(entry.file)} is missing`)
    }
    assert(stat.isFile(), `guide file ${JSON.stringify(entry.file)} is not a regular file`)
    const raw = readFileSync(target, 'utf8').trim()
    assert(raw.length > 0, `guide file ${JSON.stringify(entry.file)} is empty`)

    let markdown = raw
    let truncated = false
    if (raw.length > maxGuideChars) {
      markdown = `${raw.slice(0, maxGuideChars).trimEnd()}\n\n_[Guide truncated at ${String(maxGuideChars)} characters.]_`
      truncated = true
    }
    return {
      id: entry.id,
      kind: entry.kind,
      title: { ...entry.title },
      summary: { ...entry.summary },
      file: entry.file.replaceAll('\\', '/'),
      markdown,
      truncated,
    }
  })

  const foundationPath = path.join(starterRoot, 'foundation.md')
  let foundationText
  try {
    foundationText = readFileSync(foundationPath, 'utf8').trim()
  } catch {
    throw new Error('coding-master foundation: starter/foundation.md is missing')
  }
  assert(foundationText.length > 0, 'starter/foundation.md is empty')
  assert(foundationText.length <= 4000, 'starter/foundation.md must stay at or below 4000 characters')

  return {
    version: index.version,
    title: index.title,
    upstream: { ...index.upstream },
    starterRoot,
    foundationText,
    guides,
  }
}

/**
 * Strip full guide bodies for the UI index and the report header.
 * @param {ReturnType<typeof loadFoundation>} foundation loaded pack
 * @returns {Array<{id: string, kind: string, title: object, summary: object, truncated: boolean}>} summaries
 */
export function summarizeGuides(foundation) {
  return foundation.guides.map(guide => ({
    id: guide.id,
    kind: guide.kind,
    title: { ...guide.title },
    summary: { ...guide.summary },
    file: guide.file,
    truncated: guide.truncated,
  }))
}

/**
 * Load one guide by its index id.
 * @param {ReturnType<typeof loadFoundation>} foundation loaded pack
 * @param {string} id guide identifier
 * @returns {ReturnType<typeof loadFoundation>['guides'][number] | null} the guide or null
 */
export function getGuide(foundation, id) {
  return foundation.guides.find(guide => guide.id === id) ?? null
}

/**
 * Public guide value returned by the RPC and agent tool.
 * @param {ReturnType<typeof loadFoundation>['guides'][number]} guide loaded guide
 * @returns {{id: string, kind: string, title: object, summary: object, markdown: string, truncated: boolean}} public guide
 */
export function publicGuide(guide) {
  return {
    id: guide.id,
    kind: guide.kind,
    title: { ...guide.title },
    summary: { ...guide.summary },
    file: guide.file,
    markdown: guide.markdown,
    truncated: guide.truncated,
  }
}

/**
 * Public upstream/foundation facts included in the overview payload.
 * @param {ReturnType<typeof loadFoundation>} foundation loaded pack
 * @param {{activeInPrompt: boolean}} state injection state
 * @returns {object} public foundation summary
 */
export function publicFoundation(foundation, state) {
  return {
    version: foundation.version,
    title: foundation.title,
    upstream: { ...foundation.upstream },
    activeInPrompt: state.activeInPrompt,
    guides: summarizeGuides(foundation),
  }
}
