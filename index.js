/** Coding Master — unified coding-tool discovery and a DSH-native starter foundation. */

import { readFileSync } from 'node:fs'
import { homedir } from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { scanTools } from './lib/detector.js'
import { loadFoundation } from './lib/foundation.js'
import { CATEGORIES, PLUGIN_ID, RPC_CHANNEL, TOOLS } from './lib/registry.js'
import { createRpcHandler } from './lib/rpc.js'
import { createService } from './lib/service.js'
import { createCodingMasterTool } from './lib/tool.js'

export const name = PLUGIN_ID
export const inject = ['tools', 'systemPrompt', 'connection', 'subprocess']

export const DEFAULT_CONFIG = Object.freeze({
  injectFoundation: true,
  detectionTimeoutMs: 3000,
  cacheTtlSeconds: 60,
})

const CONFIG_KEYS = Object.keys(DEFAULT_CONFIG)

/**
 * Validate the plain-JS plugin config (this bundle intentionally ships no Config schema dependency).
 * @param {unknown} input raw row config
 * @returns {{injectFoundation: boolean, detectionTimeoutMs: number, cacheTtlSeconds: number}} complete settings
 */
export function normalizeConfig(input) {
  if (input === undefined || input === null) return { ...DEFAULT_CONFIG }
  if (typeof input !== 'object' || Array.isArray(input)) {
    throw new TypeError('coding-master config must be an object')
  }
  for (const key of Object.keys(input)) {
    if (!CONFIG_KEYS.includes(key)) {
      throw new TypeError(`coding-master config has an unknown field: ${JSON.stringify(key)}`)
    }
  }
  const settings = { ...DEFAULT_CONFIG, ...input }
  if (typeof settings.injectFoundation !== 'boolean') {
    throw new TypeError('coding-master config.injectFoundation must be a boolean')
  }
  if (!Number.isInteger(settings.detectionTimeoutMs) || settings.detectionTimeoutMs < 250 || settings.detectionTimeoutMs > 10000) {
    throw new TypeError('coding-master config.detectionTimeoutMs must be an integer from 250 to 10000')
  }
  if (!Number.isFinite(settings.cacheTtlSeconds) || settings.cacheTtlSeconds < 0 || settings.cacheTtlSeconds > 3600) {
    throw new TypeError('coding-master config.cacheTtlSeconds must be a number from 0 to 3600')
  }
  return settings
}

/**
 * Activate the Host half: system-prompt foundation, agent tool, and authenticated panel RPC.
 * @param {import('@deepseek-ai/cordis').Context} ctx Host plugin context
 * @param {unknown} config raw Loader row config
 */
export function apply(ctx, config) {
  const settings = normalizeConfig(config)
  const packageRoot = path.dirname(fileURLToPath(import.meta.url))
  const pkg = JSON.parse(readFileSync(path.join(packageRoot, 'package.json'), 'utf8'))
  const foundation = loadFoundation(packageRoot)

  const lifetime = new AbortController()
  ctx.effect(() => () => {
    lifetime.abort(new Error('coding-master plugin disposed'))
  }, 'coding-master: cancellation scope')

  const service = createService({
    tools: TOOLS,
    categories: CATEGORIES,
    foundation,
    scan: scanTools,
    subprocess: ctx.subprocess,
    cwd: homedir() || process.cwd(),
    timeoutMs: settings.detectionTimeoutMs,
    ttlMs: Math.round(settings.cacheTtlSeconds * 1000),
    pluginVersion: pkg.version,
    lifetimeSignal: lifetime.signal,
    activeInPrompt: settings.injectFoundation,
  })

  if (settings.injectFoundation) {
    // Before the built-in tool guidance (1000+) and after the team policy (600).
    ctx.systemPrompt.section({
      name: 'coding-master:foundation',
      order: 700,
      text: foundation.foundationText,
      retirement: 'The Coding Master engineering foundation is no longer active in this session.',
    })
  }

  ctx.tools.register(createCodingMasterTool({
    foundation,
    activeInPrompt: settings.injectFoundation,
    overview: service.overview,
    guide: service.guide,
    timeoutMs: settings.detectionTimeoutMs,
  }))

  ctx.connection.rpc.handle(RPC_CHANNEL, createRpcHandler({
    overview: service.overview,
    guide: service.guide,
  }))
}
