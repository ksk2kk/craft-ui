#!/usr/bin/env node
// Universal Playwright live browser verifier (v0.2.1):
// Desktop Light/Dark + luminance check, Mobile 390x844 reduced-motion pass, CSS+JS 0.1x slow-mo filmstrip,
// numeric mid-flight interruption test, drag proximity capture, real DOM WCAG contrast + 44px ::before-aware
// mobile tap-target & scrolled sticky-header overlap audit, offscreen infinite-loop detector, and report.html.
import { existsSync, mkdirSync, realpathSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

export function parseArgs(argv) {
  const opts = {
    url: '',
    out: '/tmp/craft-ui-review',
    waitFor: 'body',
    root: '',
    click: '',
    interruptClick: '',
    track: '',
    dragFrom: '',
    dragTo: '',
    scrollContainer: '',
    storageState: '',
    playwrightFrom: '',
    extraHeaders: {},
    durationMs: 240,
    settleMs: 1200,
    minTapTarget: 44,
    expectDark: false,
    slowJs: true,
    auditDom: true,
    failOnDomAudit: false,
  }
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]
    if (a === '--url') opts.url = argv[++i] || ''
    else if (a === '--out') opts.out = argv[++i] || opts.out
    else if (a === '--wait-for') opts.waitFor = argv[++i] || opts.waitFor
    else if (a === '--root') opts.root = argv[++i] || ''
    else if (a === '--click') opts.click = argv[++i] || ''
    else if (a === '--interrupt-click') opts.interruptClick = argv[++i] || ''
    else if (a === '--track') opts.track = argv[++i] || ''
    else if (a === '--drag-from') opts.dragFrom = argv[++i] || ''
    else if (a === '--drag-to') opts.dragTo = argv[++i] || ''
    else if (a === '--scroll-container') opts.scrollContainer = argv[++i] || ''
    else if (a === '--storage-state') opts.storageState = argv[++i] || ''
    else if (a === '--playwright-from') opts.playwrightFrom = argv[++i] || ''
    else if (a === '--duration-ms') opts.durationMs = Math.max(80, Number(argv[++i]) || 240)
    else if (a === '--settle-ms') opts.settleMs = Math.max(200, Number(argv[++i]) || 1200)
    else if (a === '--min-tap-target') opts.minTapTarget = Math.max(24, Number(argv[++i]) || 44)
    else if (a === '--expect-dark') opts.expectDark = true
    else if (a === '--no-slow-js') opts.slowJs = false
    else if (a === '--no-audit-dom') opts.auditDom = false
    else if (a === '--fail-on-dom-audit') opts.failOnDomAudit = true
    else if (a === '--header') {
      const raw = argv[++i] || ''
      const idx = raw.indexOf(':')
      if (idx > 0) opts.extraHeaders[raw.slice(0, idx).trim()] = raw.slice(idx + 1).trim()
    }
  }
  return opts
}

function loadPlaywright(fromHint) {
  const candidates = []
  if (fromHint) {
    const abs = resolve(fromHint)
    candidates.push(abs.endsWith('package.json') ? abs : join(abs, 'package.json'))
  }
  let dir = process.cwd()
  for (let depth = 0; depth < 6; depth++) {
    const pkg = join(dir, 'package.json')
    if (existsSync(pkg)) candidates.push(pkg)
    const parent = dirname(dir)
    if (parent === dir) break
    dir = parent
  }
  for (const pkgPath of candidates) {
    try {
      return createRequire(pkgPath)('playwright')
    } catch {
      // try next candidate
    }
  }
  try {
    return createRequire(import.meta.url)('playwright')
  } catch {
    console.error(
      'craft-ui verify-motion error: could not resolve "playwright".\n' +
        'Install it (`npm i -D playwright && npx playwright install chromium`) or pass `--playwright-from <package-dir>`.',
    )
    process.exit(2)
  }
}

// Virtual clock shim so JS-driven spring libraries (motion / motion-v) also slow to 0.1x during slow-mo capture.
const RAF_TIME_SCALE_SHIM = `(() => {
  const origNow = performance.now.bind(performance);
  const origRaf = window.requestAnimationFrame.bind(window);
  let scale = 1;
  let lastReal = origNow();
  let virtualNow = lastReal;
  const currentVirtual = () => {
    const now = origNow();
    virtualNow += (now - lastReal) * scale;
    lastReal = now;
    return virtualNow;
  };
  Object.defineProperty(window, '__craftTimeScale', {
    get: () => scale,
    set: (v) => { currentVirtual(); scale = Math.max(0.05, Number(v) || 1); },
  });
  performance.now = () => currentVirtual();
  window.requestAnimationFrame = (cb) => origRaf(() => cb(currentVirtual()));
})();`

function distXY(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y)
}

async function waitAnimationsSettled(page, maxMs = 1200, trackSelector = '') {
  const deadline = Date.now() + maxMs
  let prevPos = null
  let stableSamples = 0
  while (Date.now() < deadline) {
    const running = await page.evaluate(() =>
      document.getAnimations().some((a) => {
        if (a.playState !== 'running') return false
        const timing = a.effect?.getComputedTiming?.()
        return timing && timing.iterations !== Infinity
      }),
    )
    if (running) {
      stableSamples = 0
      prevPos = null
      await page.waitForTimeout(45)
      continue
    }
    if (!trackSelector) break
    const curPos = await readTrackPosSafe(page, trackSelector)
    if (curPos && prevPos && distXY(curPos, prevPos) <= 0.05 && curPos.transform === prevPos.transform) {
      stableSamples += 1
      if (stableSamples >= 2) break
    } else {
      stableSamples = 0
    }
    prevPos = curPos
    await page.waitForTimeout(45)
  }
}

async function readTrackPosSafe(page, selector) {
  const loc = page.locator(selector).first()
  if ((await loc.count()) === 0) return null
  return loc.evaluate((el) => {
    const r = el.getBoundingClientRect()
    return { x: Number(r.left.toFixed(2)), y: Number(r.top.toFixed(2)), transform: getComputedStyle(el).transform }
  })
}

async function scrollAndMeasureOffscreen(page, containerSel) {
  await page.evaluate((sel) => {
    if (sel) {
      const el = document.querySelector(sel)
      if (el) {
        el.scrollTop = 700
        return
      }
    }
    if (document.documentElement.scrollHeight > window.innerHeight + 50) {
      window.scrollTo(0, 700)
      return
    }
    let best = null
    let bestDelta = 0
    for (const el of document.querySelectorAll('*')) {
      const st = getComputedStyle(el)
      if (!/(?:auto|scroll)/.test(st.overflowY)) continue
      const delta = el.scrollHeight - el.clientHeight
      if (delta > bestDelta) {
        bestDelta = delta
        best = el
      }
    }
    if (best) best.scrollTop = Math.min(700, bestDelta)
  }, containerSel)

  await page.waitForTimeout(600)

  return page.evaluate(() => {
    const vh = window.innerHeight
    const vw = window.innerWidth
    const running = []
    for (const anim of document.getAnimations()) {
      if (anim.playState !== 'running') continue
      const timing = anim.effect?.getComputedTiming?.()
      const activeDur = typeof timing?.activeDuration === 'number' ? timing.activeDuration : 0
      const isLongOrInfinite = timing?.iterations === Infinity || activeDur > 2000
      if (!isLongOrInfinite) continue
      const target = anim.effect && 'target' in anim.effect ? anim.effect.target : null
      if (!(target instanceof Element)) continue
      const r = target.getBoundingClientRect()
      const off = r.bottom < 0 || r.top > vh || r.right < 0 || r.left > vw
      if (off) {
        running.push({
          tag: target.tagName.toLowerCase(),
          cls: String(target.getAttribute('class') || '').slice(0, 60),
          name: 'animationName' in anim ? anim.animationName : 'transition',
        })
      }
    }
    return running
  })
}

// Evaluates real DOM WCAG 2.1 text contrast and (on mobile) interactive tap-target ergonomics.
async function runDomContrastAndTargetAudit(page, checkTapTargets, minTapTarget = 44) {
  return page.evaluate(({ doTargets, minPx }) => {
    const parseRgba = (str) => {
      const m = String(str || '').match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/)
      if (!m) return null
      return { r: Number(m[1]), g: Number(m[2]), b: Number(m[3]), a: m[4] === undefined ? 1 : Number(m[4]) }
    }
    const compositeOver = (fg, bg) => {
      const a = fg.a
      return {
        r: Math.round(fg.r * a + bg.r * (1 - a)),
        g: Math.round(fg.g * a + bg.g * (1 - a)),
        b: Math.round(fg.b * a + bg.b * (1 - a)),
        a: 1,
      }
    }
    const relLum = ({ r, g, b }) => {
      const ch = [r, g, b].map((v) => {
        const s = v / 255
        return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
      })
      return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2]
    }
    const contrastRatio = (c1, c2) => {
      const l1 = relLum(c1)
      const l2 = relLum(c2)
      return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05)
    }
    const effectiveBg = (el, rect) => {
      // Check visually stacked layers behind el (handles position:absolute layoutId pills as well as ancestors).
      const layers = []
      const cx = Math.min(window.innerWidth - 1, Math.max(1, rect.left + rect.width / 2))
      const cy = Math.min(window.innerHeight - 1, Math.max(1, rect.top + rect.height / 2))
      const stack = typeof document.elementsFromPoint === 'function' ? document.elementsFromPoint(cx, cy) : []
      const idx = stack.indexOf(el)
      const behind = idx >= 0 ? stack.slice(idx) : []
      if (behind.length > 0) {
        // Also inspect pointer-events:none visual backdrops (e.g. gliding layoutId pills) inside el's parent.
        const parent = el.parentElement
        if (parent) {
          for (const sib of parent.children) {
            if (sib === el) continue
            const sst = getComputedStyle(sib)
            if (sst.pointerEvents !== 'none') continue
            if (sst.visibility === 'hidden' || Number(sst.opacity) < 0.05) continue
            if (sst.clipPath && /100%/.test(sst.clipPath)) continue
            const sr = sib.getBoundingClientRect()
            if (cx >= sr.left && cx <= sr.right && cy >= sr.top && cy <= sr.bottom) {
              const sbg = parseRgba(sst.backgroundColor)
              if (sbg && sbg.a > 0) {
                const effA = sbg.a * Number(sst.opacity)
                layers.push({ ...sbg, a: effA })
                if (effA >= 0.99) break
              }
            }
          }
        }
        if (layers.length === 0 || layers[layers.length - 1].a < 0.99) {
          for (const node of behind) {
            const bg = parseRgba(getComputedStyle(node).backgroundColor)
            if (bg && bg.a > 0) {
              layers.push(bg)
              if (bg.a >= 0.99) break
            }
          }
        }
      } else {
        let cur = el
        while (cur) {
          const bg = parseRgba(getComputedStyle(cur).backgroundColor)
          if (bg && bg.a > 0) {
            layers.push(bg)
            if (bg.a >= 0.99) break
          }
          cur = cur.parentElement
        }
      }
      let base = { r: 255, g: 255, b: 255, a: 1 }
      for (let i = layers.length - 1; i >= 0; i--) base = compositeOver(layers[i], base)
      return base
    }

    const contrastIssues = []
    const seenTexts = new Set()
    for (const el of document.querySelectorAll('h1,h2,h3,h4,p,span,a,button,label,strong,li,td,th')) {
      if (contrastIssues.length >= 12) break
      const st = getComputedStyle(el)
      if (st.display === 'none' || st.visibility === 'hidden' || Number(st.opacity) < 0.2) continue
      if (el.disabled || el.getAttribute('aria-disabled') === 'true') continue
      const r = el.getBoundingClientRect()
      if (r.width < 4 || r.height < 4 || r.bottom < 0 || r.top > window.innerHeight) continue
      const ownText = Array.from(el.childNodes)
        .filter((n) => n.nodeType === 3)
        .map((n) => n.textContent?.trim() || '')
        .join(' ')
        .trim()
      if (!ownText || seenTexts.has(ownText.slice(0, 32))) continue
      const fgRaw = parseRgba(st.color)
      if (!fgRaw || fgRaw.a < 0.2) continue
      const bg = effectiveBg(el, r)
      const fg = compositeOver(fgRaw, bg)
      const ratio = contrastRatio(fg, bg)
      const fontSize = parseFloat(st.fontSize) || 14
      const fontWeight = parseInt(st.fontWeight, 10) || 400
      const isLarge = fontSize >= 24 || (fontSize >= 18.66 && fontWeight >= 700)
      const minReq = isLarge ? 3.0 : 4.5
      if (ratio < minReq) {
        seenTexts.add(ownText.slice(0, 32))
        contrastIssues.push({
          tag: el.tagName.toLowerCase(),
          text: ownText.slice(0, 40),
          ratio: Number(ratio.toFixed(2)),
          minReq,
        })
      }
    }

    const tapTargetIssues = []
    if (doTargets) {
      for (const el of document.querySelectorAll('button, a[href], [role="button"], [role="tab"]')) {
        if (tapTargetIssues.length >= 12) break
        const st = getComputedStyle(el)
        if (st.display === 'none' || st.visibility === 'hidden') continue
        const r = el.getBoundingClientRect()
        if (r.width < 2 || r.height < 2 || r.bottom < 0 || r.top > window.innerHeight) continue
        // Account for Apple HIG ::before / ::after invisible hit-target expanders (e.g. inset: -4px 0).
        let effW = r.width
        let effH = r.height
        for (const pseudo of ['::before', '::after']) {
          const pst = getComputedStyle(el, pseudo)
          if (pst.content && pst.content !== 'none' && pst.position === 'absolute' && pst.pointerEvents !== 'none') {
            const pw = parseFloat(pst.width) || 0
            const ph = parseFloat(pst.height) || 0
            if (pw > effW) effW = pw
            if (ph > effH) effH = ph
          }
        }
        if (effW < minPx || effH < minPx) {
          tapTargetIssues.push({
            tag: el.tagName.toLowerCase(),
            label: (el.getAttribute('aria-label') || el.textContent || '').trim().slice(0, 32),
            w: Math.round(effW),
            h: Math.round(effH),
            min: minPx,
          })
        }
      }
    }
    return { contrastIssues, tapTargetIssues }
  }, { doTargets: checkTapTargets, minPx: minTapTarget })
}

async function auditMobileStickyOverlap(page) {
  const scrollable = await page.evaluate(() => document.documentElement.scrollHeight > window.innerHeight + 80)
  if (!scrollable) return []
  await page.evaluate(() => window.scrollTo({ top: 160, behavior: 'instant' }))
  await page.waitForTimeout(120)
  const overlaps = await page.evaluate(() => {
    const bars = []
    for (const el of document.querySelectorAll('header, nav, div, section')) {
      const st = getComputedStyle(el)
      if (st.position !== 'sticky' && st.position !== 'fixed') continue
      if (st.display === 'none' || st.visibility === 'hidden' || Number(st.opacity) < 0.2) continue
      const r = el.getBoundingClientRect()
      if (r.top < -2 || r.top > window.innerHeight * 0.45) continue
      if (r.height < 24 || r.width < window.innerWidth * 0.45) continue
      bars.push({
        el,
        label: (el.className && typeof el.className === 'string' ? el.className.split(/\s+/).slice(0, 2).join('.') : el.tagName.toLowerCase()),
        top: r.top,
        bottom: r.bottom,
        left: r.left,
        right: r.right,
      })
    }
    bars.sort((a, b) => a.top - b.top)
    const issues = []
    for (let i = 0; i < bars.length; i++) {
      for (let j = i + 1; j < bars.length; j++) {
        if (bars[i].el.contains(bars[j].el) || bars[j].el.contains(bars[i].el)) continue
        const overlapX = Math.min(bars[i].right, bars[j].right) - Math.max(bars[i].left, bars[j].left)
        const overlapPx = bars[i].bottom - bars[j].top
        if (overlapX > 1.5 && overlapPx > 1.5) {
          issues.push({
            upper: bars[i].label,
            lower: bars[j].label,
            overlapPx: Number(overlapPx.toFixed(1)),
          })
        }
      }
    }
    return issues
  })
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
  return overlaps
}

async function measureBgLuminance(page, rootSel) {
  return page.evaluate((sel) => {
    const pickBg = (el) => {
      let cur = el
      while (cur) {
        const bg = getComputedStyle(cur).backgroundColor
        const m = bg.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/)
        if (m && (m[4] === undefined || Number(m[4]) > 0.5)) {
          const [r, g, b] = [Number(m[1]) / 255, Number(m[2]) / 255, Number(m[3]) / 255]
          return 0.2126 * r + 0.7152 * g + 0.0722 * b
        }
        cur = cur.parentElement
      }
      return 1
    }
    const root =
      (sel ? document.querySelector(sel) : null) ||
      document.querySelector('#root > *') ||
      document.querySelector('#app > *') ||
      document.querySelector('main') ||
      document.body
    return Number(pickBg(root).toFixed(3))
  }, rootSel)
}

function escapeHtml(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}

function writeHtmlReport(outDir, report, shots) {
  const badge = (ok, label) =>
    `<span class="pill ${ok ? 'ok' : 'fail'}">${ok ? 'PASS' : 'FAIL'} · ${escapeHtml(label)}</span>`
  const imgCards = shots
    .map(
      (s) =>
        `<figure class="shot"><figcaption>${escapeHtml(s.label)}</figcaption><img src="${escapeHtml(s.file)}" alt="${escapeHtml(s.label)}" /></figure>`,
    )
    .join('\n')
  const domIssuesHtml = ['desktopLight', 'desktopDark', 'mobile']
    .map((k) => {
      const d = report.domAudit?.[k]
      if (!d) return ''
      const cRows = (d.contrastIssues || [])
        .map((c) => `<li><code>${escapeHtml(c.tag)}</code> "${escapeHtml(c.text)}" — contrast <b>${c.ratio}:1</b> (min ${c.minReq}:1)</li>`)
        .join('')
      const tRows = (d.tapTargetIssues || [])
        .map((t) => `<li><code>${escapeHtml(t.tag)}</code> "${escapeHtml(t.label)}" — <b>${t.w}×${t.h}px</b> (&lt; ${t.min || 44}px)</li>`)
        .join('')
      const sRows = (d.stickyOverlapIssues || [])
        .map((s) => `<li>sticky overlap: <code>${escapeHtml(s.upper)}</code> clips <code>${escapeHtml(s.lower)}</code> by <b>${s.overlapPx}px</b></li>`)
        .join('')
      if (!cRows && !tRows && !sRows) return `<p class="muted">${escapeHtml(k)}: 0 contrast/tap-target/sticky issues</p>`
      return `<h4>${escapeHtml(k)}</h4><ul>${cRows}${tRows}${sRows}</ul>`
    })
    .join('\n')

  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>craft-ui Visual & Motion Report</title>
<style>
  :root { color-scheme: dark; }
  body { margin: 0; padding: 28px; background: #0f1116; color: #f2f4f8; font: 14px/1.6 -apple-system, BlinkMacSystemFont, sans-serif; }
  h1, h2, h3, h4 { margin: 0 0 10px; letter-spacing: -0.02em; }
  .head { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; margin-bottom: 20px; }
  .pill { display: inline-flex; padding: 4px 10px; border-radius: 999px; font-size: 12px; font-weight: 600; }
  .pill.ok { background: rgba(21,128,61,0.2); color: #4ade80; border: 1px solid rgba(74,222,128,0.3); }
  .pill.fail { background: rgba(217,45,32,0.2); color: #f87171; border: 1px solid rgba(248,113,113,0.35); }
  .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 16px; margin: 16px 0 28px; }
  .shot { margin: 0; padding: 12px; border-radius: 16px; background: #161922; border: 1px solid rgba(255,255,255,0.09); }
  .shot figcaption { font-size: 12.5px; color: #b4bccb; margin-bottom: 8px; font-weight: 600; }
  .shot img { display: block; width: 100%; height: auto; border-radius: 10px; border: 1px solid rgba(255,255,255,0.08); }
  .card { padding: 16px 18px; border-radius: 16px; background: #161922; border: 1px solid rgba(255,255,255,0.09); margin-bottom: 16px; }
  pre { margin: 0; overflow-x: auto; font-size: 12px; color: #cbd5e1; }
  .muted { color: #8892a6; margin: 4px 0; }
  ul { margin: 6px 0 12px; padding-left: 18px; }
</style>
</head>
<body>
  <div class="head">
    <h1>craft-ui Verification Report</h1>
    ${badge(report.errors.length === 0, `${report.errors.length} console/page errors`)}
    ${badge(Boolean(report.overflow.desktopLight?.ok && report.overflow.desktopDark?.ok && report.overflow.mobile?.ok), 'Zero Overflow')}
    ${badge(report.darkModeOk, `Dark Lum ${report.darkLuminance}`)}
    ${badge(report.reducedMotionOk, 'Reduced Motion')}
    ${badge(report.offscreenRunning.length === 0, `${report.offscreenRunning.length} Offscreen Loops`)}
    ${report.interruption ? badge(report.interruption.reversedCleanly, `Interrupt err=${report.interruption.afterErr}px`) : ''}
  </div>
  <p class="muted">Target URL: <code>${escapeHtml(report.url)}</code></p>
  <section class="grid">${imgCards}</section>
  <section class="card"><h3>DOM WCAG Contrast &amp; Tap Targets</h3>${domIssuesHtml}</section>
  <section class="card"><h3>Raw Telemetry JSON</h3><pre>${escapeHtml(JSON.stringify(report, null, 2))}</pre></section>
</body>
</html>`
  writeFileSync(resolve(outDir, 'report.html'), html, 'utf8')
}

async function main() {
  const opts = parseArgs(process.argv.slice(2))
  if (!opts.url) {
    console.error(
      'Usage: node verify-motion.mjs --url <http://...> [--out <dir>] [--wait-for <sel>] [--root <sel>] ' +
        '[--click <sel>] [--interrupt-click <sel>] [--track <sel>] [--drag-from <sel> --drag-to <sel>] ' +
        '[--storage-state <file>] [--header <k:v>] [--duration-ms 240] [--settle-ms 1200] [--min-tap-target 44] ' +
        '[--expect-dark] [--fail-on-dom-audit] [--playwright-from <dir>]',
    )
    process.exit(2)
  }
  const { chromium } = loadPlaywright(opts.playwrightFrom)
  mkdirSync(opts.out, { recursive: true })

  let browser
  try {
    browser = await chromium.launch({ channel: 'chrome', headless: true })
  } catch {
    browser = await chromium.launch({ headless: true })
  }

  const errors = []
  const shots = []
  const report = {
    url: opts.url,
    outDir: opts.out,
    reportHtml: resolve(opts.out, 'report.html'),
    overflow: {},
    darkLuminance: null,
    darkModeOk: true,
    interruption: null,
    slowMoCaptured: false,
    dragCaptured: false,
    reducedMotionOk: false,
    offscreenRunning: [],
    domAudit: {},
    errors,
  }

  const baseContextOpts = {}
  if (opts.storageState && existsSync(resolve(opts.storageState))) {
    baseContextOpts.storageState = resolve(opts.storageState)
  }
  if (Object.keys(opts.extraHeaders).length > 0) {
    baseContextOpts.extraHTTPHeaders = opts.extraHeaders
  }

  const attachErrorListeners = (p, label) => {
    p.on('console', (m) => {
      if (m.type() === 'error') errors.push(`${label} console: ${m.text()}`)
    })
    p.on('pageerror', (e) => errors.push(`${label} pageerror: ${e.message}`))
  }

  try {
    // 1. Desktop Light (1280x800) + 0.1x Slow-Mo (CSS + JS rAF) + Interruption + Drag
    const ctx = await browser.newContext({ ...baseContextOpts, viewport: { width: 1280, height: 800 }, colorScheme: 'light' })
    if (opts.slowJs) await ctx.addInitScript(RAF_TIME_SCALE_SHIM)
    const page = await ctx.newPage()
    attachErrorListeners(page, 'desktop-light')

    await page.goto(opts.url, { waitUntil: 'domcontentloaded' })
    await page.waitForSelector(opts.waitFor)
    await page.waitForTimeout(350)
    await page.screenshot({ path: resolve(opts.out, '01-desktop-light.png') })
    shots.push({ label: 'Desktop Light (1280×800)', file: '01-desktop-light.png' })

    report.overflow.desktopLight = await page.evaluate(() => ({
      scrollW: document.documentElement.scrollWidth,
      innerW: window.innerWidth,
      ok: document.documentElement.scrollWidth <= window.innerWidth,
    }))
    if (opts.auditDom) {
      report.domAudit.desktopLight = await runDomContrastAndTargetAudit(page, false)
    }

    if (opts.click) {
      const cdp = await ctx.newCDPSession(page)
      await cdp.send('Animation.enable')
      const before = opts.track ? await readTrackPosSafe(page, opts.track) : null
      await page.screenshot({ path: resolve(opts.out, 'motion-00-before.png') })
      shots.push({ label: '0.1x Slow-Mo · 00 Before', file: 'motion-00-before.png' })

      await cdp.send('Animation.setPlaybackRate', { playbackRate: 0.1 })
      if (opts.slowJs) await page.evaluate(() => { window.__craftTimeScale = 0.1 })
      await page.locator(opts.click).first().click()
      await page.waitForTimeout(Math.round(opts.durationMs * 3))
      await page.screenshot({ path: resolve(opts.out, 'motion-01-slow-30.png') })
      shots.push({ label: '0.1x Slow-Mo · 30%', file: 'motion-01-slow-30.png' })
      await page.waitForTimeout(Math.round(opts.durationMs * 3.5))
      await page.screenshot({ path: resolve(opts.out, 'motion-02-slow-65.png') })
      shots.push({ label: '0.1x Slow-Mo · 65%', file: 'motion-02-slow-65.png' })
      await cdp.send('Animation.setPlaybackRate', { playbackRate: 1 })
      if (opts.slowJs) await page.evaluate(() => { window.__craftTimeScale = 1 })
      await waitAnimationsSettled(page, opts.settleMs, opts.track)
      await page.screenshot({ path: resolve(opts.out, 'motion-03-settled.png') })
      shots.push({ label: '0.1x Slow-Mo · 100% Settled', file: 'motion-03-settled.png' })
      report.slowMoCaptured = true

      const target = opts.track ? await readTrackPosSafe(page, opts.track) : null

      if (opts.interruptClick) {
        await page.locator(opts.interruptClick).first().click()
        await waitAnimationsSettled(page, opts.settleMs, opts.track)

        const startPos = opts.track ? await readTrackPosSafe(page, opts.track) : before
        await page.locator(opts.click).first().click()
        await page.waitForTimeout(Math.max(45, Math.round(opts.durationMs * 0.28)))
        const midPos = opts.track ? await readTrackPosSafe(page, opts.track) : null
        await page.locator(opts.interruptClick).first().click()
        await waitAnimationsSettled(page, opts.settleMs, opts.track)
        const afterPos = opts.track ? await readTrackPosSafe(page, opts.track) : null

        const totalDist = startPos && target ? distXY(startPos, target) : 0
        const midDist = startPos && midPos ? distXY(startPos, midPos) : 0
        const afterErr = startPos && afterPos ? distXY(startPos, afterPos) : 0

        const reversedCleanly = opts.track
          ? totalDist > 1 && midDist > 0.5 && midDist < totalDist - 0.5 && afterErr <= 1
          : true
        report.interruption = {
          before: startPos,
          mid: midPos,
          target,
          after: afterPos,
          totalDist: Number(totalDist.toFixed(2)),
          midDist: Number(midDist.toFixed(2)),
          afterErr: Number(afterErr.toFixed(2)),
          reversedCleanly,
        }
      }
    }

    if (opts.dragFrom && opts.dragTo) {
      const fromBox = await page.locator(opts.dragFrom).first().boundingBox()
      const toBox = await page.locator(opts.dragTo).first().boundingBox()
      if (fromBox && toBox) {
        const sx = fromBox.x + fromBox.width / 2
        const sy = fromBox.y + fromBox.height / 2
        const tx = toBox.x + toBox.width / 2
        const ty = toBox.y + toBox.height / 2
        await page.mouse.move(sx, sy)
        await page.mouse.down()
        await page.mouse.move(sx + (tx - sx) * 0.72, sy + (ty - sy) * 0.72, { steps: 10 })
        await page.waitForTimeout(140)
        await page.screenshot({ path: resolve(opts.out, 'motion-drag-near.png') })
        shots.push({ label: 'Drag Approach (72%)', file: 'motion-drag-near.png' })
        await page.mouse.move(tx, ty, { steps: 8 })
        await page.waitForTimeout(140)
        await page.screenshot({ path: resolve(opts.out, 'motion-drag-over.png') })
        shots.push({ label: 'Drag Over Target', file: 'motion-drag-over.png' })
        await page.mouse.up()
        report.dragCaptured = true
      }
    }

    report.offscreenRunning = await scrollAndMeasureOffscreen(page, opts.scrollContainer)
    await ctx.close()

    // 2. Desktop Dark (1280x800)
    const darkCtx = await browser.newContext({ ...baseContextOpts, viewport: { width: 1280, height: 800 }, colorScheme: 'dark' })
    const darkPage = await darkCtx.newPage()
    attachErrorListeners(darkPage, 'desktop-dark')
    await darkPage.goto(opts.url, { waitUntil: 'domcontentloaded' })
    await darkPage.waitForSelector(opts.waitFor)
    await darkPage.waitForTimeout(300)
    report.overflow.desktopDark = await darkPage.evaluate(() => ({
      scrollW: document.documentElement.scrollWidth,
      innerW: window.innerWidth,
      ok: document.documentElement.scrollWidth <= window.innerWidth,
    }))
    report.darkLuminance = await measureBgLuminance(darkPage, opts.root)
    report.darkModeOk = !opts.expectDark || report.darkLuminance < 0.25
    if (opts.auditDom) {
      report.domAudit.desktopDark = await runDomContrastAndTargetAudit(darkPage, false)
    }
    await darkPage.screenshot({ path: resolve(opts.out, '02-desktop-dark.png') })
    shots.push({ label: 'Desktop Dark (1280×800)', file: '02-desktop-dark.png' })
    await darkCtx.close()

    // 3. Mobile Light (390x844) + Real Reduced-Motion Pass + Tap Target Audit
    const mobCtx = await browser.newContext({
      ...baseContextOpts,
      viewport: { width: 390, height: 844 },
      colorScheme: 'light',
      reducedMotion: 'reduce',
    })
    const mobPage = await mobCtx.newPage()
    attachErrorListeners(mobPage, 'mobile-reduced')
    await mobPage.goto(opts.url, { waitUntil: 'domcontentloaded' })
    await mobPage.waitForSelector(opts.waitFor)
    await mobPage.waitForTimeout(300)
    const mediaReduced = await mobPage.evaluate(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    if (opts.click) {
      await mobPage.locator(opts.click).first().click()
      await mobPage.waitForTimeout(150)
    }
    report.overflow.mobile = await mobPage.evaluate(() => ({
      scrollW: document.documentElement.scrollWidth,
      innerW: window.innerWidth,
      ok: document.documentElement.scrollWidth <= window.innerWidth,
    }))
    if (opts.auditDom) {
      const mobAudit = await runDomContrastAndTargetAudit(mobPage, true, opts.minTapTarget)
      const stickyOverlapIssues = await auditMobileStickyOverlap(mobPage)
      report.domAudit.mobile = { ...mobAudit, stickyOverlapIssues }
    }
    report.reducedMotionOk = mediaReduced
    await mobPage.screenshot({ path: resolve(opts.out, '03-mobile-reduced.png') })
    shots.push({ label: 'Mobile Reduced-Motion (390×844)', file: '03-mobile-reduced.png' })
    await mobCtx.close()
  } finally {
    await browser.close()
  }

  writeHtmlReport(opts.out, report, shots)
  console.log(JSON.stringify(report, null, 2))

  const domContrastFails =
    (report.domAudit.desktopLight?.contrastIssues?.length || 0) +
    (report.domAudit.desktopDark?.contrastIssues?.length || 0) +
    (report.domAudit.mobile?.contrastIssues?.length || 0)
  const domTapFails = report.domAudit.mobile?.tapTargetIssues?.length || 0
  const domStickyFails = report.domAudit.mobile?.stickyOverlapIssues?.length || 0

  const failed =
    errors.length > 0 ||
    !report.overflow.desktopLight?.ok ||
    !report.overflow.desktopDark?.ok ||
    !report.overflow.mobile?.ok ||
    !report.darkModeOk ||
    !report.reducedMotionOk ||
    report.interruption?.reversedCleanly === false ||
    report.offscreenRunning.length > 0 ||
    (opts.failOnDomAudit && (domContrastFails > 0 || domTapFails > 0 || domStickyFails > 0))
  process.exit(failed ? 1 : 0)
}

function isDirectCliRun() {
  if (!process.argv[1]) return false
  const resolved = resolve(process.argv[1])
  let canonical = resolved
  try {
    canonical = realpathSync(resolved)
  } catch {
    // Fall back to lexical path if realpath fails.
  }
  return import.meta.url === pathToFileURL(canonical).href || import.meta.url === pathToFileURL(resolved).href
}

if (isDirectCliRun()) {
  main().catch((err) => {
    console.error(err)
    process.exit(1)
  })
}
