#!/usr/bin/env node
// Project-aware GitHub Open-Source Motion & HCI Stack Recommender.
// Scans package.json to detect React vs Vue 3 + already-installed libraries, and outputs verified MIT/Apache-2.0
// GitHub repos, exact install/registry CLI commands, and DESIGN.md re-skinning rules so agents never hand-roll cheap UI.
import { existsSync, readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const REGISTRY_PATH = resolve(dirname(fileURLToPath(import.meta.url)), '../registry/oss-stack.json')
const ALLOWED_COMMERCIAL_LICENSES = new Set(['MIT', 'Apache-2.0', 'ISC', 'BSD-2-Clause', 'BSD-3-Clause'])

export function loadOssRegistry() {
  return JSON.parse(readFileSync(REGISTRY_PATH, 'utf8'))
}

export function validateOssRegistry(reg = loadOssRegistry()) {
  const errors = []
  if (!Array.isArray(reg.libraries) || reg.libraries.length < 20) {
    errors.push('Registry must contain at least 20 verified libraries')
  }
  const seenIds = new Set()
  const seenRepos = new Set()
  for (const lib of reg.libraries || []) {
    if (!lib.id || seenIds.has(lib.id)) errors.push(`Duplicate or empty id: ${lib.id}`)
    seenIds.add(lib.id)
    if (!lib.repo || seenRepos.has(lib.repo)) errors.push(`Duplicate or empty repo: ${lib.repo}`)
    seenRepos.add(lib.repo)
    if (!String(lib.github_url || '').startsWith(`https://github.com/${lib.repo}`)) {
      errors.push(`${lib.id}: github_url must match https://github.com/${lib.repo}`)
    }
    if (!ALLOWED_COMMERCIAL_LICENSES.has(lib.license)) {
      errors.push(`${lib.id}: non-permissive license "${lib.license}" belongs in license_caution, not libraries`)
    }
    if (!Array.isArray(lib.frameworks) || lib.frameworks.length === 0) errors.push(`${lib.id}: missing frameworks`)
    if (!Array.isArray(lib.categories) || lib.categories.length === 0) errors.push(`${lib.id}: missing categories`)
    if (!lib.install || !lib.best_for || !lib.reskin_rule || !lib.guardrail) {
      errors.push(`${lib.id}: missing install/best_for/reskin_rule/guardrail`)
    }
  }
  return errors
}

export function detectProjectStack(projectDir) {
  const abs = resolve(projectDir)
  const candidates = [
    join(abs, 'package.json'),
    join(abs, 'web/package.json'),
    join(abs, 'frontend/package.json'),
    join(abs, 'chat/package.json'),
    join(abs, 'apps/web/package.json'),
  ]
  const installed = new Set()
  for (const p of candidates) {
    if (!existsSync(p)) continue
    try {
      const pkg = JSON.parse(readFileSync(p, 'utf8'))
      for (const sec of ['dependencies', 'devDependencies']) {
        for (const k of Object.keys(pkg[sec] || {})) installed.add(k)
      }
    } catch {
      // ignore invalid package.json
    }
  }
  let framework = 'vanilla'
  if (installed.has('vue') || installed.has('nuxt')) framework = 'vue'
  else if (installed.has('react') || installed.has('next')) framework = 'react'
  return { framework, installed: Array.from(installed).sort() }
}

export function recommendLibraries({ projectDir = process.cwd(), framework = '', needs = [] } = {}) {
  const reg = loadOssRegistry()
  const detected = detectProjectStack(projectDir)
  const targetFw = framework || detected.framework
  const installedSet = new Set(detected.installed)
  const needList = needs.map((s) => s.trim().toLowerCase()).filter(Boolean)

  const matches = reg.libraries
    .filter((lib) => {
      const fwOk = targetFw === 'all' || lib.frameworks.includes(targetFw) || lib.frameworks.includes('vanilla')
      if (!fwOk) return false
      if (needList.length === 0) return true
      return needList.some(
        (n) =>
          lib.categories.includes(n) ||
          lib.id.includes(n) ||
          lib.name.toLowerCase().includes(n) ||
          lib.best_for.toLowerCase().includes(n),
      )
    })
    .map((lib) => {
      const alreadyInstalled = (lib.npm_packages || []).some((pkg) => installedSet.has(pkg))
      const exactFrameworkMatch = lib.frameworks[0] === targetFw ? 1 : 0
      return { ...lib, alreadyInstalled, exactFrameworkMatch }
    })
    .sort((a, b) => b.exactFrameworkMatch - a.exactFrameworkMatch || b.stars_verified - a.stars_verified)

  return { framework: targetFw, detected, needs: needList, recommendations: matches, license_caution: reg.license_caution }
}

function parseArgs(argv) {
  const opts = { list: false, verify: false, json: false, framework: '', needs: [], projectDir: process.cwd() }
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]
    if (a === '--list') opts.list = true
    else if (a === '--verify-registry') opts.verify = true
    else if (a === '--json') opts.json = true
    else if (a === '--framework') opts.framework = (argv[++i] || '').toLowerCase()
    else if (a === '--need') opts.needs.push(...(argv[++i] || '').split(','))
    else if (!a.startsWith('--')) opts.projectDir = a
  }
  return opts
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const opts = parseArgs(process.argv.slice(2))
  if (opts.verify) {
    const errs = validateOssRegistry()
    if (errs.length > 0) {
      console.error('OSS motion registry validation failed:')
      for (const e of errs) console.error('  ' + e)
      process.exit(1)
    }
    const reg = loadOssRegistry()
    console.log(`OSS motion registry valid (${reg.libraries.length} commercial-safe MIT/Apache-2.0 repos verified).`)
    process.exit(0)
  }

  const reg = loadOssRegistry()
  if (opts.list) {
    const byCat = new Map()
    for (const lib of reg.libraries) {
      for (const c of lib.categories) {
        if (!byCat.has(c)) byCat.set(c, [])
        byCat.get(c).push(`${lib.repo} (${lib.frameworks.join('/')})`)
      }
    }
    for (const [cat, items] of Array.from(byCat.entries()).sort()) {
      console.log(`${cat.padEnd(22)} ${items.join(' · ')}`)
    }
    process.exit(0)
  }

  const res = recommendLibraries(opts)
  if (opts.json) {
    console.log(JSON.stringify(res, null, 2))
    process.exit(0)
  }

  console.log(`Detected framework: ${res.framework}${res.needs.length ? ` | Needs: ${res.needs.join(', ')}` : ''}\n`)
  if (res.recommendations.length === 0) {
    console.log('No matching libraries found. Run `--list` to inspect all interaction categories.')
    process.exit(0)
  }
  for (const lib of res.recommendations) {
    const status = lib.alreadyInstalled ? '[INSTALLED]' : '[INSTALL]'
    console.log(`${status} ${lib.name} (${lib.repo} · ${lib.stars_verified.toLocaleString()}★ · ${lib.license})`)
    console.log(`  URL:     ${lib.github_url}  (${lib.homepage})`)
    console.log(`  Install: ${lib.install}`)
    if (lib.registry_cli) console.log(`  CLI:     ${lib.registry_cli}`)
    console.log(`  Best:    ${lib.best_for}`)
    console.log(`  Re-skin: ${lib.reskin_rule}`)
    console.log(`  Guard:   ${lib.guardrail}\n`)
  }
}
