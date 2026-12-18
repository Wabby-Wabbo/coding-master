/** Stateful overview cache shared by the RPC panel and the coding_master tool. */

import { getGuide, publicFoundation, publicGuide } from './foundation.js'
import { PLUGIN_ID } from './registry.js'

function summarize(results) {
  const counts = { total: results.length, detected: 0, missing: 0, errors: 0 }
  for (const result of results) {
    if (result.status === 'detected') counts.detected += 1
    else if (result.status === 'missing') counts.missing += 1
    else if (result.status === 'error') counts.errors += 1
  }
  return counts
}

function awaitWithSignal(promise, signal) {
  if (signal === undefined) return promise
  signal.throwIfAborted()
  return new Promise((resolve, reject) => {
    const onAbort = () => {
      cleanup()
      reject(signal.reason ?? new DOMException('The operation was aborted', 'AbortError'))
    }
    const cleanup = () => signal.removeEventListener('abort', onAbort)
    signal.addEventListener('abort', onAbort, { once: true })
    promise.then(
      (value) => {
        cleanup()
        resolve(value)
      },
      (error) => {
        cleanup()
        reject(error)
      },
    )
  })
}

/**
 * Create the cache and payload builders for one plugin activation.
 *
 * Scans are shared between concurrent callers and aborted only by plugin
 * disposal. A caller's own AbortSignal stops that caller waiting; it does not
 * discard a scan that another caller may join.
 * @param {{
 *   tools: readonly object[], categories: readonly object[], foundation: object,
 *   scan: Function, subprocess: object, cwd: string, timeoutMs: number,
 *   ttlMs: number, platform?: string, comspec?: string, pluginVersion: string,
 *   lifetimeSignal?: AbortSignal, activeInPrompt?: boolean, now?: () => number,
 * }} options service dependencies
 * @returns {{overview: Function, guide: Function, foundation: object}} service handle
 */
export function createService(options) {
  const {
    tools,
    categories,
    foundation,
    scan,
    subprocess,
    cwd,
    timeoutMs,
    ttlMs,
    platform = process.platform,
    comspec = process.env.ComSpec ?? 'cmd.exe',
    pluginVersion,
    lifetimeSignal,
    activeInPrompt = true,
    now = () => Date.now(),
  } = options

  const definitions = new Map(tools.map(tool => [tool.id, tool]))
  let snapshot = null
  let expiresAt = 0
  let inflight = null

  function present(scanned, hit) {
    return {
      ...scanned,
      cache: {
        hit,
        ttlMs,
        expiresAt: new Date(expiresAt).toISOString(),
      },
    }
  }

  function buildSnapshot(results, scannedAt) {
    const byId = new Map()
    for (const result of results) {
      if (byId.has(result.id)) throw new Error(`coding-master scan returned duplicate id ${JSON.stringify(result.id)}`)
      byId.set(result.id, result)
    }
    const ordered = tools.map((definition) => {
      const result = byId.get(definition.id)
      if (result === undefined) throw new Error(`coding-master scan omitted tool ${JSON.stringify(definition.id)}`)
      return result
    })
    const publicTools = ordered.map((result) => {
      const definition = definitions.get(result.id)
      return {
        id: definition.id,
        name: definition.name,
        category: definition.category,
        description: { ...definition.description },
        command: definition.command,
        docsUrl: definition.docsUrl,
        installCommand: definition.installCommand ?? null,
        installNote: definition.installNote === undefined ? null : { ...definition.installNote },
        status: result.status,
        executable: result.executable ?? null,
        version: result.version ?? null,
        error: result.error ?? null,
      }
    })
    return {
      schemaVersion: 1,
      plugin: { name: PLUGIN_ID, version: pluginVersion },
      foundation: publicFoundation(foundation, { activeInPrompt }),
      categories: categories.map(category => ({
        id: category.id,
        name: { ...category.name },
        count: publicTools.filter(tool => tool.category === category.id).length,
      })),
      tools: publicTools,
      summary: summarize(ordered),
      scannedAt: new Date(scannedAt).toISOString(),
    }
  }

  async function performScan() {
    lifetimeSignal?.throwIfAborted()
    const results = await scan(tools, {
      subprocess,
      cwd,
      timeoutMs,
      signal: lifetimeSignal,
      platform,
      comspec,
    })
    lifetimeSignal?.throwIfAborted()
    const scannedAt = now()
    const next = buildSnapshot(results, scannedAt)
    snapshot = next
    expiresAt = scannedAt + ttlMs
    return next
  }

  /**
   * Return a cached overview or start/join one scan.
   * @param {{refresh?: boolean, signal?: AbortSignal}} request cache and cancellation inputs
   * @returns {Promise<object>} overview payload including cache metadata
   */
  async function overview(request = {}) {
    const { refresh = false, signal } = request
    signal?.throwIfAborted()
    if (!refresh && snapshot !== null && now() < expiresAt) {
      return present(snapshot, true)
    }
    if (inflight === null) {
      inflight = (async () => {
        try {
          return await performScan()
        } finally {
          inflight = null
        }
      })()
    }
    const data = await awaitWithSignal(inflight, signal)
    return present(data, false)
  }

  /**
   * Return one guide body for the panel.
   * @param {string} id guide id
   * @returns {object | null} public guide or null when absent
   */
  function guide(id) {
    const found = getGuide(foundation, id)
    return found === null ? null : publicGuide(found)
  }

  return { overview, guide, foundation }
}
