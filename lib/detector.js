/** Read-only command discovery and bounded `--version` probing. */

const ANSI_SEQUENCE = /\u001b(?:\[[0-?]*[ -/]*[@-~]|\][^\u0007]*(?:\u0007|\u001b\\))/g
const SEMVER_LIKE = /(?:^|[^\d])v?(\d+\.\d+(?:\.\d+)?(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?)/
const UNSAFE_COMMAND = /[\s"'`;&|<>]/
const MAX_STDOUT_BYTES = 4096
const MAX_STDERR_BYTES = 2048
const DEFAULT_VERSION_ARGS = ['--version']

/**
 * Remove terminal control bytes from child output before it is shown or stored.
 * @param {unknown} value raw output or error value
 * @returns {string} printable text
 */
export function stripTerminalControl(value) {
  return String(value ?? '')
    .replace(ANSI_SEQUENCE, '')
    .replace(/\r\n?/g, '\n')
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, ' ')
}

/**
 * Keep an error message compact and free of terminal escape sequences.
 * @param {unknown} value raw error or output
 * @param {number} limit maximum result length
 * @returns {string} printable one-line text
 */
export function compactMessage(value, limit = 220) {
  const text = stripTerminalControl(value).replace(/\s+/g, ' ').trim()
  if (text.length <= limit) return text
  return `${text.slice(0, Math.max(0, limit - 1))}…`
}

/**
 * Parse the first semantic-version-like token; otherwise use the first output line.
 * @param {unknown} output captured stdout and stderr
 * @returns {string | null} a bounded version label or null for empty output
 */
export function parseVersion(output) {
  const text = stripTerminalControl(output)
  const match = text.match(SEMVER_LIKE)
  if (match !== null) return match[1].slice(0, 64)
  const firstLine = text.split('\n').map(line => line.trim()).find(Boolean)
  if (firstLine === undefined) return null
  return firstLine.slice(0, 80)
}

/**
 * Build the fixed argv used for a version probe.
 *
 * Windows `.cmd`/`.bat` shims are scripts, not executable images, so they are
 * handed to the command processor. The executable comes from
 * resolveExecutable() and version arguments come from the static registry;
 * callers never pass model- or browser-supplied command text here.
 * @param {string} executable resolved absolute executable path
 * @param {readonly string[]} versionArgs fixed registry version arguments
 * @param {{platform?: string, comspec?: string}} options host platform facts
 * @returns {string[]} argv for the subprocess service
 */
export function buildVersionInvocation(executable, versionArgs, options = {}) {
  const platform = options.platform ?? process.platform
  const comspec = options.comspec ?? process.env.ComSpec ?? 'cmd.exe'
  if (platform === 'win32' && /\.(?:cmd|bat)$/i.test(executable)) {
    // Without /S, cmd keeps the two quotes around a quoted executable path
    // when the path exists. With /S it strips those quotes and splits the path
    // at its first space.
    return [comspec, '/d', '/c', executable, ...versionArgs]
  }
  return [executable, ...versionArgs]
}

/**
 * Whether an executable-resolution failure means "not on PATH" rather than a broken provider.
 * @param {unknown} error rejection from subprocess.resolveExecutable()
 * @returns {boolean} true for an ordinary missing-command result
 */
export function isMissingExecutableError(error) {
  const message = `${String(error?.message ?? error)} ${String(error?.code ?? '')}`
  return /not found on PATH|is not an executable file|SUBPROCESS_EXECUTABLE_NOT_FOUND|\bENOENT\b/i.test(message)
}

function readCollected(handle, stream) {
  try {
    return handle.collected?.[stream]?.readFrom(0)?.text ?? ''
  } catch {
    return ''
  }
}

function abortOutcome(signal) {
  return new Promise((resolve) => {
    if (signal.aborted) {
      resolve({ exitCode: null, signal: null, aborted: true })
      return
    }
    signal.addEventListener('abort', () => {
      resolve({ exitCode: null, signal: null, aborted: true })
    }, { once: true })
  })
}

function failureReason(outcome) {
  if (outcome?.signal) return `terminated by ${String(outcome.signal)}`
  return `exited with code ${String(outcome?.exitCode ?? 'unknown')}`
}

/**
 * Resolve one registered command and run only its static version flag.
 * @param {{id: string, command: string, versionArgs?: readonly string[]}} tool registry entry
 * @param {{
 *   subprocess: {resolveExecutable: Function, spawn: Function},
 *   cwd: string,
 *   timeoutMs?: number,
 *   signal?: AbortSignal,
 *   platform?: string,
 *   comspec?: string,
 * }} options host services and scan settings
 * @returns {Promise<{
 *   id: string, command: string, status: 'detected' | 'missing' | 'error',
 *   executable: string | null, version: string | null, error: string | null
 * }>} normalized probe result
 */
export async function probeTool(tool, options) {
  const {
    subprocess,
    cwd,
    timeoutMs = 1500,
    signal,
    platform = process.platform,
    comspec = process.env.ComSpec ?? 'cmd.exe',
  } = options

  signal?.throwIfAborted()
  const base = { id: tool.id, command: tool.command }

  let executable
  try {
    executable = await subprocess.resolveExecutable(tool.command, undefined, signal)
  } catch (error) {
    if (signal?.aborted) signal.throwIfAborted()
    if (isMissingExecutableError(error)) {
      return { ...base, status: 'missing', executable: null, version: null, error: null }
    }
    return { ...base, status: 'error', executable: null, version: null, error: compactMessage(error) }
  }

  if (signal?.aborted) signal.throwIfAborted()
  const versionArgs = Array.isArray(tool.versionArgs) && tool.versionArgs.length > 0
    ? tool.versionArgs
    : DEFAULT_VERSION_ARGS
  const argv = buildVersionInvocation(executable, versionArgs, { platform, comspec })
  const timeoutSignal = AbortSignal.timeout(timeoutMs)
  const probeSignal = signal === undefined ? timeoutSignal : AbortSignal.any([signal, timeoutSignal])

  let handle
  try {
    handle = subprocess.spawn({
      argv,
      cwd,
      stdio: {
        stdin: 'ignore',
        stdout: { maxBytes: MAX_STDOUT_BYTES },
        stderr: { maxBytes: MAX_STDERR_BYTES },
      },
      graceMs: 250,
      signal: probeSignal,
    })
    const outcome = await Promise.race([handle.done, abortOutcome(probeSignal)])
    const stdout = readCollected(handle, 'stdout')
    const stderr = readCollected(handle, 'stderr')

    if (signal?.aborted) signal.throwIfAborted()
    if (timeoutSignal.aborted) {
      return {
        ...base,
        status: 'error',
        executable,
        version: null,
        error: `version check timed out after ${String(timeoutMs)} ms`,
      }
    }
    if (outcome?.exitCode !== 0) {
      const detail = compactMessage(stderr || stdout, 140)
      return {
        ...base,
        status: 'error',
        executable,
        version: null,
        error: `${failureReason(outcome)}${detail ? `: ${detail}` : ''}`,
      }
    }
    return {
      ...base,
      status: 'detected',
      executable,
      version: parseVersion([stdout, stderr].filter(Boolean).join('\n')),
      error: null,
    }
  } catch (error) {
    if (signal?.aborted) signal.throwIfAborted()
    if (timeoutSignal.aborted) {
      return {
        ...base,
        status: 'error',
        executable,
        version: null,
        error: `version check timed out after ${String(timeoutMs)} ms`,
      }
    }
    return { ...base, status: 'error', executable, version: null, error: compactMessage(error) }
  } finally {
    if (handle !== undefined) {
      try {
        handle.terminate()
      } catch {
        // The provider may already have terminated a timed-out process.
      }
      try {
        await handle.waitForExit()
      } catch {
        // Disposal has already run; never let cleanup replace the probe result.
      }
    }
  }
}

/**
 * Probe every registered tool in parallel, preserving registry order.
 * @param {readonly {id: string, command: string, versionArgs?: readonly string[]}[]} tools registry entries
 * @param {Parameters<typeof probeTool>[1]} options host services and scan settings
 * @returns {Promise<Awaited<ReturnType<typeof probeTool>>[]>} one result per tool
 */
export async function scanTools(tools, options) {
  options.signal?.throwIfAborted()
  return Promise.all(tools.map(tool => probeTool(tool, options)))
}

/**
 * Registry validation helper used by tests and the build validator.
 * @param {{command: unknown, versionArgs?: unknown, id?: unknown}} tool candidate tool entry
 * @returns {boolean} whether its static invocation is safe and well formed
 */
export function hasSafeInvocation(tool) {
  const args = tool.versionArgs === undefined ? DEFAULT_VERSION_ARGS : tool.versionArgs
  return typeof tool.command === 'string'
    && tool.command.length > 0
    && !UNSAFE_COMMAND.test(tool.command)
    && Array.isArray(args)
    && args.length > 0
    && args.every(arg => typeof arg === 'string' && /^--?[a-z0-9][a-z0-9-]*$/i.test(arg))
}
