---
name: craft-ui
description: >-
  Opinionated UI, UX, and physical motion engineering skill for React, Vue 3,
  and CSS/Tailwind web apps. Enforces DESIGN.md token lock, 8 interactive
  states, zero-slop craft, interruptible spring motion, deterministic zero-dep
  craft linting (.vue/.tsx/.jsx/.css), and live Chrome + 0.1x slow-mo +
  mid-flight interruption verification with a ruthless rewrite-if-ugly gate.
  Use for any frontend build, redesign, motion work, UX polish, or visual review.
---

# craft-ui — Design Engineering & Physical Motion Skill

Read your project's `DESIGN.md` first (if none exists, bootstrap one from `templates/DESIGN.md` and `templates/tokens.css` so color, typography, surface, curve, duration, and spring tokens are locked before editing UI).

Load only the reference doc(s) needed for the current task:

- **Building CSS / WAAPI / React (`motion` + Radix) / Vue 3 (`motion-v` + `reka-ui`) animations** → [references/motion-recipes.md](references/motion-recipes.md)
- **Coordinating groups, exits, interruption, or offscreen GPU/RAF performance** → [references/choreography-and-interrupt.md](references/choreography-and-interrupt.md)
- **8 interactive states, form ergonomics, materiality, dark-mode parity, AI streaming UX, or hostile data** → [references/craft-and-states.md](references/craft-and-states.md)
- **Live Chrome, 0.1x slow-mo filmstrip, state-machine workbench, and rewrite rubric** → [references/browser-verification.md](references/browser-verification.md)

---

## 1. Stack & Dependency Reality Check

- **Inspect `package.json` first**: Never assume libraries that are not installed. Match the host project's actual stack:
  - **React**: `motion/react` (or `framer-motion`) + Radix UI / Base UI / Aria primitives (`whileTap`, `layoutId`, `var(--radix-popper-transform-origin)`).
  - **Vue 3**: `motion-v` + `reka-ui` (`:while-press`, `:layout-id`, `var(--reka-popper-transform-origin)` — never React's `whileTap`).
  - **Zero-dep CSS / Tailwind / Vanilla**: CSS transitions, `@starting-style`, `clip-path`, `grid-template-rows: 0fr -> 1fr`, and WAAPI (`el.animate()`).
- **Motion install gate**: Only add a physics spring library when the surface genuinely needs interruptible springs, shared-element `layoutId` morphs, `popLayout` list reflow, or velocity-seeded drag release.
- **No hand-rolled overlays**: Use accessible headless primitives (`Radix UI`, `reka-ui`, `Base UI`, `Headless UI`) for focus trap, Escape handling, and portal stacking.

---

## 2. Motion Decision Gate (Run In Order Before Coding)

1. **Frequency gate**:
   - **100+ times/day** (keyboard shortcuts, command palette, typing) → **Zero animation.**
   - **Tens of times/day** (row hover, tab body switch) → Instant or `<= 150ms` opacity/color wash only. Tab *indicator* may glide.
   - **Occasional** (modals, drawers, toasts, expandable panels, lightboxes) → Standard motion (`150–360ms`, sheets up to `450ms`).
   - **Rare / first-time** (empty states, onboarding, success confirmation, file drag-drop) → Expressive spring & delight budget.
2. **Purpose gate**: Name it in one term (`Feedback`, `Spatial continuity`, `State indication`, `Prevent teleport`, `Explanation`, `Delight`). No clear purpose = delete the animation.
3. **Tool ladder (cheapest tool that carries the physics)**: CSS transition → CSS `@starting-style` / `clip-path` → WAAPI (`el.animate()`) → `motion` / `motion-v` (real springs, shared `layoutId`, `popLayout`, velocity gestures).

---

## 3. Mandatory 6-Step Execution Loop

1. **Pre-Flight Audit**: Inspect target files, `package.json`, `DESIGN.md`, test contracts, and current rendered screenshots. Name every flat, cluttered, duplicated, or broken detail before writing code.
2. **4-Line Motion Thesis** (before coding): **Focal moment** (1–2 authored touches) · **Continuity** (`layoutId` / spatial direction) · **Feedback** (press, switch, copy/confirm, drag-drop) · **Stillness & Budget** (what stays still, GPU-only properties, offscreen pause, reduced motion).
3. **Implement Cleanly**: Follow exact recipes in `references/`. Use semantic design tokens (`var(--*)`) — never scatter raw `#hex`, `rgb()`, magic `ms`, or `cubic-bezier()` inside component stylesheets.
4. **Mechanical Craft Audit & Build**:
   ```bash
   node <path-to-craft-ui>/scripts/audit-ui-craft.mjs --check-skill <changed-files-or-dirs>
   ```
   Then run the host project's unit tests, typecheck, and production build.
5. **Live Browser, 0.1x Slow-Mo & Interruption Verification**:
   Run [scripts/verify-motion.mjs](scripts/verify-motion.mjs) against the live dev server (Desktop Light/Dark `1280×800`, Mobile Reduced-Motion `390×844`, `0.1x` slow-mo frames, numeric mid-flight interruption reversal, offscreen infinite-loop budget, zero console/page errors, zero horizontal overflow).
6. **Ruthless "Ugly = Rewrite" Gate**:
   Visually inspect EVERY captured PNG against the rubric in [references/browser-verification.md](references/browser-verification.md). **If any screen looks flat, cramped, AI-templated, or stiff in motion — discard that part, rewrite it, rebuild, and re-verify in Chrome.**

---

## 4. Before You Finish (Mechanical Checklist)

| Defect | Exact Fix |
| --- | --- |
| `transition: all` or `transition-all` | Name exact GPU properties (`transform, opacity`) |
| `scale(0)` on any container/modal/popover | `scale(0.96–0.98)` + `opacity: 0` (`0.25` only for micro icon morphs) |
| `ease-in` on UI, or weak bare `ease-out` | Strong ease-out token (`cubic-bezier(0.23, 1, 0.32, 1)`) |
| `animation:` on `:hover` / `.active` / `.open` | Interruptible CSS transition or spring |
| `:active` scale without `:not(:disabled)` | `:not(:disabled):active { transform: scale(0.96); }` |
| Ungated `:hover` transform/scale | Gate inside `@media (hover: hover) and (pointer: fine)` |
| `whileTap` inside Vue `motion-v` | Use `:while-press` (`whilePress`) in Vue; `whileTap` is React-only |
| `initial` or `exit` on a `layoutId` / `layout-id` element | Remove them from the shared element so flight does not conflict |
| `<AnimatePresence mode="wait">` on lists or quick swaps | Use `mode="popLayout"` (parent `position: relative`) |
| Headless overlay using CSS `transition` without `forceMount` | Use `forceMount` / `force-mount` + `AnimatePresence` or `<Transition>` |
| Closing overlay still swallowing clicks | Apply `pointer-events: none` immediately on exit |
| `bounce > 0` outside drag/flick release | Keep `bounce: 0` (use duration + ease-out for opacity/color) |
| `motion` / `motion-v` without `<MotionConfig reducedMotion="user">` | Wrap root + branch `useReducedMotion()` whenever animating `blur()` |
| Updating parent `--css-var` during drag | Write `transform` directly on the dragged element or use `MotionValue` |
| `overflow-x: hidden` on `html`/`body` | Use `overflow-x: clip` so `position: sticky` stays intact |
| Raw `#hex`, `rgb()`, or magic `ms` in feature CSS | Semantic CSS custom properties owned by `tokens.css` |
| Infinite/RAF loop still running offscreen | Gate with `IntersectionObserver` + full cleanup on unmount |
