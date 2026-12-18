/** Model-facing `coding_master` tool over the same service as the Web panel. */

import { getGuide, publicGuide, summarizeGuides } from './foundation.js'

const ACTIONS = ['overview', 'refresh', 'guide']

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

/**
 * Validate and normalize model arguments; raw ToolDefinition execution is not
 * schema-validated for us because this package deliberately has no runtime
 * dependency on the DSH tool kit.
 * @param {unknown} args model arguments
 * @returns {{action: 'overview' | 'refresh' | 'guide', id?: string}} normalized arguments
 */
export function normalizeToolArgs(args) {
  if (!isPlainObject(args)) throw new Error('coding_master expects an object argument.')
  for (const key of Object.keys(args)) {
    if (key !== 'action' && key !== 'id') throw new Error(`coding_master received an unknown field: ${key}`)
  }
  if (!ACTIONS.includes(args.action)) throw new Error('action must be one of: overview, refresh, guide.')
  if (args.id !== undefined) {
    if (typeof args.id !== 'string' || args.id.trim().length === 0 || args.id.length > 128) {
      throw new Error('id must be a non-empty guide id of at most 128 characters.')
    }
    if (args.action !== 'guide') throw new Error('id is only accepted with action="guide".')
  }
  return args.id === undefined
    ? { action: args.action }
    : { action: args.action, id: args.id.trim() }
}

/**
 * Concise Markdown rendering of a scan result for the model.
 * @param {object} data overview payload
 * @returns {string} model-facing summary
 */
export function renderOverviewText(data) {
  const summary = data.summary
  const lines = [
    `Coding Master ${data.plugin.version}: ${String(summary.detected)} of ${String(summary.total)} registered coding tools detected on this machine; ${String(summary.missing)} not detected; ${String(summary.errors)} check errors.`,
    `Scanned at ${data.scannedAt}. Discovery is read-only: it resolves registered command names and runs each fixed version flag, and never installs, upgrades, or launches a coding tool.`,
  ]
  for (const category of data.categories) {
    const members = data.tools.filter(tool => tool.category === category.id)
    if (members.length === 0) continue
    lines.push('', `${category.name.en} (${String(members.length)})`)
    for (const tool of members) {
      if (tool.status === 'detected') {
        lines.push(`- ${tool.name} [${tool.command}]: detected${tool.version ? ` ${tool.version}` : ''}`)
      } else if (tool.status === 'missing') {
        const setup = tool.installCommand
          ? `\`${tool.installCommand.replaceAll('\n', ' && ')}\``
          : (tool.installNote?.en ?? 'see official docs')
        lines.push(`- ${tool.name} [${tool.command}]: not detected. Setup: ${setup} (${tool.docsUrl})`)
      } else {
        lines.push(`- ${tool.name} [${tool.command}]: check failed — ${tool.error ?? 'unknown error'}`)
      }
    }
  }
  lines.push(
    '',
    `Foundation ${data.foundation.version} (${data.foundation.upstream.license}): system-prompt section ${data.foundation.activeInPrompt ? 'active' : 'disabled'}; ${String(data.foundation.guides.length)} guides.`,
    `Guide ids: ${data.foundation.guides.map(guide => guide.id).join(', ')}.`,
    'Use action="refresh" to rescan; use action="guide" without id for the guide index, or with id to load one guide.',
  )
  return lines.join('\n')
}

/**
 * Render the guide index for the model.
 * @param {object} foundation loaded foundation pack
 * @param {boolean} activeInPrompt whether the foundation is in the system prompt
 * @returns {string} model-facing guide index
 */
export function renderGuideIndex(foundation, activeInPrompt) {
  const lines = [
    `Coding Master foundation ${foundation.version} — ${String(foundation.guides.length)} guides. The compact foundation is ${activeInPrompt ? 'active in the system prompt' : 'not injected into the system prompt'}.`,
    `Upstream: ${foundation.upstream.repository} @ ${foundation.upstream.commit.slice(0, 12)} (${foundation.upstream.license}).`,
    '',
  ]
  for (const kind of ['rule', 'playbook']) {
    lines.push(kind === 'rule' ? 'Rules' : 'Playbooks')
    for (const guide of foundation.guides.filter(item => item.kind === kind)) {
      lines.push(`- ${guide.id} — ${guide.title.en}: ${guide.summary.en}`)
    }
    if (kind === 'rule') lines.push('')
  }
  lines.push('', 'Load one with action="guide" and its id.')
  return lines.join('\n')
}

/**
 * Render one loaded guide for the model.
 * @param {object} guide guide body
 * @returns {string} markdown
 */
export function renderGuideText(guide) {
  return `Coding Master foundation guide: ${guide.id} (${guide.kind})\n\n${guide.markdown}`
}

/**
 * Build the raw DSH ToolDefinition for `coding_master`.
 * @param {{
 *   foundation: object,
 *   activeInPrompt: boolean,
 *   overview: (request: {refresh?: boolean, signal?: AbortSignal}) => Promise<object>,
 *   guide: (id: string) => object | null,
 *   timeoutMs: number,
 * }} options shared service methods and prompt state
 * @returns {object} registry-ready ToolDefinition
 */
export function createCodingMasterTool(options) {
  const { foundation, activeInPrompt, overview, guide, timeoutMs } = options
  return {
    name: 'coding_master',
    description: 'Inspect the local coding toolbox and load the engineering foundation adapted from deepseek-claude-code-starter. '
      + 'Use "overview" for cached availability and versions of registered coding CLIs, "refresh" to probe them again, and "guide" to list the rule and role-playbook guides or load one by id. '
      + 'Load a relevant guide before non-trivial planning, architecture, implementation, TDD, review, security, build-error, documentation, or Rust work. '
      + 'Discovery is read-only and only runs each registered command with its fixed version flag; it never installs, upgrades, or launches coding agents.',
    parameters: {
      type: 'object',
      properties: {
        action: {
          type: 'string',
          enum: ACTIONS,
          description: '"overview" reads the cached registry; "refresh" re-scans installed CLIs; "guide" lists guides or loads the guide named by id.',
        },
        id: {
          type: 'string',
          description: 'Guide id from action="guide" without an id. Only valid with action="guide".',
        },
      },
      required: ['action'],
      additionalProperties: false,
    },
    output: {
      schema: {
        type: 'object',
        properties: {
          text: { type: 'string' },
          data: { type: 'object', additionalProperties: true },
        },
        required: ['text', 'data'],
        additionalProperties: false,
      },
      render: (_args, value) => [{ type: 'text', text: value.text }],
    },
    host: 'independent',
    timeoutMs: Math.max(5000, timeoutMs + 4000),
    async execute(args, exec) {
      const input = normalizeToolArgs(args)
      if (input.action === 'overview' || input.action === 'refresh') {
        const data = await overview({ refresh: input.action === 'refresh', signal: exec.signal })
        return { text: renderOverviewText(data), data }
      }
      if (input.id === undefined) {
        return {
          text: renderGuideIndex(foundation, activeInPrompt),
          data: {
            foundation: foundation.version,
            activeInPrompt,
            upstream: { ...foundation.upstream },
            guides: summarizeGuides(foundation),
          },
        }
      }
      const loaded = guide(input.id)
      if (loaded === null) {
        const fallback = getGuide(foundation, 'rule-yagni') === null ? '' : ' Use action="guide" without id to see available ids.'
        throw new Error(`Unknown Coding Master guide id ${JSON.stringify(input.id)}.${fallback}`)
      }
      return { text: renderGuideText(loaded), data: publicGuide(loaded) }
    },
  }
}
