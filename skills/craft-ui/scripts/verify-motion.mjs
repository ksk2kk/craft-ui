#!/usr/bin/env node
// Universal Playwright live browser visual, 0.1x slow-mo, mid-flight interruption, dark-mode & offscreen-perf verifier.
// Auto-resolves playwright from --playwright-from, CWD, ancestor monorepo packages, or global install.
import { existsSync, mkdirSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join, resolve } from 'node:path'

function parseArgs(argv) {
  const opts = {
    url: '',
    out: '/tmp/craft-ui-review',
    waitFor: 'body',
    root: '',
    click: '',
    interruptClick: '',
    track: '',
    scrollContainer: '',
    playwrightFrom: '',
    durationMs: 240,
    expectDark: false,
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
    else if (a === '--scroll-container') opts.scrollContainer = argv[++i] || ''
    else if (a === '--playwright-from') opts.playwrightFrom = argv[++i] || ''
    else if (a === '--duration-ms') opts.durationMs = Math.max(80, Number(argv[++i]) || 240)
    else if (a === '--expect-dark') opts.expectDark = true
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
      const req = createRequire(pkgPath)
      return req('playwright')
    } catch {
      // try next candidate
    }
  }
  try {
    const req = createRequire(import.meta.url)
    return req('playwright')
  } catch {
    console.error(
      'craft-ui verify-motion error: could not resolve "playwright".\n' +
        'Install it in your project (`npm i -D playwright && npx playwright install chromium`) or pass `--playwright-from <package-dir>`.',
    )
    process.exit(2)
  }
}

function distXY(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y)
}

async function waitAnimationsSettled(page, maxMs = 1200) {
  const deadline = Date.now() + maxMs
  while (Date.now() < deadline) {
    const running = await page.evaluate(() =>
      document.getAnimations().some((a) => {
        if (a.playState !== 'running') return false
        const timing = a.effect?.getComputedTiming?.()
        return timing && timing.iterations !== Infinity
      }),
    )
    if (!running) break
    await page.waitForTimeout(40)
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

async function main() {
  const opts = parseArgs(process.argv.slice(2))
  if (!opts.url) {
    console.error(
      'Usage: node verify-motion.mjs --url <http://...> [--out <dir>] [--wait-for <sel>] [--root <sel>] ' +
        '[--click <sel>] [--interrupt-click <sel>] [--track <sel>] [--duration-ms 240] [--expect-dark] [--playwright-from <dir>]',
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
  const report = {
    url: opts.url,
    outDir: opts.out,
    overflow: {},
    darkLuminance: null,
    darkModeOk: true,
    interruption: null,
    slowMoCaptured: false,
    reducedMotionOk: false,
    offscreenRunning: [],
    errors,
  }

  const attachErrorListeners = (p, label) => {
    p.on('console', (m) => {
      if (m.type() === 'error') errors.push(`${label} console: ${m.text()}`)
    })
    p.on('pageerror', (e) => errors.push(`${label} pageerror: ${e.message}`))
  }

  try {
    // 1. Desktop Light (1280x800)
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, colorScheme: 'light' })
    const page = await ctx.newPage()
    attachErrorListeners(page, 'desktop-light')

    await page.goto(opts.url, { waitUntil: 'domcontentloaded' })
    await page.waitForSelector(opts.waitFor)
    await page.waitForTimeout(350)
    await page.screenshot({ path: resolve(opts.out, '01-desktop-light.png') })

    report.overflow.desktopLight = await page.evaluate(() => ({
      scrollW: document.documentElement.scrollWidth,
      innerW: window.innerWidth,
      ok: document.documentElement.scrollWidth <= window.innerWidth,
    }))

    // Optional: 0.1x slow-mo filmstrip + numeric mid-flight interruption check
    if (opts.click) {
      const cdp = await ctx.newCDPSession(page)
      await cdp.send('Animation.enable')
      const before = opts.track ? await readTrackPosSafe(page, opts.track) : null
      await page.screenshot({ path: resolve(opts.out, 'motion-00-before.png') })

      await cdp.send('Animation.setPlaybackRate', { playbackRate: 0.1 })
      await page.locator(opts.click).first().click()
      await page.waitForTimeout(Math.round(opts.durationMs * 3))
      await page.screenshot({ path: resolve(opts.out, 'motion-01-slow-30.png') })
      await page.waitForTimeout(Math.round(opts.durationMs * 3.5))
      await page.screenshot({ path: resolve(opts.out, 'motion-02-slow-65.png') })
      await cdp.send('Animation.setPlaybackRate', { playbackRate: 1 })
      await waitAnimationsSettled(page, 1200)
      await page.screenshot({ path: resolve(opts.out, 'motion-03-settled.png') })
      report.slowMoCaptured = true

      const target = opts.track ? await readTrackPosSafe(page, opts.track) : null

      if (opts.interruptClick) {
        await page.locator(opts.interruptClick).first().click()
        await waitAnimationsSettled(page, 1200)

        const startPos = opts.track ? await readTrackPosSafe(page, opts.track) : before
        await page.locator(opts.click).first().click()
        await page.waitForTimeout(Math.max(45, Math.round(opts.durationMs * 0.28)))
        const midPos = opts.track ? await readTrackPosSafe(page, opts.track) : null
        await page.locator(opts.interruptClick).first().click()
        await waitAnimationsSettled(page, 1200)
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

    report.offscreenRunning = await scrollAndMeasureOffscreen(page, opts.scrollContainer)
    await ctx.close()

    // 2. Desktop Dark (1280x800)
    const darkCtx = await browser.newContext({ viewport: { width: 1280, height: 800 }, colorScheme: 'dark' })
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
    await darkPage.screenshot({ path: resolve(opts.out, '02-desktop-dark.png') })
    await darkCtx.close()

    // 3. Mobile Light (390x844) + Real Reduced-Motion Pass
    const mobCtx = await browser.newContext({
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
    report.reducedMotionOk = mediaReduced
    await mobPage.screenshot({ path: resolve(opts.out, '03-mobile-reduced.png') })
    await mobCtx.close()
  } finally {
    await browser.close()
  }

  console.log(JSON.stringify(report, null, 2))
  const failed =
    errors.length > 0 ||
    !report.overflow.desktopLight?.ok ||
    !report.overflow.desktopDark?.ok ||
    !report.overflow.mobile?.ok ||
    !report.darkModeOk ||
    !report.reducedMotionOk ||
    report.interruption?.reversedCleanly === false ||
    report.offscreenRunning.length > 0
  process.exit(failed ? 1 : 0)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
