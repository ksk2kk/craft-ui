#!/usr/bin/env node
// Scans an existing frontend repository (React, Vue, Tailwind, CSS) and drafts a real DESIGN.md contract
// from its installed dependencies, CSS custom properties, motion tokens, fonts, and component registry.
// Zero external dependencies; prints Markdown to stdout or writes via --out <path>.
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { basename, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const SKIP_DIRS = new Set(['node_modules', 'dist', 'build', '.git', '.next', '.nuxt', '.output', 'coverage', 'target'])
const KNOWN_UI_LIBS = [
  'react',
  'vue',
  'tailwindcss',
  'motion',
  'motion-v',
  'framer-motion',
  'reka-ui',
  '@radix-ui/react-dialog',
  '@radix-ui/react-popover',
  '@base-ui-components/react',
  'vaul',
  'sonner',
  'vue-sonner',
  'lenis',
  '@dnd-kit/core',
  '@number-flow/react',
  '@number-flow/vue',
  'lucide-react',
  '@lucide/vue',
  'playwright',
]

function walkFiles(dir, maxDepth = 5, depth = 0, out = []) {
  if (depth > maxDepth || !existsSync(dir)) return out
  for (const ent of readdirSync(dir, { withFileTypes: true })) {
    if (SKIP_DIRS.has(ent.name)) continue
    const p = join(dir, ent.name)
    if (ent.isDirectory()) walkFiles(p, maxDepth, depth + 1, out)
    else out.push(p)
  }
  return out
}

export function scanProjectDesignSystem(rootDir) {
  const absRoot = resolve(rootDir)
  const files = walkFiles(absRoot)

  const pkgFiles = files.filter((f) => basename(f) === 'package.json')
  const deps = new Map()
  for (const pf of pkgFiles) {
    try {
      const pkg = JSON.parse(readFileSync(pf, 'utf8'))
      for (const sec of ['dependencies', 'devDependencies']) {
        const obj = pkg[sec]
        if (!obj || typeof obj !== 'object') continue
        for (const [k, v] of Object.entries(obj)) {
          if (KNOWN_UI_LIBS.includes(k) || k.startsWith('@radix-ui/')) {
            deps.set(k, String(v))
          }
        }
      }
    } catch {
      // ignore malformed package.json
    }
  }

  const cssFiles = files.filter((f) => /\.(?:css|scss)$/.test(f))
  const tokenFiles = []
  const colorVars = new Map()
  const motionVars = new Map()
  const radiusVars = new Map()
  const fontVars = new Map()
  const darkDetected = { media: false, attr: false }

  for (const cf of cssFiles) {
    const raw = readFileSync(cf, 'utf8')
    const rel = relative(absRoot, cf)
    if (/@media\s*\(\s*prefers-color-scheme\s*:\s*dark\s*\)/.test(raw)) darkDetected.media = true
    if (/\[data-theme\s*=\s*["']dark["']\]|\.dark\b/.test(raw)) darkDetected.attr = true

    const decls = Array.from(raw.matchAll(/(--[a-zA-Z0-9_-]+)\s*:\s*([^;\n}]+)/g))
    if (decls.length >= 6 || /(?:tokens|theme|variables)\.s?css$/i.test(rel)) {
      tokenFiles.push(rel)
    }
    for (const m of decls) {
      const name = m[1]
      const val = m[2].trim()
      if (/dur|ease|motion|spring|transition/i.test(name) || /cubic-bezier|^\d+(?:\.\d+)?m?s$/.test(val)) {
        if (!motionVars.has(name)) motionVars.set(name, val)
      } else if (/font/i.test(name)) {
        if (!fontVars.has(name)) fontVars.set(name, val)
      } else if (/radius/i.test(name)) {
        if (!radiusVars.has(name)) radiusVars.set(name, val)
      } else if (/#[0-9a-fA-F]{3,8}|rgba?\(|oklch\(|hsl\(|color-mix\(/i.test(val)) {
        if (!colorVars.has(name)) colorVars.set(name, val)
      }
    }
  }

  const componentFiles = files
    .filter((f) => /(?:components|ui)\//.test(f) && /\.(?:vue|tsx|jsx)$/.test(f))
    .map((f) => relative(absRoot, f))
    .slice(0, 30)

  return {
    projectName: basename(absRoot),
    deps: Object.fromEntries(Array.from(deps.entries()).sort()),
    tokenFiles: tokenFiles.slice(0, 12),
    colorVars: Array.from(colorVars.entries()).slice(0, 24),
    motionVars: Array.from(motionVars.entries()).slice(0, 16),
    radiusVars: Array.from(radiusVars.entries()).slice(0, 10),
    fontVars: Array.from(fontVars.entries()).slice(0, 8),
    darkDetected,
    componentFiles,
  }
}

export function renderDesignMarkdown(scan) {
  const depLines =
    Object.keys(scan.deps).length > 0
      ? Object.entries(scan.deps)
          .map(([k, v]) => `- \`${k}\`: \`${v}\``)
          .join('\n')
      : '- _(No recognized UI or motion libraries detected in package.json)_'

  const tokenFileLines =
    scan.tokenFiles.length > 0
      ? scan.tokenFiles.map((f) => `- \`${f}\``).join('\n')
      : '- _(None found — copy `templates/tokens.css` from craft-ui to establish a single token owner)_'

  const colorRows =
    scan.colorVars.length > 0
      ? scan.colorVars.map(([k, v]) => `| \`${k}\` | \`${v}\` |`).join('\n')
      : '| _(add semantic color tokens)_ | _(light + dark pair)_ |'

  const motionYaml =
    scan.motionVars.length > 0
      ? scan.motionVars.map(([k, v]) => `  ${k.replace(/^--/, '')}: ${v}`).join('\n')
      : [
          '  dur-instant: 110ms',
          '  dur-fast: 150ms',
          '  dur-base: 240ms',
          '  dur-slow: 360ms',
          '  ease-out: cubic-bezier(0.23, 1, 0.32, 1)',
          '  ease-drawer: cubic-bezier(0.32, 0.72, 0, 1)',
        ].join('\n')

  const fontLines =
    scan.fontVars.length > 0
      ? scan.fontVars.map(([k, v]) => `- \`${k}\`: \`${v}\``).join('\n')
      : '- _(Define `--font-sans` and `--font-mono` in your root token stylesheet)_'

  const compLines =
    scan.componentFiles.length > 0
      ? scan.componentFiles.map((f) => `- \`${f}\``).join('\n')
      : '- _(No shared component directory detected yet)_'

  const darkModeNote =
    scan.darkDetected.media || scan.darkDetected.attr
      ? `Detected: ${[scan.darkDetected.media && '`prefers-color-scheme: dark`', scan.darkDetected.attr && '`.dark` / `[data-theme="dark"]`'].filter(Boolean).join(' + ')}`
      : 'Not detected yet — define light & dark token pairs before shipping.'

  return `# DESIGN.md — ${scan.projectName} Design & Motion Contract

> Auto-extracted by \`craft-ui init-design-md.mjs\`. Review and lock semantic intent before editing UI.

## 1. Detected Stack & Primitives

${depLines}

## 2. Token Owners (Single Source of Truth)

${tokenFileLines}

- **Dark mode strategy**: ${darkModeNote}

## 3. Typography & Radii

${fontLines}

${scan.radiusVars.length > 0 ? scan.radiusVars.map(([k, v]) => `- \`${k}\`: \`${v}\``).join('\n') : '- _(Define surface & control radius tokens)_'}

## 4. Extracted Color Tokens (Sample)

| Token | Value |
| --- | --- |
${colorRows}

## 5. Motion Tokens

\`\`\`yaml
tokens:
${motionYaml}
springs:
  default: { type: spring, duration: 0.4, bounce: 0 }
  snappy: { type: spring, duration: 0.3, bounce: 0 }
  flick-release: { type: spring, duration: 0.38, bounce: 0.16 }
\`\`\`

## 6. Reusable Components (Reuse Before Hand-Rolling)

${compLines}

## 7. Non-Negotiable Craft Guardrails

1. Feature stylesheets use semantic \`var(--*)\` tokens only; raw \`#hex\`, \`rgb()\`, magic \`ms\`, and \`cubic-bezier()\` belong strictly in the token files above.
2. Every interactive control implements all 8 states (\`default\`, \`hover\`, \`focus-visible\`, \`active\`, \`disabled\`, \`loading\`, \`error\`, \`success\`).
3. Gate hover motion inside \`@media (hover: hover) and (pointer: fine)\`; exclude \`:disabled\` from \`:active\` press scale; add explicit \`type="button"\` and icon \`aria-label\`.
4. Verify Desktop Light/Dark (\`1280×800\`), Mobile Reduced-Motion (\`390×844\`), WCAG contrast, and \`0.1x\` slow-mo + interruption before sign-off.
`
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2)
  let targetDir = process.cwd()
  let outFile = ''
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--out') outFile = args[++i] || ''
    else if (!args[i].startsWith('--')) targetDir = args[i]
  }
  const scan = scanProjectDesignSystem(targetDir)
  const md = renderDesignMarkdown(scan)
  if (outFile) {
    writeFileSync(resolve(outFile), md, 'utf8')
    console.log(`Generated ${outFile} (${scan.colorVars.length} colors, ${scan.motionVars.length} motion tokens, ${scan.componentFiles.length} components).`)
  } else {
    process.stdout.write(md)
  }
}
