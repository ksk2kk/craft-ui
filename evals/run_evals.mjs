#!/usr/bin/env node
// Deterministic evaluation harness for craft-ui hooks, init-design-md scanner, OSS recommender, v0.2 linter, and manifests.
// Runs in isolated temp directories and reports exact PASS/FAIL/UNGRADED counts (never fabricates LLM grades).
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { auditSource, checkSkillIntegrity } from '../skills/craft-ui/scripts/audit-ui-craft.mjs'
import { renderDesignMarkdown, scanProjectDesignSystem } from '../skills/craft-ui/scripts/init-design-md.mjs'
import { recommendLibraries, validateOssRegistry } from '../skills/craft-ui/scripts/recommend-motion.mjs'

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const casesDoc = JSON.parse(readFileSync(join(repoRoot, 'evals/cases.json'), 'utf8'))

function runHookSubprocess(payload) {
  const out = execFileSync('node', [join(repoRoot, 'hooks/post_edit_audit.mjs')], {
    input: JSON.stringify(payload),
    encoding: 'utf8',
  })
  return JSON.parse(out.trim())
}

const runners = {
  post_edit_hook_antigravity() {
    const dir = mkdtempSync(join(tmpdir(), 'craft-ui-eval-'))
    try {
      const badFile = join(dir, 'Card.css')
      writeFileSync(badFile, '.btn { color: #ff00aa; transition: all 300ms ease-in; }\n')
      const res = runHookSubprocess({
        cwd: dir,
        toolCall: { name: 'edit_file', args: { Path: badFile } },
      })
      assert.ok(typeof res.overwriteResult === 'string' && res.overwriteResult.includes('raw-hex-color'))
      assert.ok(res.overwriteResult.includes('transition-all'))
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  },

  post_edit_hook_claude() {
    const dir = mkdtempSync(join(tmpdir(), 'craft-ui-eval-'))
    try {
      const badFile = join(dir, 'Hero.tsx')
      writeFileSync(
        badFile,
        `export function Hero() { return <button className="p-[13px] transition-all"><svg /></button> }\n`,
      )
      const res = runHookSubprocess({
        cwd: dir,
        tool_name: 'Edit',
        tool_input: { file_path: badFile },
      })
      assert.equal(res.decision, 'block')
      assert.ok(res.hookSpecificOutput?.additionalContext?.includes('tailwind-arbitrary-magic'))
      assert.ok(res.hookSpecificOutput?.additionalContext?.includes('button-missing-type'))
      assert.ok(res.hookSpecificOutput?.additionalContext?.includes('icon-button-no-label'))
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  },

  post_edit_hook_clean() {
    const dir = mkdtempSync(join(tmpdir(), 'craft-ui-eval-'))
    try {
      const okFile = join(dir, 'Clean.tsx')
      writeFileSync(okFile, `export function Clean() { return <button type="button" aria-label="Close"><svg /></button> }\n`)
      const res = runHookSubprocess({
        cwd: dir,
        toolCall: { name: 'edit_file', args: { Path: okFile } },
      })
      assert.deepEqual(res, {})
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  },

  init_design_md_scan() {
    const dir = mkdtempSync(join(tmpdir(), 'craft-ui-scan-'))
    try {
      mkdirSync(join(dir, 'src/components'), { recursive: true })
      writeFileSync(
        join(dir, 'package.json'),
        JSON.stringify({ dependencies: { react: '^19.0.0', motion: '^12.0.0', vaul: '^1.1.0' } }),
      )
      writeFileSync(
        join(dir, 'src/tokens.css'),
        ':root { --brand: #1764ee; --dur-fast: 150ms; --ease-out: cubic-bezier(0.23, 1, 0.32, 1); }\n@media (prefers-color-scheme: dark) { :root { --brand: #5294ff; } }\n',
      )
      writeFileSync(join(dir, 'src/components/ActionSheet.tsx'), 'export function ActionSheet() { return null }\n')
      const scan = scanProjectDesignSystem(dir)
      const md = renderDesignMarkdown(scan)
      assert.ok(md.includes('`motion`'))
      assert.ok(md.includes('`vaul`'))
      assert.ok(md.includes('`--brand`'))
      assert.ok(md.includes('`src/components/ActionSheet.tsx`'))
      assert.ok(md.includes('prefers-color-scheme: dark'))
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  },

  linter_v02_rules() {
    const badTsx = `
export function Slop() {
  return (
    <div className="p-[13px] text-[#112233] z-[9999]">
      <button><svg viewBox="0 0 16 16" /></button>
    </div>
  )
}
`
    const tsxRules = new Set(auditSource('src/Slop.tsx', badTsx).map((v) => v.rule))
    assert.ok(tsxRules.has('tailwind-arbitrary-magic'))
    assert.ok(tsxRules.has('z-index-chaos'))
    assert.ok(tsxRules.has('button-missing-type'))
    assert.ok(tsxRules.has('icon-button-no-label'))

    const badCss = `@keyframes grow { from { height: 0; } to { height: 100px; } }\n.modal { z-index: 99999; }\n`
    const cssRules = new Set(auditSource('src/slop.css', badCss).map((v) => v.rule))
    assert.ok(cssRules.has('non-composited-keyframe'))
    assert.ok(cssRules.has('z-index-chaos'))
  },

  recommend_oss_motion_stack() {
    assert.deepEqual(validateOssRegistry(), [])
    const dir = mkdtempSync(join(tmpdir(), 'craft-ui-rec-'))
    try {
      writeFileSync(join(dir, 'package.json'), JSON.stringify({ dependencies: { vue: '^3.5.0', 'motion-v': '^2.0.0' } }))
      const vueOut = recommendLibraries({ projectDir: dir, needs: ['drawer', 'toast', 'animated-blocks', 'odometer'] })
      assert.equal(vueOut.framework, 'vue')
      const repos = new Set(vueOut.recommendations.map((r) => r.repo))
      assert.ok(repos.has('unovue/vaul-vue'))
      assert.ok(repos.has('xiaoluoboding/vue-sonner'))
      assert.ok(repos.has('unovue/inspira-ui'))
      assert.ok(repos.has('barvian/number-flow'))
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  },

  manifests_and_skill_integrity() {
    const ver = readFileSync(join(repoRoot, 'VERSION'), 'utf8').trim()
    for (const p of [
      'package.json',
      'plugin.json',
      '.antigravity-plugin/plugin.json',
      '.claude-plugin/plugin.json',
      '.cursor-plugin/plugin.json',
    ]) {
      const parsed = JSON.parse(readFileSync(join(repoRoot, p), 'utf8'))
      assert.equal(parsed.version, ver, `${p} version mismatch`)
    }
    assert.deepEqual(checkSkillIntegrity(join(repoRoot, 'skills/craft-ui')), [])
  },
}

let passed = 0
let failed = 0
let ungraded = 0

for (const c of casesDoc.cases) {
  if (c.category !== 'deterministic') {
    ungraded += 1
    console.log(`UNGRADED  ${c.id} (${c.category} — requires live LLM harness)`)
    continue
  }
  const fn = runners[c.check]
  if (!fn) {
    failed += 1
    console.error(`FAIL      ${c.id} — unknown check ${c.check}`)
    continue
  }
  try {
    fn()
    passed += 1
    console.log(`PASS      ${c.id}`)
  } catch (err) {
    failed += 1
    console.error(`FAIL      ${c.id}: ${(err).message}`)
  }
}

console.log(`\nEval summary: ${passed} passed, ${failed} failed, ${ungraded} ungraded (LLM-only)`)
if (failed > 0) process.exit(1)
