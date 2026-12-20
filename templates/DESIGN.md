# DESIGN.md — Project Design & Motion Contract

Copy this file to your repository root and fill in your brand palette so every engineer and coding agent builds from one source of truth.

---

## 1. Visual Hierarchy & Materiality

- **Canvas & Surfaces**: Neutral grayscale base with 3-tier ink contrast (`--ui-ink`, `--ui-ink-2`, `--ui-ink-3`).
- **Single Primary Action**: One clear high-contrast primary CTA per view; secondary utilities stay quiet.
- **Dark Mode Parity**: Deep slate canvas (`#0f1116`), off-white ink (`#f2f4f8`), surfaces step `+3%` lighter per elevation rung with crisp inset hairline rings instead of heavy drop shadows.

---

## 2. Motion Tokens

```yaml
durations:
  instant: 110ms     # active press, icon bounce-back
  fast: 150ms        # hover tint, tab wash, quick exit
  base: 240ms        # popovers, tooltips, accordions, icon morph
  slow: 360ms        # dialog entrance, card expand
  sheet: 450ms       # mobile bottom sheets / drawers
  hold: 2000ms       # hold-to-confirm destructive progress

curves:
  ease-out: cubic-bezier(0.23, 1, 0.32, 1)
  ease-in-out: cubic-bezier(0.77, 0, 0.175, 1)
  ease-drawer: cubic-bezier(0.32, 0.72, 0, 1)

springs:
  default: { type: spring, duration: 0.4, bounce: 0 }
  snappy: { type: spring, duration: 0.3, bounce: 0 }
  flick-release: { type: spring, duration: 0.38, bounce: 0.16 } # drag release only
```

---

## 3. Hard Guardrails

1. Feature CSS uses semantic `var(--*)` tokens only — raw `#hex`, `rgb()`, magic `ms`, and `cubic-bezier()` live exclusively in `tokens.css`.
2. Every interactive control implements all 8 states (`default`, `hover`, `focus-visible`, `active`, `disabled`, `loading`, `error`, `success`).
3. Hover transforms are gated inside `@media (hover: hover) and (pointer: fine)`; press scales exclude `:disabled`.
4. All animations respect `prefers-reduced-motion: reduce` (both CSS media query and `<MotionConfig reducedMotion="user">` + `useReducedMotion()` for blur).
5. No continuous animation runs offscreen (`IntersectionObserver` pause + unmount cleanup).
