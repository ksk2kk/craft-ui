#!/usr/bin/env node
// Universal zero-dependency deterministic UI, design-system, a11y & motion linter (v0.2.0).
// Supports CSS, SCSS, HTML, Vue 3 (reka-ui / motion-v), React TSX/JSX (Radix / motion), and optional JSON UI copy.
// Exits 1 on craft violations, 2 on invalid CLI usage or missing paths.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { dirname, join, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const DEFAULT_TOKEN_OWNER_RE = /(?:^|\/)(?:(?:design-)?tokens|theme|variables)\.s?css$/i
const HEX_RE = /#[0-9a-fA-F]{3,8}\b/g
const RGB_RE = /\brgba?\s*\([^)]*\)/g
const INLINE_STYLE_RE = /(?<!:)\bstyle\s*=\s*(?:"[^"]+"|'[^']+')/g
const RAW_BEZIER_RE = /cubic-bezier\([^)]*\)/g
const SCALE_ZERO_RE = /\bscale\(\s*0(?:\.0+)?\s*\)|\bscale\s*:\s*0(?:\.0+)?\s*[;}]/g
const EASE_IN_UI_RE = /(?<![a-zA-Z0-9_-])ease-in(?!-out)(?![a-zA-Z0-9_-])|['"]easeIn['"]/g
const WILL_CHANGE_ALL_RE = /\bwill-change\s*:\s*all\b/g
const LAYOUT_PROP_NAME_RE = /(?<![a-zA-Z0-9_-])(?:top|left|right|bottom|margin|padding|width|height)(?![a-zA-Z0-9_-])/
const OVERFLOW_HIDDEN_ROOT_RE = /(?:^|[,\s])(?:html|body)\b[^{]*\{[^}]*overflow-x\s*:\s*hidden/g
const UI_FORBIDDEN_PUNCT_RE = /[（）()「」“”]/
const TW_ARBITRARY_MAGIC_RE =
  /\b(?:p|px|py|pt|pr|pb|pl|m|mx|my|mt|mr|mb|ml|gap|space-x|space-y|rounded|duration|delay|text|bg|border|z)-\[(?!var\(|calc\(|min\(|max\(|clamp\()([^\]]+)\]/g
const ABSURD_Z_CSS_RE = /\bz-index\s*:\s*(\d{4,})\b/g

function lineOf(text, index) {
  return text.slice(0, index).split('\n').length
}

// Preserves newline count so reported line numbers and inline opt-outs stay exact.
function maskMatch(m) {
  return m.replace(/[^\n]/g, ' ')
}

function stripCssComments(css) {
  return css.replace(/\/\*[\s\S]*?\*\//g, maskMatch)
}

function stripHtmlComments(html) {
  return html.replace(/<!--[\s\S]*?-->/g, maskMatch)
}

function stripJsComments(code) {
  return code
    .replace(/\/\*[\s\S]*?\*\//g, maskMatch)
    .replace(/(^|[^:\\])\/\/[^\n]*/g, (m, p1) => p1 + ' '.repeat(m.length - p1.length))
}

function escapeRegExp(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function lineHasOptOut(rawLines, lineNum, markerRe) {
  const cur = rawLines[lineNum - 1] || ''
  const prev = rawLines[lineNum - 2] || ''
  return markerRe.test(cur) || markerRe.test(prev)
}

function extractRootTemplate(raw) {
  const open = raw.match(/<template\b[^>]*>/)
  if (!open) return null
  const start = open.index + open[0].length
  const closeIdx = raw.lastIndexOf('</template>')
  if (closeIdx <= start) return null
  return { content: raw.slice(start, closeIdx), offset: start }
}

// Quote-and-brace-aware opening tag scanner for Vue templates, HTML, and React JSX/TSX.
function scanOpeningTags(source, tagNameRe, trackBraces = false) {
  const results = []
  let i = 0
  while (i < source.length) {
    const lt = source.indexOf('<', i)
    if (lt < 0) break
    const head = source.slice(lt + 1, lt + 48)
    const nameMatch = head.match(/^([A-Za-z][A-Za-z0-9._-]*)(?=[\s/>])/)
    if (!nameMatch || !tagNameRe.test(nameMatch[1])) {
      i = lt + 1
      continue
    }
    let j = lt + 1 + nameMatch[1].length
    let quote = ''
    let braceDepth = 0
    while (j < source.length) {
      const ch = source[j]
      if (quote) {
        if (ch === '\\') j += 1
        else if (ch === quote) quote = ''
      } else {
        if (ch === '"' || ch === "'" || ch === '`') quote = ch
        else if (trackBraces && ch === '{') braceDepth += 1
        else if (trackBraces && ch === '}' && braceDepth > 0) braceDepth -= 1
        else if (ch === '>' && braceDepth === 0) break
      }
      j += 1
    }
    if (j < source.length) {
      results.push({ tagName: nameMatch[1], text: source.slice(lt, j + 1), index: lt, end: j + 1 })
      i = j + 1
    } else {
      break
    }
  }
  return results
}

function isTokenOwnerFile(rel, extraTokenPatterns = []) {
  const normalized = rel.split(sep).join('/')
  if (DEFAULT_TOKEN_OWNER_RE.test(normalized)) return true
  return extraTokenPatterns.some((pat) => {
    if (pat instanceof RegExp) return pat.test(normalized)
    return normalized.includes(String(pat))
  })
}

export function auditSource(rel, raw, options = {}) {
  const violations = []
  const rawLines = raw.split('\n')
  const isTokenOwner = isTokenOwnerFile(rel, options.tokenPatterns || [])
  const optOutMarker = options.optOutMarker || 'craft-ui-ok'
  const markerRe = new RegExp(`\\b${escapeRegExp(optOutMarker)}\\b`)

  const add = (line, rule, detail) => {
    if (lineHasOptOut(rawLines, line, markerRe)) return
    violations.push({ file: rel, line, rule, detail })
  }

  if (rel.endsWith('.vue')) {
    auditVueTemplate(raw, add)
    auditScriptMotion(raw, true, add)
    for (const block of raw.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/g)) {
      const startLine = lineOf(raw, block.index + block[0].indexOf(block[1]))
      auditCss(block[1], startLine, isTokenOwner, add)
    }
  } else if (rel.endsWith('.tsx') || rel.endsWith('.jsx')) {
    auditReactJsx(raw, add)
  } else if (rel.endsWith('.html')) {
    const cleanHtml = stripHtmlComments(raw)
    auditMarkupUtilities(cleanHtml, raw, 0, add, true)
    auditButtonAccessibility(cleanHtml, raw, 0, false, add)
    for (const block of raw.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/g)) {
      const startLine = lineOf(raw, block.index + block[0].indexOf(block[1]))
      auditCss(block[1], startLine, isTokenOwner, add)
    }
  } else if (rel.endsWith('.css') || rel.endsWith('.scss')) {
    auditCss(raw, 1, isTokenOwner, add)
  } else if (rel.endsWith('.json')) {
    auditJsonCopy(raw, add)
  }

  return violations
}

function isSuspiciousTailwindArbitrary(fullMatch, inner) {
  const val = inner.trim()
  if (/^#(?:[0-9a-fA-F]{3,8})$/.test(val) || /^rgba?\(/i.test(val)) return true
  if (fullMatch.startsWith('z-') && /^\d{4,}$/.test(val)) return true
  if (/^(?:p|px|py|pt|pr|pb|pl|m|mx|my|mt|mr|mb|ml|gap|space-[xy]|rounded)-/.test(fullMatch)) {
    return /^\d+(?:\.\d+)?px$/.test(val)
  }
  if (/^(?:duration|delay)-/.test(fullMatch)) {
    return /^\d+(?:\.\d+)?m?s$/.test(val)
  }
  return false
}

function auditMarkupUtilities(cleanMarkup, raw, offset, add, checkStaticInlineStyle) {
  if (checkStaticInlineStyle) {
    for (const m of cleanMarkup.matchAll(INLINE_STYLE_RE)) {
      add(lineOf(raw, offset + m.index), 'inline-style', m[0].slice(0, 64))
    }
  }
  for (const m of cleanMarkup.matchAll(/\btransition-all\b/g)) {
    add(lineOf(raw, offset + m.index), 'transition-all', 'Replace transition-all with explicit properties')
  }
  for (const m of cleanMarkup.matchAll(/\bscale-0\b/g)) {
    add(lineOf(raw, offset + m.index), 'scale-zero-entrance', 'Avoid scale-0 on UI containers (use 0.96-0.98 or 0.25 for icons)')
  }
  for (const m of cleanMarkup.matchAll(/\boverflow-x-hidden\b/g)) {
    add(lineOf(raw, offset + m.index), 'overflow-x-hidden-root', 'Prefer overflow-x-clip so position: sticky never breaks')
  }
  for (const m of cleanMarkup.matchAll(/\b(?:hover:scale-|hover:translate-)[a-zA-Z0-9_[\].%-]+/g)) {
    const before = cleanMarkup.slice(Math.max(0, m.index - 24), m.index)
    if (!/pointer-fine:|hover-hover:/.test(before)) {
      add(lineOf(raw, offset + m.index), 'ungated-hover-motion', `${m[0]} fires phantom hover on touch; gate behind @media (hover: hover)`)
    }
  }
  for (const m of cleanMarkup.matchAll(/(?<![a-z-:])active:scale-[^\s"'`]+/g)) {
    const before = cleanMarkup.slice(Math.max(0, m.index - 24), m.index)
    if (!/(?:enabled:|not-disabled:)$/.test(before)) {
      add(lineOf(raw, offset + m.index), 'active-scale-no-disabled', `${m[0]} must exclude disabled state`)
    }
  }
  for (const m of cleanMarkup.matchAll(TW_ARBITRARY_MAGIC_RE)) {
    if (isSuspiciousTailwindArbitrary(m[0], m[1])) {
      const rule = m[0].startsWith('z-') ? 'z-index-chaos' : 'tailwind-arbitrary-magic'
      add(lineOf(raw, offset + m.index), rule, `${m[0]} bypasses design tokens; use scale or var(--*)`)
    }
  }
}

// Checks native <button> / <motion.button> for explicit type= and accessible labels on icon-only buttons.
function auditButtonAccessibility(cleanMarkup, raw, offset, trackBraces, add) {
  for (const tag of scanOpeningTags(cleanMarkup, /^(?:button|motion\.button)$/, trackBraces)) {
    const ln = lineOf(raw, offset + tag.index)
    const hasType = /\b:?type\s*=/.test(tag.text) || /\.\.\.props\b/.test(tag.text)
    if (!hasType) {
      add(ln, 'button-missing-type', `<${tag.tagName}> missing explicit type="button" | "submit" | "reset"`)
    }
    if (tag.text.endsWith('/>')) continue
    const closeToken = `</${tag.tagName}>`
    const closeIdx = cleanMarkup.indexOf(closeToken, tag.end)
    if (closeIdx < 0) continue
    const inner = cleanMarkup.slice(tag.end, closeIdx).trim()
    if (!inner) continue
    // Detect icon-only buttons: contains <svg> or PascalCase icon tag, and zero text/expressions outside tags.
    const hasIcon = /<(?:svg|[A-Z][A-Za-z0-9]*(?:Icon)?)\b/.test(inner)
    const textOnly = inner
      .replace(/<svg\b[\s\S]*?<\/svg>/gi, '')
      .replace(/<[^>]+>/g, '')
      .trim()
    const hasAccessibleName = /\b:?aria-label(?:ledby)?\s*=|\b:?title\s*=/.test(tag.text)
    const hasSlot = /<slot\b|\{children\}/.test(inner)
    if (hasIcon && !textOnly && !hasSlot && !hasAccessibleName) {
      add(ln, 'icon-button-no-label', `Icon-only <${tag.tagName}> requires aria-label or title for screen readers`)
    }
  }
}

function auditMotionTags(cleanMarkup, raw, offset, isVue, add) {
  const hasUseReducedMotion = /\buseReducedMotion\b/.test(raw)

  for (const tag of scanOpeningTags(cleanMarkup, /^(?:motion\.[A-Za-z0-9_-]+|Motion)$/, !isVue)) {
    const ln = lineOf(raw, offset + tag.index)
    if (/\blayout-?id\b|\blayoutId\b/.test(tag.text) && /(?:^|\s):?(?:initial|exit)=/.test(tag.text)) {
      add(ln, 'layout-id-with-initial-exit', 'Remove initial/exit from shared layoutId element so flight does not conflict')
    }
    const tagHasDrag = /(?:^|\s):?(?:drag|on-drag-end|onDragEnd|@drag-end|@dragEnd)\b/.test(tag.text)
    for (const bm of tag.text.matchAll(/\bbounce\s*:\s*([0-9]*\.?[0-9]+)/g)) {
      if (Number(bm[1]) > 0 && !tagHasDrag) {
        add(ln, 'motion-bounce-nonzero', `bounce: ${bm[1]} on non-drag <${tag.tagName}> (keep bounce: 0)`)
      }
    }
    for (const em of tag.text.matchAll(EASE_IN_UI_RE)) {
      add(ln, 'ease-in-on-ui', `${em[0]} on <${tag.tagName}> feels sluggish; use ease-out`)
    }
    if (/\bblur\(\s*[1-9]/.test(tag.text) && !hasUseReducedMotion) {
      add(ln, 'motion-blur-no-reduced-motion', 'Motion blur animation requires branching on useReducedMotion() (MotionConfig does not disable blur)')
    }
  }

  for (const ap of scanOpeningTags(cleanMarkup, /^AnimatePresence$/, !isVue)) {
    const ln = lineOf(raw, offset + ap.index)
    const isWait = /\bmode\s*=\s*["']wait["']/.test(ap.text)
    if (isWait) {
      add(ln, 'animate-presence-wait', 'AnimatePresence mode="wait" stalls quick swaps; prefer mode="popLayout"')
    }
    if (isVue && isWait) {
      const closeIdx = cleanMarkup.indexOf('</AnimatePresence>', ap.end)
      if (closeIdx > ap.index && /\bv-for\s*=/.test(cleanMarkup.slice(ap.end, closeIdx))) {
        add(ln, 'animate-presence-vfor-wait', '<AnimatePresence mode="wait"> cannot wrap v-for in motion-v; use mode="popLayout"')
      }
    }
  }
}

function auditVueTemplate(raw, add) {
  const root = extractRootTemplate(raw)
  if (!root) return
  const tpl = stripHtmlComments(root.content)
  auditMarkupUtilities(tpl, raw, root.offset, add, true)
  auditButtonAccessibility(tpl, raw, root.offset, false, add)
  for (const m of tpl.matchAll(/:?while-?tap\b|\bwhileTap\b/g)) {
    add(lineOf(raw, root.offset + m.index), 'vue-motion-while-tap', 'Use :while-press (whilePress) in Vue motion-v, not whileTap')
  }
  auditMotionTags(tpl, raw, root.offset, true, add)
}

function auditReactJsx(raw, add) {
  const clean = stripJsComments(raw)
  auditMarkupUtilities(clean, raw, 0, add, false)
  auditButtonAccessibility(clean, raw, 0, true, add)
  auditMotionTags(clean, raw, 0, false, add)
  auditScriptMotion(raw, false, add)
}

function auditScriptMotion(raw, isVue, add) {
  const hasDrag = /(?:^|\s):?(?:drag|on-drag-end|onDragEnd|@drag-end|@dragEnd)\b/.test(raw)
  const blocks = isVue
    ? Array.from(raw.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g)).map((m) => ({
        code: stripJsComments(m[1]),
        offset: m.index + m[0].indexOf(m[1]),
      }))
    : [{ code: stripJsComments(raw), offset: 0 }]

  for (const { code, offset } of blocks) {
    const motionTagSpans = isVue
      ? []
      : scanOpeningTags(code, /^(?:motion\.[A-Za-z0-9_-]+|Motion)$/, true).map((t) => [t.index, t.end])
    const insideMotionTag = (idx) => motionTagSpans.some(([s, e]) => idx >= s && idx < e)

    for (const m of code.matchAll(/\bbounce\s*:\s*([0-9]*\.?[0-9]+)/g)) {
      if (insideMotionTag(m.index)) continue
      if (Number(m[1]) > 0 && !hasDrag) {
        add(lineOf(raw, offset + m.index), 'motion-bounce-nonzero', `bounce: ${m[1]} (keep bounce: 0 on non-drag UI)`)
      }
    }
    for (const m of code.matchAll(EASE_IN_UI_RE)) {
      if (insideMotionTag(m.index)) continue
      add(lineOf(raw, offset + m.index), 'ease-in-on-ui', `${m[0]} feels sluggish on UI; use ease-out`)
    }
  }
}

function splitTopLevelCommas(str) {
  const out = []
  let depth = 0
  let start = 0
  for (let i = 0; i < str.length; i++) {
    const ch = str[i]
    if (ch === '(') depth += 1
    else if (ch === ')' && depth > 0) depth -= 1
    else if (ch === ',' && depth === 0) {
      out.push(str.slice(start, i))
      start = i + 1
    }
  }
  out.push(str.slice(start))
  return out
}

function stripVarCalls(str) {
  let prev = ''
  let cur = str
  while (cur !== prev) {
    prev = cur
    cur = cur.replace(/var\([^()]*\)/g, '')
  }
  return cur
}

function auditKeyframeBlocks(clean, startLine, add) {
  const kfRe = /@keyframes\s+[A-Za-z0-9_-]+\s*\{/g
  for (const km of clean.matchAll(kfRe)) {
    let depth = 1
    let j = km.index + km[0].length
    while (j < clean.length && depth > 0) {
      if (clean[j] === '{') depth += 1
      else if (clean[j] === '}') depth -= 1
      j += 1
    }
    const body = clean.slice(km.index + km[0].length, j - 1)
    for (const lm of body.matchAll(/(?<![a-zA-Z0-9_-])(width|height|top|left|right|bottom|margin|padding)\s*:/g)) {
      add(
        startLine + lineOf(clean, km.index + km[0].length + lm.index) - 1,
        'non-composited-keyframe',
        `@keyframes animates layout property "${lm[1]}"; use transform/opacity/clip-path`,
      )
    }
  }
}

function auditCss(cssText, startLine, isTokenOwner, add) {
  const clean = stripCssComments(cssText)
  const lines = clean.split('\n')

  for (const m of clean.matchAll(OVERFLOW_HIDDEN_ROOT_RE)) {
    add(startLine + lineOf(clean, m.index) - 1, 'overflow-x-hidden-root', 'Use overflow-x: clip on html/body so sticky works')
  }
  for (const m of clean.matchAll(ABSURD_Z_CSS_RE)) {
    add(startLine + lineOf(clean, m.index) - 1, 'z-index-chaos', `z-index: ${m[1]} escalates layer wars; use a structured token scale`)
  }
  auditKeyframeBlocks(clean, startLine, add)

  for (const dm of clean.matchAll(/\b(transition|transition-property|animation|animation-name)\s*:\s*([^;{}]+)[;}]/g)) {
    const prop = dm[1]
    const val = dm[2]
    const declLine = startLine + lineOf(clean, dm.index) - 1
    if (prop.startsWith('transition')) {
      for (const seg of splitTopLevelCommas(val)) {
        const s = seg.trim()
        if (!s || s === 'none') continue
        const noVar = stripVarCalls(s)
        if (/\ball\b/.test(noVar)) {
          add(declLine, 'transition-all', `transition: ${s.slice(0, 60)} (name explicit properties)`)
        }
        if (LAYOUT_PROP_NAME_RE.test(noVar)) {
          add(declLine, 'layout-prop-transition', `${prop}: ${s.slice(0, 68)} (prefer transform/opacity/clip-path/grid-template-rows)`)
        }
        if (!isTokenOwner) {
          for (const tm of noVar.matchAll(/\b(\d+(?:\.\d+)?)(m?s)\b/g)) {
            const num = Number(tm[1])
            if (num > 0 && tm[0] !== '0.01ms') {
              add(declLine, 'raw-motion-duration', `${prop}: ${s.slice(0, 68)} (use a duration CSS custom property)`)
              break
            }
          }
        }
      }
    } else if (prop === 'animation' && !isTokenOwner) {
      for (const seg of splitTopLevelCommas(val)) {
        const s = seg.trim()
        if (!s || s === 'none') continue
        const noVar = stripVarCalls(s)
        for (const tm of noVar.matchAll(/\b(\d+(?:\.\d+)?)(m?s)\b/g)) {
          const num = Number(tm[1])
          if (num > 0 && tm[0] !== '0.01ms') {
            add(declLine, 'raw-motion-duration', `animation: ${s.slice(0, 68)} (use a duration CSS custom property)`)
            break
          }
        }
      }
    }
  }

  let inHoverMedia = false
  let hoverMediaDepth = 0
  let inRule = false
  let curSelector = ''
  let pendingSelector = ''
  let ruleBraceDepth = 0

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    const trimmed = line.trim()
    const ln = startLine + i
    const isCustomPropDecl = /^--[\w-]+\s*:/.test(trimmed)

    if (/@media\b[^{]*hover\s*:\s*hover/.test(trimmed)) {
      inHoverMedia = true
      hoverMediaDepth = 0
    }
    const opens = (line.match(/\{/g) || []).length
    const closes = (line.match(/\}/g) || []).length

    let ruleActiveOnLine = inRule
    let bodyOnLine = trimmed

    if (!inRule && !trimmed.startsWith('@')) {
      if (opens > 0) {
        const beforeBrace = trimmed.slice(0, trimmed.indexOf('{')).trim()
        curSelector = [pendingSelector, beforeBrace].filter(Boolean).join(' ').trim()
        pendingSelector = ''
        inRule = true
        ruleActiveOnLine = true
        ruleBraceDepth = opens - closes
        bodyOnLine = trimmed.slice(trimmed.indexOf('{') + 1)
      } else if (trimmed && !trimmed.endsWith(';')) {
        pendingSelector = [pendingSelector, trimmed].filter(Boolean).join(' ')
      } else {
        pendingSelector = ''
      }
    } else if (inRule) {
      if (opens > 0 && !trimmed.startsWith('@')) {
        const nestedSel = trimmed.slice(0, trimmed.indexOf('{')).trim()
        if (nestedSel.includes('&')) {
          curSelector = nestedSel.replace(/&/g, curSelector)
          bodyOnLine = trimmed.slice(trimmed.indexOf('{') + 1)
        }
      }
      ruleBraceDepth += opens - closes
    }

    if (ruleActiveOnLine && curSelector) {
      const parts = curSelector.split(',').map((s) => s.trim())
      const hasScaleProp = /\b(?:transform\s*:[^;]*scale\(|scale\s*:)/.test(bodyOnLine)
      const hasTransformProp = /\b(?:transform\s*:|scale\s*:)/.test(bodyOnLine)
      const hasAnimProp = /\banimation(?:-name)?\s*:/.test(bodyOnLine)

      for (const sel of parts) {
        if (/:active\b/.test(sel) && !/:not\(:disabled\)/.test(sel) && hasScaleProp) {
          add(ln, 'active-scale-no-disabled', `${sel} scales on :active without :not(:disabled)`)
          break
        }
      }
      for (const sel of parts) {
        if (/:hover\b/.test(sel) && !inHoverMedia && hasTransformProp) {
          add(ln, 'ungated-hover-motion', `${sel} animates transform/scale outside @media (hover: hover)`)
          break
        }
      }
      for (const sel of parts) {
        if (/(?::hover|:active|:focus|\.open\b|\.is-open\b|\.active\b)/.test(sel) && hasAnimProp) {
          add(ln, 'keyframe-on-interactive', 'Avoid CSS animation: on interactive/toggled state; use interruptible transition')
          break
        }
      }
    }

    if (inRule && ruleBraceDepth <= 0) {
      inRule = false
      curSelector = ''
      ruleBraceDepth = 0
    }
    if (inHoverMedia) {
      hoverMediaDepth += opens - closes
      if (hoverMediaDepth <= 0 && closes > 0) {
        inHoverMedia = false
        hoverMediaDepth = 0
      }
    }

    if (!isCustomPropDecl) {
      for (const m of line.matchAll(SCALE_ZERO_RE)) {
        add(ln, 'scale-zero-entrance', `${m[0]} (start containers from 0.96-0.98, icons from 0.25)`)
      }
      for (const m of line.matchAll(EASE_IN_UI_RE)) {
        add(ln, 'ease-in-on-ui', `${m[0]} (never ease-in on UI; use an ease-out token)`)
      }
      for (const m of line.matchAll(WILL_CHANGE_ALL_RE)) {
        add(ln, 'will-change-all', 'Never use will-change: all; name one observed property')
      }
      if (!isTokenOwner) {
        for (const m of line.matchAll(HEX_RE)) {
          add(ln, 'raw-hex-color', `${m[0]} (use semantic CSS var)`)
        }
        for (const m of line.matchAll(RGB_RE)) {
          add(ln, 'raw-rgb-color', `${m[0]} (use semantic CSS var or color-mix)`)
        }
        for (const m of line.matchAll(RAW_BEZIER_RE)) {
          add(ln, 'raw-cubic-bezier', `${m[0]} (use an easing CSS custom property)`)
        }
      }
    }
  }

  const needsLocalReducedMotion = /@keyframes\b|\banimation(?:-name)?\s*:|(?<![a-zA-Z0-9_-])filter\s*:[^;]*blur\(/.test(clean)
  const hasReducedMotion = /prefers-reduced-motion\s*:\s*reduce/.test(clean)
  if (needsLocalReducedMotion && !hasReducedMotion && !isTokenOwner) {
    add(startLine, 'missing-reduced-motion', 'Stylesheet defines keyframes/blur without @media (prefers-reduced-motion: reduce)')
  }
}

function walkJsonStrings(node, prefix, add) {
  if (typeof node === 'string') {
    if (UI_FORBIDDEN_PUNCT_RE.test(node)) {
      add(1, 'ui-forbidden-punctuation', `${prefix}: ${node}`)
    }
    return
  }
  if (Array.isArray(node)) {
    node.forEach((v, idx) => walkJsonStrings(v, `${prefix}[${idx}]`, add))
  } else if (node && typeof node === 'object') {
    for (const [k, v] of Object.entries(node)) {
      walkJsonStrings(v, prefix ? `${prefix}.${k}` : k, add)
    }
  }
}

function auditJsonCopy(raw, add) {
  try {
    const parsed = JSON.parse(raw)
    if (parsed && typeof parsed.ui === 'object' && parsed.ui) {
      walkJsonStrings(parsed.ui, 'ui', add)
    }
  } catch (err) {
    add(1, 'invalid-json', String(err))
  }
}

export function checkSkillIntegrity(skillDir) {
  const errors = []
  const skillMd = join(skillDir, 'SKILL.md')
  if (!existsSync(skillMd)) return ['Missing SKILL.md']
  const content = readFileSync(skillMd, 'utf8')
  if (!/^---\n[\s\S]*?\bname:\s*[a-z0-9][a-z0-9-]*\b[\s\S]*?\bdescription:[\s\S]*?\n---\n/.test(content)) {
    errors.push('SKILL.md missing valid YAML frontmatter with name and description')
  }
  const allMd = []
  const walk = (d) => {
    for (const ent of readdirSync(d, { withFileTypes: true })) {
      const p = join(d, ent.name)
      if (ent.isDirectory()) walk(p)
      else if (ent.name.endsWith('.md')) allMd.push(p)
    }
  }
  walk(skillDir)

  const linked = new Set([skillMd])
  const skillPrefix = skillDir.endsWith(sep) ? skillDir : skillDir + sep
  for (const f of allMd) {
    const txt = readFileSync(f, 'utf8').replace(/```[\s\S]*?```/g, '')
    for (const m of txt.matchAll(/\]\(([^)\s]+)\)/g)) {
      const target = m[1]
      if (/^(?:https?:|mailto:|#)/.test(target)) continue
      const [filePart] = target.split('#')
      const dest = resolve(dirname(f), filePart)
      if (!existsSync(dest)) {
        errors.push(`${relative(skillDir, f)}: broken link -> ${target}`)
      } else if (dest.startsWith(skillPrefix)) {
        linked.add(dest)
      }
    }
  }
  for (const f of allMd) {
    if (!linked.has(f)) errors.push(`Unlinked orphan doc: ${relative(skillDir, f)}`)
  }
  return errors
}

function expandFiles(paths, includeJsonInDirs = false) {
  const out = []
  const missing = []
  const extRe = includeJsonInDirs ? /\.(?:vue|tsx|jsx|css|scss|html|json)$/ : /\.(?:vue|tsx|jsx|css|scss|html)$/
  const walk = (dir) => {
    for (const ent of readdirSync(dir, { withFileTypes: true })) {
      if (ent.name === 'node_modules' || ent.name === 'dist' || ent.name === '.git' || ent.name === '.next') continue
      const p = join(dir, ent.name)
      if (ent.isDirectory()) walk(p)
      else if (extRe.test(ent.name)) out.push(p)
    }
  }
  for (const arg of paths) {
    const abs = resolve(arg)
    if (!existsSync(abs)) {
      missing.push(arg)
      continue
    }
    const st = statSync(abs)
    if (st.isDirectory()) walk(abs)
    else if (st.isFile()) out.push(abs)
  }
  return { files: out, missing }
}

function parseCliArgs(argv) {
  const opts = {
    checkSkill: false,
    checkCopyJson: false,
    jsonOutput: false,
    optOutMarker: 'craft-ui-ok',
    tokenPatterns: [],
    targets: [],
  }
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]
    if (a === '--check-skill') opts.checkSkill = true
    else if (a === '--check-copy-json') opts.checkCopyJson = true
    else if (a === '--json') opts.jsonOutput = true
    else if (a === '--tokens') opts.tokenPatterns.push(argv[++i] || '')
    else if (a === '--opt-out') opts.optOutMarker = argv[++i] || 'craft-ui-ok'
    else if (!a.startsWith('--')) opts.targets.push(a)
  }
  return opts
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const cli = parseCliArgs(process.argv.slice(2))
  if (!cli.checkSkill && cli.targets.length === 0) {
    console.error(
      'Usage: node audit-ui-craft.mjs [--check-skill] [--tokens <pattern>] [--opt-out <marker>] [--check-copy-json] [--json] <file-or-dir ...>',
    )
    process.exit(2)
  }

  let failed = false
  let skillErrors = []
  if (cli.checkSkill) {
    const skillDir = resolve(dirname(fileURLToPath(import.meta.url)), '..')
    skillErrors = checkSkillIntegrity(skillDir)
    if (skillErrors.length > 0) failed = true
    if (!cli.jsonOutput) {
      if (skillErrors.length > 0) {
        console.error('craft-ui skill integrity failed:')
        for (const e of skillErrors) console.error('  ' + e)
      } else {
        console.log('craft-ui skill integrity passed (0 broken links, 0 orphans).')
      }
    }
  }

  let checkedCount = 0
  const allViolations = []
  if (cli.targets.length > 0) {
    const { files, missing } = expandFiles(cli.targets, cli.checkCopyJson)
    if (missing.length > 0) {
      console.error(`craft-ui audit error: missing path(s): ${missing.join(', ')}`)
      process.exit(2)
    }
    checkedCount = files.length
    for (const abs of files) {
      const rel = relative(process.cwd(), abs)
      allViolations.push(
        ...auditSource(rel, readFileSync(abs, 'utf8'), {
          tokenPatterns: cli.tokenPatterns,
          optOutMarker: cli.optOutMarker,
        }),
      )
    }
    if (allViolations.length > 0) failed = true
  }

  if (cli.jsonOutput) {
    console.log(
      JSON.stringify(
        {
          ok: !failed,
          skillErrors,
          checkedFiles: checkedCount,
          violationCount: allViolations.length,
          violations: allViolations,
        },
        null,
        2,
      ),
    )
  } else if (cli.targets.length > 0) {
    if (allViolations.length > 0) {
      console.error(`craft-ui audit failed (${allViolations.length} violation(s) across ${checkedCount} file(s)):`)
      for (const v of allViolations.slice(0, 50)) {
        console.error(`  ${v.file}:${v.line} [${v.rule}] ${v.detail}`)
      }
      if (allViolations.length > 50) console.error(`  ...and ${allViolations.length - 50} more`)
    } else {
      console.log(`craft-ui audit passed (${checkedCount} file(s) checked, 0 violations).`)
    }
  }

  if (failed) process.exit(1)
}
