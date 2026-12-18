#!/usr/bin/env node
import { createHash } from 'node:crypto'
import { copyFileSync, cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const distRoot = path.join(root, 'dist')
const outDir = path.join(distRoot, 'coding-master')

if (!outDir.startsWith(`${root}${path.sep}`) || path.basename(outDir) !== 'coding-master') {
  throw new Error(`Refusing to clean an unexpected build output path: ${outDir}`)
}

await import('./validate.mjs')

rmSync(outDir, { recursive: true, force: true })
mkdirSync(outDir, { recursive: true })

const topFiles = [
  'package.json', 'index.js', 'client.js', 'cordis.patch.yml', 'icon.svg',
  'README.md', 'LICENSE', 'THIRD_PARTY_NOTICES.md', 'CONTRIBUTING.md', 'SECURITY.md', 'CHANGELOG.md',
]
const directories = ['lib', 'starter', 'locale', 'docs']

for (const relative of topFiles) {
  const source = path.join(root, relative)
  if (!existsSync(source)) throw new Error(`Missing build input: ${relative}`)
  copyFileSync(source, path.join(outDir, relative))
}
for (const directory of directories) {
  const source = path.join(root, directory)
  if (!existsSync(source)) throw new Error(`Missing build input directory: ${directory}`)
  cpSync(source, path.join(outDir, directory), { recursive: true })
}

function walk(directory, base = directory, entries = []) {
  for (const name of readdirSync(directory).sort()) {
    const full = path.join(directory, name)
    const info = statSync(full)
    if (info.isDirectory()) walk(full, base, entries)
    else entries.push({ path: path.relative(base, full).replaceAll('\\', '/'), bytes: info.size })
  }
  return entries
}

const files = walk(outDir).map((entry) => {
  const bytes = readFileSync(path.join(outDir, entry.path))
  return {
    ...entry,
    sha256: createHash('sha256').update(bytes).digest('hex'),
  }
})
const pkg = JSON.parse(readFileSync(path.join(outDir, 'package.json'), 'utf8'))
writeFileSync(path.join(distRoot, 'build-manifest.json'), `${JSON.stringify({
  name: pkg.name,
  version: pkg.version,
  files,
  totalBytes: files.reduce((total, file) => total + file.bytes, 0),
}, null, 2)}\n`)

console.log(`Built ${pkg.name}@${pkg.version}: ${files.length} files, ${files.reduce((total, file) => total + file.bytes, 0)} bytes -> ${path.relative(root, outDir)}`)
