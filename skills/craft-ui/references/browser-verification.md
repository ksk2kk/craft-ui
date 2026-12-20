# Live Browser, 0.1x Slow-Mo, State-Machine & Rewrite Gate

**Builds and unit tests prove code compiles — never that the UI looks refined or moves smoothly.** Every UI change must pass live browser inspection before sign-off.

---

## 1. Automated Playwright Verification (`scripts/verify-motion.mjs`)

Run against your live dev server (auto-resolves `playwright` from your workspace `node_modules` or `--playwright-from <dir>`):

```bash
node skills/craft-ui/scripts/verify-motion.mjs \
  --url http://127.0.0.1:5173/ \
  --out /tmp/craft-ui-review \
  --wait-for '[data-testid="app-ready"]' \
  --click '[role="tab"]:nth-of-type(2)' \
  --interrupt-click '[role="tab"]:nth-of-type(1)' \
  --track '[data-testid="tab-indicator"]' \
  --duration-ms 240 \
  --expect-dark
```

Authenticated & drag flags: `--storage-state auth.json` (Playwright session), `--header "Authorization: Bearer ..."`, `--drag-from <sel> --drag-to <sel>` (captures `motion-drag-near.png` & `motion-drag-over.png`), `--fail-on-dom-audit` (turns WCAG contrast / mobile tap-target findings into hard CI failures).

What `verify-motion.mjs` checks and enforces (exits non-zero on ANY failure):

1. **Desktop Light (`1280×800`)**, **Desktop Dark (`1280×800`, `colorScheme: 'dark'`)**, and **Mobile Reduced-Motion (`390×844`)** screenshots — with `console.error` / `pageerror` listeners AND `scrollWidth <= innerWidth` overflow checks on **all three** viewports.
2. **Dark-mode luminance verification** (`--expect-dark`): confirms computed page background luminance actually drops `< 0.25` in dark mode (catches pages silently stuck in light mode).
3. **Real CSS + JS `0.1x` Slow-Mo Filmstrip** (`motion-00-before.png`, `motion-01-slow-30.png`, `motion-02-slow-65.png`, `motion-03-settled.png`): combines CDP `Animation.setPlaybackRate(0.1)` (for CSS/WAAPI) with an automatic `performance.now` / `requestAnimationFrame` virtual clock shim (so `motion` / `motion-v` JS springs ALSO slow to `0.1x` with zero app code edits!).
4. **Real Mid-Flight Interruption Test**: captures `before` & settled `target` coordinates numerically, resets, clicks `--click`, interrupts at ~28% of `--duration-ms`, clicks `--interrupt-click`, waits until animations settle, and asserts `mid` was strictly between `before` and `target` AND `after` returned within `1px` of `before`.
5. **Real DOM WCAG 2.1 Contrast, `44px` Hit-Target & Scrolled Sticky-Overlap Scanner**: computes true composited foreground/background WCAG ratios (`>= 4.5:1` body, `>= 3:1` large) across Light, Dark, and Mobile viewports, measures effective mobile tap targets (`>= 44px`, accounting for `::before`/`::after` invisible hit-target expanders; configurable via `--min-tap-target`), and scrolls mobile viewports (`y = 160px`) to flag overlapping stacked `position: sticky` / `fixed` headers (`stickyOverlapIssues`).
6. **Single-Page HTML Review Sheet (`<out>/report.html`)**: stitches all screenshots, `0.1x` slow-mo frames, interruption telemetry, WCAG contrast results, and offscreen loop diagnostics into one inspectable page.
7. **Offscreen Infinite-Loop & RAF Budget**: auto-detects the actual scrollable container (or `--scroll-container <sel>`), scrolls down, waits `600ms` for finite transitions to settle, and fails if any infinite/long (`> 2000ms`) CSS/WAAPI animations remain `running` offscreen (`offscreenRunning.length > 0`).

---

## 2. Diagnosing 0.1x Slow-Mo Flaws

| 0.1x Slow-Mo Symptom | Root Cause | Fix |
| --- | --- | --- |
| Text/icon snaps in or out while container still moves | Content unmounts/mounts without coordinated fade | Fade inner content on the same timing family |
| Content clipped while container grows | Content inserted before room opens | Coordinate with `layout` or brief opacity entrance |
| Blank hole before container finishes closing | Content removed before collapse completes | Keep content inside `<AnimatePresence>` during exit |
| `1px–2px` shift on first or last frame | GPU layer promoted & dropped | Add specific `will-change: transform` on that element only |
| Popup scales from center instead of trigger | Missing origin variable | `transform-origin: var(--radix-popper-transform-origin)` / `var(--reka-popper-transform-origin)` |
| Shared `layoutId` flashes mid-flight | Element carries `initial` or `exit` | Remove `initial`/`exit` from the shared element |
| Height snaps on first open, animates after | Initial measured height was `0` | Pass `initial={false}` (`:initial="false"`) and initial `'auto'` |
| Background click swallowed while modal fades | Scrim still receives pointer events | Set `pointer-events: none` immediately on exit |

---

## 3. Disposable State-Machine Workbench (For Complex Components)

When polishing a multi-state card, dropzone, or modal:

1. Mount the **untouched real component** on a single temporary dev route (`/__dev/states/<name>`) at its exact production container width.
2. Feed realistic product-shaped fixtures (`default`, `loading` held still, `empty`, `error`, `long-text`, `readonly`, `disabled` — never `"Test item 1"`).
3. Switch states via `?__state=<id>` with a bare switcher visibly outside the design system.
4. Flip through EVERY state after each edit, then **delete the entire throwaway folder in one step** and verify clean `git status`.

---

## 4. Ruthless "Ugly = Rewrite" Self-Critique Rubric

Inspect EVERY captured PNG visually and grade bluntly:

| Check | Ship Bar | Fail → Rewrite Immediately |
| --- | --- | --- |
| **1-Second Hierarchy** | Task and single primary CTA are obvious immediately. | Competing bright buttons, noisy chrome, unclear focus. |
| **Material & Depth** | Crisp hairlines, top specular rims, dark elevation steps lighter. | Flat gray boxes, glaring light pills in dark mode, card-in-card borders. |
| **Physical Continuity** | Gliding indicators, origin-anchored popups, magnetic dropzone, smooth reflow. | Abrupt teleports, lifeless static boxes, cheap 1px gimmicks. |
| **Interruptibility & Speed** | Rapid reversals redirect cleanly; exits snappy; zero offscreen burn. | Snap-to-end jumps, locked clicks, sluggish `> 300ms` menus. |
| **Visual Clarity** | Scannable labels, structured data, zero redundant explanatory prose. | Raw delimited strings, duplicate entry buttons, wordy helper walls. |
| **Mobile (`390px`) & Edge Data** | Zero overflow, `>= 44px` tap targets, clean long-text wrapping. | Clipped headers, horizontal scroll, broken avatars, crushed inputs. |

**Hard rule**: If a rendered screen still looks flat, cramped, or "AI-templated", **discard that implementation, rewrite it, rebuild, and re-inspect in Chrome**.
