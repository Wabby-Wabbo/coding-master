import assert from 'node:assert/strict'
import test from 'node:test'

import {
  buildVersionInvocation,
  compactMessage,
  hasSafeInvocation,
  parseVersion,
  probeTool,
  scanTools,
  stripTerminalControl,
} from '../lib/detector.js'

function reader(text) {
  return { readFrom: () => ({ text, nextOffset: text.length, lossy: false }) }
}

function makeHandle({ stdout = '', stderr = '', exitCode = 0, signal = null }) {
  let resolveDone
  let terminateCalls = 0
  let waitCalls = 0
  const done = new Promise(resolve => { resolveDone = resolve })
  return {
    handle: {
      collected: { stdout: reader(stdout), stderr: reader(stderr) },
      done,
      terminate() { terminateCalls += 1 },
      async waitForExit() { waitCalls += 1; return true },
    },
    complete() { resolveDone({ exitCode, signal }) },
    counts: () => ({ terminateCalls, waitCalls }),
  }
}

test('parseVersion strips ANSI and extracts semver-like versions before falling back to the first line', () => {
  assert.equal(parseVersion('\u001b[32mClaude Code 2.1.3 (Claude Code)\u001b[0m'), '2.1.3')
  assert.equal(parseVersion('codex-cli 0.98.0-alpha.1\nwarning: unrelated'), '0.98.0-alpha.1')
  assert.equal(parseVersion('version 2026.12.01+build.4\n'), '2026.12.01+build.4')
  assert.equal(parseVersion('no semver here\nnext line'), 'no semver here')
  assert.equal(parseVersion(' \n\t'), null)
  assert.equal(parseVersion('tool\u0000\u0007 1.0.0'), '1.0.0')
})

test('output cleanup bounds and flattens error text', () => {
  assert.equal(stripTerminalControl('\u001b[31merror\u001b[0m\r\nnext'), 'error\nnext')
  assert.equal(compactMessage('one\n two\tthree', 12), 'one two thr…')
  assert.equal(compactMessage('short'), 'short')
})

test('buildVersionInvocation only wraps Windows command shims', () => {
  assert.deepEqual(buildVersionInvocation('C:\\tools\\claude.exe', ['--version'], { platform: 'win32', comspec: 'C:\\Windows\\System32\\cmd.exe' }), ['C:\\tools\\claude.exe', '--version'])
  assert.deepEqual(buildVersionInvocation('C:\\tools\\claude.CMD', ['--version'], { platform: 'win32', comspec: 'C:\\Windows\\System32\\cmd.exe' }), ['C:\\Windows\\System32\\cmd.exe', '/d', '/c', 'C:\\tools\\claude.CMD', '--version'])
  assert.deepEqual(buildVersionInvocation('/usr/local/bin/aider', ['--version'], { platform: 'linux', comspec: 'ignored' }), ['/usr/local/bin/aider', '--version'])
})

test('registry invocation guard rejects shell-like input and non-flag arguments', () => {
  assert.equal(hasSafeInvocation({ command: 'claude', versionArgs: ['--version'] }), true)
  assert.equal(hasSafeInvocation({ command: 'claude', versionArgs: ['-V'] }), true)
  assert.equal(hasSafeInvocation({ command: 'claude --help' }), false)
  assert.equal(hasSafeInvocation({ command: 'claude', versionArgs: ['--version; rm -rf /'] }), false)
  assert.equal(hasSafeInvocation({ command: 'claude', versionArgs: [] }), false)
})

test('probeTool detects a version using the resolved path and only its fixed version flag', async () => {
  const fake = makeHandle({ stdout: 'claude 2.1.3 (Claude Code)\n' })
  const calls = { resolve: [], spawn: [] }
  const subprocess = {
    async resolveExecutable(command, env, signal) {
      calls.resolve.push({ command, env, signal })
      return `C:\\tools\\${command}.cmd`
    },
    spawn(spec) {
      calls.spawn.push(spec)
      return fake.handle
    },
  }
  const controller = new AbortController()
  const promise = probeTool({ id: 'claude-code', command: 'claude' }, {
    subprocess, cwd: 'C:\\Users\\tester', timeoutMs: 1500, signal: controller.signal, platform: 'win32', comspec: 'C:\\Windows\\System32\\cmd.exe',
  })
  fake.complete()
  const result = await promise

  assert.deepEqual(result, {
    id: 'claude-code', command: 'claude', status: 'detected',
    executable: 'C:\\tools\\claude.cmd', version: '2.1.3', error: null,
  })
  assert.equal(calls.resolve[0].command, 'claude')
  assert.equal(calls.resolve[0].signal, controller.signal)
  assert.deepEqual(calls.spawn[0].argv, ['C:\\Windows\\System32\\cmd.exe', '/d', '/c', 'C:\\tools\\claude.cmd', '--version'])
  assert.equal(calls.spawn[0].cwd, 'C:\\Users\\tester')
  assert.equal(calls.spawn[0].stdio.stdin, 'ignore')
  assert.equal(calls.spawn[0].graceMs, 250)
  assert.equal(fake.counts().terminateCalls, 1)
  assert.equal(fake.counts().waitCalls, 1)
})

test('probeTool reports missing commands without spawning', async () => {
  const spawned = []
  const result = await probeTool({ id: 'aider', command: 'aider' }, {
    cwd: '/tmp',
    subprocess: {
      async resolveExecutable() { throw new Error('command "aider" was not found on PATH') },
      spawn(spec) { spawned.push(spec); throw new Error('should not spawn') },
    },
  })
  assert.deepEqual(result, { id: 'aider', command: 'aider', status: 'missing', executable: null, version: null, error: null })
  assert.equal(spawned.length, 0)
})

test('probeTool preserves non-missing resolution failures as check errors', async () => {
  const result = await probeTool({ id: 'uv', command: 'uv' }, {
    cwd: '/tmp',
    subprocess: {
      async resolveExecutable() { throw new Error('execution provider is offline') },
      spawn() { throw new Error('should not spawn') },
    },
  })
  assert.equal(result.status, 'error')
  assert.match(result.error, /execution provider is offline/)
})

test('probeTool reports non-zero exits with bounded stderr context and still cleans up', async () => {
  const fake = makeHandle({ stdout: '', stderr: 'fatal: unsupported runtime\nstack trace', exitCode: 2 })
  const pending = probeTool({ id: 'gemini-cli', command: 'gemini' }, {
    cwd: '/home/tester', timeoutMs: 1500,
    subprocess: {
      async resolveExecutable() { return '/usr/bin/gemini' },
      spawn() { return fake.handle },
    },
  })
  fake.complete()
  const settled = await pending
  assert.equal(settled.status, 'error')
  assert.match(settled.error, /exited with code 2/)
  assert.match(settled.error, /unsupported runtime/)
  assert.equal(fake.counts().terminateCalls, 1)
})

test('probeTool times out a hung version check and terminates its handle', async () => {
  let terminateCalls = 0
  let waitCalls = 0
  const subprocess = {
    async resolveExecutable() { return '/usr/bin/hung' },
    spawn(spec) {
      assert.equal(spec.signal.aborted, false)
      return {
        collected: { stdout: reader(''), stderr: reader('') },
        done: new Promise(resolve => {
          spec.signal.addEventListener('abort', () => resolve({ exitCode: null, signal: null, aborted: true }), { once: true })
        }),
        terminate() { terminateCalls += 1 },
        async waitForExit() { waitCalls += 1; return true },
      }
    },
  }
  const started = Date.now()
  const result = await probeTool({ id: 'hung', command: 'hung' }, { subprocess, cwd: '/tmp', timeoutMs: 25 })
  assert.equal(result.status, 'error')
  assert.match(result.error, /timed out after 25 ms/)
  assert.equal(result.version, null)
  assert.ok(Date.now() - started < 1000)
  assert.equal(terminateCalls, 1)
  assert.equal(waitCalls, 1)
})

test('probeTool honors a pre-aborted caller signal before resolving or spawning', async () => {
  const controller = new AbortController()
  controller.abort(new Error('stop'))
  let touched = false
  const subprocess = {
    async resolveExecutable() { touched = true; return '/usr/bin/tool' },
    spawn() { touched = true; throw new Error('should not spawn') },
  }
  await assert.rejects(probeTool({ id: 'tool', command: 'tool' }, { subprocess, cwd: '/tmp', signal: controller.signal }), /stop/)
  assert.equal(touched, false)
})

test('scanTools probes in parallel while preserving registry order', async () => {
  const pending = []
  const subprocess = {
    async resolveExecutable(command) { return `/usr/bin/${command}` },
    spawn(spec) {
      const name = spec.argv[0].split('/').pop()
      const item = makeHandle({ stdout: `${name} 1.2.3\n` })
      pending.push(item)
      return item.handle
    },
  }
  const promise = scanTools([
    { id: 'first', command: 'first' },
    { id: 'second', command: 'second' },
  ], { subprocess, cwd: '/tmp', timeoutMs: 1500 })
  await new Promise(resolve => setImmediate(resolve))
  assert.equal(pending.length, 2)
  pending[1].complete()
  pending[0].complete()
  const results = await promise
  assert.deepEqual(results.map(result => result.id), ['first', 'second'])
  assert.deepEqual(results.map(result => result.status), ['detected', 'detected'])
})
