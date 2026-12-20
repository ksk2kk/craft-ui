import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { auditSource, checkSkillIntegrity } from './audit-ui-craft.mjs'

const skillDir = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const repoRoot = resolve(skillDir, '../..')

describe('craft-ui deterministic checks', () => {
  it('catches multi-line CSS layout transitions, transition-all, mixed var/magic durations, rgb(), scale(0), ease-in, and nested hover', () => {
    const badCss = `
/* multi-line
   comment
   preserving lines */
html, body { overflow-x: hidden; }
.box {
  color: #123456;
  background: rgba(255, 0, 128, 0.5);
  transition:
    height 500ms ease-in,
    all 300ms;
  will-change: all;
}
.mixed { transition: opacity var(--ui-dur-fast), transform 999ms; }
.enter { transform: scale(0); }
.a:not(:disabled):active, .b:active { transform: scale(0.95); }
.card {
  &:hover { transform: translateY(-2px); animation: pop var(--ui-dur-fast); }
}
@keyframes pop { to { opacity: 1; } }
`
    const rules = new Set(auditSource('src/bad.css', badCss).map((v) => v.rule))
    assert.ok(rules.has('overflow-x-hidden-root'))
    assert.ok(rules.has('raw-hex-color'))
    assert.ok(rules.has('raw-rgb-color'))
    assert.ok(rules.has('transition-all'))
    assert.ok(rules.has('ease-in-on-ui'))
    assert.ok(rules.has('will-change-all'))
    assert.ok(rules.has('layout-prop-transition'))
    assert.ok(rules.has('raw-motion-duration'))
    assert.ok(rules.has('scale-zero-entrance'))
    assert.ok(rules.has('active-scale-no-disabled'))
    assert.ok(rules.has('ungated-hover-motion'))
    assert.ok(rules.has('keyframe-on-interactive'))
    assert.ok(rules.has('missing-reduced-motion'))
  })

  it('audits Vue SFC templates, scripts, motion-v rules, and AnimatePresence v-for wait traps', () => {
    const badVue = `
<script lang="ts">
export default { inheritAttrs: false }
</script>
<script setup lang="ts">
// comment mentioning ease-in and bounce: 0.4 must NOT false-positive
const spring = { type: 'spring', duration: 0.3, bounce: 0.25 }
</script>
<template>
  <div>
    <template #trigger><span>open</span></template>
    <div style='margin-top: 8px' class="transition-all scale-0 overflow-x-hidden hover:scale-105 active:scale-95">
      <motion.button :while-tap="{ scale: 0.96 }" />
      <motion.div :initial="n > 0 ? { opacity: 0, filter: 'blur(4px)' } : false" layout-id="card-1" :transition="{ type: 'spring', bounce: 0.3, ease: 'easeIn' }" />
      <AnimatePresence mode="wait">
        <motion.article v-for="x in list" :key="x.id" />
      </AnimatePresence>
    </div>
  </div>
</template>
`
    const rules = new Set(auditSource('src/Bad.vue', badVue).map((v) => v.rule))
    assert.ok(rules.has('inline-style'))
    assert.ok(rules.has('transition-all'))
    assert.ok(rules.has('scale-zero-entrance'))
    assert.ok(rules.has('overflow-x-hidden-root'))
    assert.ok(rules.has('ungated-hover-motion'))
    assert.ok(rules.has('active-scale-no-disabled'))
    assert.ok(rules.has('vue-motion-while-tap'))
    assert.ok(rules.has('layout-id-with-initial-exit'))
    assert.ok(rules.has('motion-bounce-nonzero'))
    assert.ok(rules.has('ease-in-on-ui'))
    assert.ok(rules.has('motion-blur-no-reduced-motion'))
    assert.ok(rules.has('animate-presence-wait'))
    assert.ok(rules.has('animate-presence-vfor-wait'))
  })

  it('audits React TSX/JSX motion props & Tailwind utilities while allowing dynamic MotionValue styles and valid whileTap', () => {
    const badReact = `
import { AnimatePresence, motion } from 'motion/react'
export function BadCard({ open }: { open: boolean }) {
  return (
    <div className="transition-all hover:scale-105 active:scale-95">
      <AnimatePresence mode="wait">
        {open && (
          <motion.div
            layoutId="hero"
            initial={{ opacity: 0, filter: 'blur(4px)' }}
            transition={{ type: 'spring', bounce: 0.35, ease: 'easeIn' }}
          />
        )}
      </AnimatePresence>
    </div>
  )
}
`
    const rules = new Set(auditSource('src/BadCard.tsx', badReact).map((v) => v.rule))
    assert.ok(rules.has('transition-all'))
    assert.ok(rules.has('ungated-hover-motion'))
    assert.ok(rules.has('active-scale-no-disabled'))
    assert.ok(rules.has('animate-presence-wait'))
    assert.ok(rules.has('layout-id-with-initial-exit'))
    assert.ok(rules.has('motion-blur-no-reduced-motion'))
    assert.ok(rules.has('motion-bounce-nonzero'))
    assert.ok(rules.has('ease-in-on-ui'))

    const goodReact = `
import { motion, useMotionValue } from 'motion/react'
export function GoodButton({ onClick }: { onClick: () => void }) {
  const x = useMotionValue(0)
  return (
    <motion.button
      type="button"
      style={{ x }}
      whileTap={{ scale: 0.96 }}
      transition={{ duration: 0.15, ease: [0.23, 1, 0.32, 1] }}
      onClick={onClick}
    >
      Save
    </motion.button>
  )
}
`
    assert.deepEqual(auditSource('src/GoodButton.tsx', goodReact), [])
  })

  it('supports default and custom token files, var() fallbacks, and craft-ui-ok opt-outs', () => {
    const okCss = `
/* multi-line
   header comment */
.panel {
  backdrop-filter: blur(12px);
  transition:
    border-top-color var(--ui-dur-fast, 150ms) var(--ui-ease-out, ease-out),
    border-bottom-color var(--ui-dur-fast) var(--ui-ease-out);
}
/* craft-ui-ok: measured accordion */
.acc { transition: height var(--ui-dur-base) var(--ui-ease-out); }
`
    assert.deepEqual(auditSource('src/ok.css', okCss), [])
    assert.deepEqual(
      auditSource('src/custom-palette.css', ':root { --brand: #1764ee; } .x { color: #1764ee; }', {
        tokenPatterns: ['custom-palette.css'],
      }),
      [],
    )
  })

  it('verifies EVERY css, vue, tsx, and jsx recipe block in references/*.md and templates/tokens.css passes with 0 violations', () => {
    const refDir = join(skillDir, 'references')
    const allViolations = []
    for (const name of readdirSync(refDir).filter((f) => f.endsWith('.md'))) {
      const md = readFileSync(join(refDir, name), 'utf8')
      let blockIdx = 0
      for (const m of md.matchAll(/```(css|vue|tsx|jsx)\n([\s\S]*?)```/g)) {
        blockIdx += 1
        const ext = m[1]
        const code = m[2]
        allViolations.push(...auditSource(`references/${name}#block${blockIdx}.${ext}`, code))
      }
    }
    const tokensCssPath = join(repoRoot, 'templates/tokens.css')
    if (existsSync(tokensCssPath)) {
      allViolations.push(...auditSource('templates/tokens.css', readFileSync(tokensCssPath, 'utf8')))
    }
    assert.deepEqual(allViolations, [])
  })

  it('catches nested JSON forbidden punctuation and passes skill integrity check', () => {
    const badJson = JSON.stringify({ ui: { nested: { label: '标题（选填）' } } })
    const hits = auditSource('configs/copy.json', badJson)
    assert.equal(hits.length, 1)
    assert.equal(hits[0].rule, 'ui-forbidden-punctuation')
    assert.deepEqual(checkSkillIntegrity(skillDir), [])
  })
})
