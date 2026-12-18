import assert from 'node:assert/strict'
import test from 'node:test'

import { DEFAULT_CONFIG, normalizeConfig } from '../index.js'

test('plugin config defaults and complete values normalize as documented', () => {
  assert.deepEqual(DEFAULT_CONFIG, { injectFoundation: true, detectionTimeoutMs: 3000, cacheTtlSeconds: 60 })
  assert.deepEqual(normalizeConfig(undefined), DEFAULT_CONFIG)
  assert.deepEqual(normalizeConfig(null), DEFAULT_CONFIG)
  assert.deepEqual(normalizeConfig({}), DEFAULT_CONFIG)
  assert.deepEqual(normalizeConfig({ injectFoundation: false, detectionTimeoutMs: 250, cacheTtlSeconds: 0 }), {
    injectFoundation: false, detectionTimeoutMs: 250, cacheTtlSeconds: 0,
  })
  assert.deepEqual(normalizeConfig({ cacheTtlSeconds: 0.5 }), {
    injectFoundation: true, detectionTimeoutMs: 3000, cacheTtlSeconds: 0.5,
  })
  assert.notEqual(normalizeConfig({}), DEFAULT_CONFIG)
})

test('plugin config rejects unknown fields and out-of-range scan settings', () => {
  assert.throws(() => normalizeConfig('yes'), /must be an object/)
  assert.throws(() => normalizeConfig([]), /must be an object/)
  assert.throws(() => normalizeConfig({ unknown: true }), /unknown field/)
  assert.throws(() => normalizeConfig({ injectFoundation: 'yes' }), /injectFoundation/)
  assert.throws(() => normalizeConfig({ detectionTimeoutMs: 249 }), /detectionTimeoutMs/)
  assert.throws(() => normalizeConfig({ detectionTimeoutMs: 10001 }), /detectionTimeoutMs/)
  assert.throws(() => normalizeConfig({ detectionTimeoutMs: 3000.5 }), /detectionTimeoutMs/)
  assert.throws(() => normalizeConfig({ cacheTtlSeconds: -1 }), /cacheTtlSeconds/)
  assert.throws(() => normalizeConfig({ cacheTtlSeconds: 3601 }), /cacheTtlSeconds/)
  assert.throws(() => normalizeConfig({ cacheTtlSeconds: Number.NaN }), /cacheTtlSeconds/)
})
