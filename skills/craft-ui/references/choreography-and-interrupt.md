# Choreography, Interruption & Offscreen Performance

Load when coordinating multiple moving elements, fixing mid-flight animation jumps, or profiling GPU/memory burn.

---

## 1. Casting & Relationships (Cut Moving Parts First)

Assign every moving element one role before writing a single delay:

| Role | Element | Treatment |
| --- | --- | --- |
| **Lead** | Primary focus (title, expanded card, new view) | Moves first, travels farthest, settles last |
| **Support** | Secondary metadata or CTAs | Shorter distance, arrives right behind lead |
| **Decoration** | Pills, badges, hairlines, ambient washes | Opacity fade only, or static |
| **Static** | Surrounding chrome, containers whose content moves | Does not animate |

### Choreography Laws

1. **One entrance per container**: If a panel/modal slides or scales in, its children are already visible inside. Never animate a container AND stagger its children.
2. **Never uniform stagger**: Equal `i * 80ms` gaps feel robotic. Use shrinking steps (`0ms`, `40ms`, `72ms`, `96ms`, `116ms`), cap total stagger at `<= 240ms` on product UI (first 5–6 visible items only), and never stagger high-frequency menus, dropdowns, or keyboard views.
3. **Pair relationships**:
   - **Together** (default): Same start & timing family. Exiting items leave flow immediately (`mode="popLayout"`) so siblings close the gap in parallel.
   - **Overlap**: Second beat begins while lead is still traveling (hero / empty state).
   - **Sequence**: Only when simultaneous overlap visually collides (dense view changing both width & height). Overlap the handoff slightly so it reads as one gesture, not a queue.
   - **Carry**: Animate the parent container and let children ride along.
4. **Adaptive duration**: When container size delta varies widely, clamp duration by delta (`clamp(0.15s, Math.abs(deltaH) / 500, 0.27s)`).
5. **Direction & symmetric exits**: Forward enters right / exits left; back enters left / exits right (`custom` on `AnimatePresence`). Closing exits simultaneously (never reverse-stagger) along the reverse of the entrance path.
6. **Never block clicks**: Everything visible is immediately interactive.

---

## 2. Interruption Engineering

Users close menus mid-open, click a 3rd tab before the 2nd settles, and press Escape halfway. Test EVERY interactive animation by interrupting at **30% and 70%**, toggling **5× in 1 second**, pressing `Escape` mid-flight, and clicking behind closing scrims.

| Symptom | Root Cause | Exact Fix |
| --- | --- | --- |
| Jumps to 100% open, then closes | `@keyframes` always start at frame 0 | CSS transition (`forceMount` + exit wrapper) or spring animation |
| Restarts from zero on every click | Changing `key` or remounting element | Keep element mounted and update reactive state |
| Clicks ignored mid-transition | `isAnimating` guard or disabled trigger | Delete the guard; state updates immediately on click |
| New view stalls waiting for old exit | `<AnimatePresence mode="wait">` | Switch to `mode="popLayout"` or `mode="sync"` |
| Page behind unclickable during close | Closing overlay captures pointer events | Apply `pointer-events: none` the instant close starts |
| Re-opens or vanishes after rapid clicks | Stale `setTimeout` / `transitionend` | Cancel pending timers on every change and re-check live state |
| Drawer stops dead on catch/release | Fixed CSS duration from zero speed | Velocity-seeded spring (`useMotionValue` + `animate`) |

---

## 3. Offscreen Pause, Frame Caps & Memory-Leak Hardening

1. **Zero offscreen infinite/long animations (`offscreenRunning.length === 0`)**:
   - Observe any continuous loop (skeleton shimmer, ambient pulse, canvas/WebGL) with `IntersectionObserver` (`threshold: 0.01`) toggling `.is-offscreen`:
     ```css
     .is-offscreen,
     .is-offscreen::before,
     .is-offscreen::after {
       animation-play-state: paused !important;
     }
     ```
   - Cancel `requestAnimationFrame` loops when offscreen or `document.hidden`, resume on intersection, and **clamp delta `dt = Math.min(rawDt, 50)`** so background tab resume never explodes spring math.
2. **Strict unmount cleanup**: Cancel all RAF/timers/intervals, disconnect every `ResizeObserver` / `IntersectionObserver` / `MutationObserver`, remove all `window`/`document` listeners by exact reference, and guard async work with `let disposed = false` (React `useEffect` cleanup / Vue `onBeforeUnmount`).
3. **`will-change` restraint**: Never `will-change: all` or static-list `will-change`. Apply specific `will-change: transform` ONLY after observing a `1–2px` layer-promotion shift in 0.1x slow-mo.
4. **Idle attention hints**: Wait `>= 2.5s` before first run, repeat `>= 6s`, pause immediately on interaction, stop under reduced motion, never loop past `5s` without a visible pause control.
