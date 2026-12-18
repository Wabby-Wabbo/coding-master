import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'
import vm from 'node:vm'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const source = readFileSync(path.join(root, 'client.js'), 'utf8')

function loadClientModule() {
  let definition
  const sandbox = {
    window: {
      __ModuleLoader__: {
        load(value) { definition = value },
      },
    },
  }
  vm.runInNewContext(source, sandbox, { filename: 'client.js' })
  assert.ok(definition, 'client.js must register itself with window.__ModuleLoader__.load')
  return definition
}

function createReactHarness() {
  let hooks = []
  let cursor = 0
  const effects = []
  const sameDeps = (left, right) => Array.isArray(left) && Array.isArray(right)
    && left.length === right.length && left.every((value, index) => Object.is(value, right[index]))

  function useState(initial) {
    const index = cursor++
    if (!(index in hooks)) hooks[index] = typeof initial === 'function' ? initial() : initial
    return [hooks[index], (next) => { hooks[index] = typeof next === 'function' ? next(hooks[index]) : next }]
  }
  function useRef(initial) {
    const index = cursor++
    if (!(index in hooks)) hooks[index] = { current: initial }
    return hooks[index]
  }
  function useCallback(callback, deps) {
    const index = cursor++
    if (hooks[index] && sameDeps(hooks[index][1], deps)) return hooks[index][0]
    hooks[index] = [callback, deps]
    return callback
  }
  function useMemo(factory, deps) {
    const index = cursor++
    if (hooks[index] && sameDeps(hooks[index][1], deps)) return hooks[index][0]
    const value = factory()
    hooks[index] = [value, deps]
    return value
  }
  function useEffect(effect) { effects.push(effect) }
  function useSyncExternalStore(_subscribe, getSnapshot) { return getSnapshot() }

  const ReactStub = {
    Fragment: Symbol('Fragment'),
    createElement(type, props, ...children) {
      const merged = { ...(props || {}) }
      if (children.length === 1) merged.children = children[0]
      else if (children.length > 1) merged.children = children
      return { type, props: merged }
    },
    useState, useEffect, useRef, useCallback, useMemo, useSyncExternalStore,
  }

  function expand(node) {
    if (node === null || node === undefined || typeof node === 'boolean') return null
    if (Array.isArray(node)) return node.map(expand)
    if (typeof node !== 'object') return node
    if (typeof node.type === 'function') {
      const previousHooks = hooks
      const previousCursor = cursor
      hooks = []
      cursor = 0
      let rendered
      try {
        rendered = node.type(node.props || {})
      } finally {
        hooks = previousHooks
        cursor = previousCursor
      }
      return expand(rendered)
    }
    const next = { ...node, props: { ...(node.props || {}) } }
    if (next.props.children !== undefined) next.props.children = expand(next.props.children)
    return next
  }

  function textOf(node) {
    if (node === null || node === undefined || typeof node === 'boolean') return ''
    if (typeof node === 'string' || typeof node === 'number') return String(node)
    if (Array.isArray(node)) return node.map(textOf).join('')
    if (typeof node === 'object') {
      if (node.type === 'style') return ''
      return textOf(node.props?.children)
    }
    return ''
  }

  return { ReactStub, expand, textOf, effects }
}

test('client module registers the expected loader id and factory surface', () => {
  const definition = loadClientModule()
  assert.equal(definition.id, 'coding-master')
  assert.equal(typeof definition.factory, 'function')
  const calls = []
  const ReactStub = {
    createElement: () => null,
    Fragment: Symbol('Fragment'),
    useState: () => [], useEffect: () => {}, useRef: () => ({}),
    useCallback: value => value, useMemo: value => value(), useSyncExternalStore: () => ({}),
  }
  const module = definition.factory((name) => {
    calls.push(name)
    return ReactStub
  })
  assert.deepEqual(calls, ['react'])
  assert.deepEqual(Array.from(module.inject), ['slots', 'connection', 'locale'])
  assert.equal(typeof module.apply, 'function')
})

test('client apply registers bilingual dictionaries, the main panel, and the sidebar icon', () => {
  const definition = loadClientModule()
  const ReactStub = { createElement: () => null, Fragment: Symbol('Fragment') }
  const module = definition.factory(() => ReactStub)

  let localeRegistration
  let boundNamespace
  const effects = []
  const injections = []
  const slots = {}
  const ctx = {
    effect(fn, label) {
      const dispose = fn()
      effects.push({ label, dispose })
      return dispose
    },
    locale: {
      register(ns, dictionaries) {
        localeRegistration = { ns, dictionaries }
        return () => {}
      },
      bind(ns) {
        boundNamespace = ns
        return key => localeRegistration.dictionaries.zh[key] ?? key
      },
    },
    slots: {
      inject(name, callback) {
        injections.push(name)
        return callback()
      },
      register(options, component) {
        slots[options.name] = { options, component }
        return () => {}
      },
    },
  }

  module.apply(ctx)

  assert.equal(localeRegistration.ns, 'coding-master')
  assert.equal(boundNamespace, 'coding-master')
  assert.deepEqual(Object.keys(localeRegistration.dictionaries).sort(), ['en', 'zh'])
  const zhKeys = Object.keys(localeRegistration.dictionaries.zh).sort()
  const enKeys = Object.keys(localeRegistration.dictionaries.en).sort()
  assert.deepEqual(enKeys, zhKeys)
  for (const key of zhKeys) {
    assert.ok(localeRegistration.dictionaries.zh[key].trim().length > 0, `empty zh text for ${key}`)
    assert.ok(localeRegistration.dictionaries.en[key].trim().length > 0, `empty en text for ${key}`)
  }
  for (const key of [
    'panel', 'eyebrow', 'title', 'subtitle', 'scan', 'scanning', 'tab.toolbox', 'tab.foundation',
    'metric.tracked', 'metric.detected', 'metric.missing', 'metric.errors', 'metric.guides',
    'status.detected', 'status.missing', 'status.error', 'tool.command', 'tool.version', 'tool.path',
    'tool.setup', 'tool.error', 'tool.copy', 'tool.copied', 'tool.docs', 'error.title', 'error.retry',
    'foundation.title', 'foundation.languageNote', 'foundation.promptOn', 'foundation.promptOff',
  ]) {
    assert.ok(key in localeRegistration.dictionaries.zh, `missing client dictionary key: ${key}`)
  }

  assert.deepEqual(injections, ['main', 'sidebar.panellist'])
  assert.equal(slots.main.options.key, 'coding-master')
  assert.equal(typeof slots.main.component, 'function')
  assert.equal(slots['sidebar.panellist'].options.id, 'coding-master')
  assert.equal(slots['sidebar.panellist'].options.order, 5)
  assert.equal(typeof slots['sidebar.panellist'].options.label, 'function')
  assert.equal(slots['sidebar.panellist'].options.label(), 'Coding Master')
  assert.equal(typeof slots['sidebar.panellist'].component, 'function')
  assert.equal(effects.length, 1)
  assert.match(effects[0].label, /dictionaries/)
})

test('every statically referenced t() key exists and the CSS uses only DSH theme tokens', () => {
  const definition = loadClientModule()
  const ReactStub = { createElement: () => null, Fragment: Symbol('Fragment') }
  const module = definition.factory(() => ReactStub)
  let dictionaries
  module.apply({
    effect: fn => fn(),
    locale: {
      register(_ns, value) { dictionaries = value; return () => {} },
      bind: () => key => dictionaries.en[key] ?? key,
    },
    slots: { inject: (_name, callback) => callback(), register: () => () => {} },
  })

  const literalKeys = [...source.matchAll(/\bt\('([^']+)'\)/g)].map(match => match[1])
  assert.ok(literalKeys.length > 30)
  for (const key of literalKeys) {
    assert.ok(key in dictionaries.en, `client t() references missing key: ${key}`)
    assert.ok(key in dictionaries.zh, `client t() missing zh key: ${key}`)
  }
  for (const key of [
    'status.detected', 'status.missing', 'status.error',
    'foundation.promptOn', 'foundation.promptOff',
    'foundation.rules', 'foundation.playbooks',
    'foundation.kind.rule', 'foundation.kind.playbook',
  ]) {
    assert.ok(key in dictionaries.en, `conditional client key missing: ${key}`)
  }

  const cssStart = source.indexOf('const CSS = `') + 'const CSS = `'.length
  const cssEnd = source.indexOf('`\n\n    function cc', cssStart)
  const css = source.slice(cssStart, cssEnd)
  assert.ok(css.length > 2000)
  const allowed = new Set([
    '--dsw-alias-bg-base', '--dsw-alias-bg-layer-1', '--dsw-alias-bg-layer-2', '--dsw-alias-bg-overlay',
    '--dsw-alias-border-l1', '--dsw-alias-border-l2', '--dsw-alias-brand-primary',
    '--dsw-alias-label-primary', '--dsw-alias-label-secondary',
    '--dsw-alias-state-error-primary', '--dsw-alias-state-idle-primary',
    '--dsw-alias-state-success-primary', '--dsw-alias-state-warn-primary', '--dsw-specific-sidebar-fill',
  ])
  const used = new Set([...css.matchAll(/var\((--[a-z0-9-]+)\)/g)].map(match => match[1]))
  for (const token of used) assert.ok(allowed.has(token), `client CSS uses a non-theme token: ${token}`)
  assert.equal(used.size, 12)
  assert.equal(/#[0-9a-f]{3,8}\b/i.test(css), false, 'panel CSS must not hard-code literal colors')
  assert.match(css, /prefers-reduced-motion:reduce/)
  assert.match(css, /@media \(max-width:840px\)/)
})

test('page render reads locale state through bound service calls and survives locale changes', () => {
  const definition = loadClientModule()
  const harness = createReactHarness()
  const module = definition.factory(() => harness.ReactStub)
  let localeRegistration
  const slots = {}
  const localeService = {
    current: { active: 'zh', locales: [], revision: 1 },
    register(ns, dictionaries) {
      localeRegistration = { ns, dictionaries }
      return () => {}
    },
    bind(ns) {
      assert.equal(ns, localeRegistration.ns)
      return key => {
        const language = localeService.current.active === 'zh' ? 'zh' : 'en'
        return localeRegistration.dictionaries[language][key] ?? key
      }
    },
    subscribe(listener) {
      this.listener = listener
      return () => {}
    },
    getSnapshot() {
      // Deliberately relies on the service receiver: passing this method
      // unbound reproduces the live slot crash this test guards against.
      return this.current
    },
  }
  const ctx = {
    effect(fn) { const dispose = fn(); return typeof dispose === 'function' ? dispose : () => {} },
    locale: localeService,
    slots: {
      inject(_name, callback) { return callback() },
      register(options, component) { slots[options.name] = { options, component }; return () => {} },
    },
  }
  module.apply(ctx)

  const tree = harness.expand(harness.ReactStub.createElement(slots.main.component, {}))
  const zhText = harness.textOf(tree)
  assert.match(zhText, /把趁手的编程工具，收进一个工作台/)
  assert.match(zhText, /正在检查编程工具箱/)
  assert.doesNotMatch(zhText, /无法加载 Coding Master/)
  assert.ok(harness.effects.length >= 1)

  localeService.current = { active: 'en', locales: [], revision: 2 }
  const englishTree = harness.expand(harness.ReactStub.createElement(slots.main.component, {}))
  const englishText = harness.textOf(englishTree)
  assert.match(englishText, /Your coding tools, in one working view/)
  assert.match(englishText, /Inspecting your coding toolbox/)
  assert.doesNotMatch(englishText, /Could not load Coding Master/)
})
