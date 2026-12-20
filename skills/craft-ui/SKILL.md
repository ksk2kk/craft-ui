---
name: craft-ui
description: >-
  Library-first UI, UX, and physical motion engineering suite for React, Vue 3,
  and CSS/Tailwind. Routes agents to 30+ GitHub-verified MIT/Apache-2.0 open-source
  HCI & motion libraries (motion, motion-v, motion-primitives, inspira-ui, magicui,
  smoothui, kokonutui, coss, diceui, kibo-ui, lucide-animated, vaul, sonner,
  number-flow, cmdk, lenis, paper-shaders, cobe, rive) instead of hand-rolling
  cheap imitations—enforced by PostToolUse lint hooks, read-only craft-critic
  review, DESIGN.md token extraction, and live Chrome 0.1x slow-mo + WCAG contrast
  verification. Use for any frontend build, redesign, animation upgrade, UX polish,
  or visual review.
---

# craft-ui v0.2 — Library-First Design Engineering & Physical Motion Suite

## Law #0: Never Hand-Roll Complex HCI Physics From Scratch

**Stop hand-writing mediocre raw CSS/JS drawers, fake toast stacks, clunky counters, dashed upload boxes, or stiff modals.**
Real interaction quality comes from pulling battle-tested MIT/Apache-2.0 open-source motion & HCI libraries from GitHub (via `scripts/recommend-motion.mjs` and `registry/oss-stack.json`) and **re-skinning them 100% to the project's `DESIGN.md` tokens** so they feel native—not stitched together and not cheap.

Load only the reference doc(s) needed for the current task:

- **30+ GitHub-verified OSS motion & HCI libraries + Pull & Re-Skin Protocol** → [references/open-source-motion-stack.md](references/open-source-motion-stack.md)
- **Core React (`motion` + Radix) / Vue 3 (`motion-v` + `reka-ui`) / CSS motion recipes** → [references/motion-recipes.md](references/motion-recipes.md)
- **Choreography, mid-flight interruption, and offscreen GPU/RAF performance** → [references/choreography-and-interrupt.md](references/choreography-and-interrupt.md)
- **8 interactive states, form ergonomics, materiality, dark-mode parity, AI streaming UX, and hostile data** → [references/craft-and-states.md](references/craft-and-states.md)
- **Live Chrome, 0.1x CSS+JS slow-mo, WCAG contrast audit, HTML report, and rewrite rubric** → [references/browser-verification.md](references/browser-verification.md)

---

## 1. Command Modes

| Command | Action | Write Access |
| --- | --- | --- |
| `craft init` | Run `scripts/init-design-md.mjs <dir> --out DESIGN.md` to scan existing tokens, fonts, motion vars, and components into a locked `DESIGN.md` contract. | Writes `DESIGN.md` draft |
| `craft stack` | Run `scripts/recommend-motion.mjs --need <categories> <dir>` to match project stack (React/Vue) to exact GitHub MIT/Apache-2.0 HCI libraries & CLI registries. | **Read-only** |
| `craft build` / `craft polish` | Full 6-step loop: pre-flight audit → OSS library selection (`recommend-motion.mjs`) → pull & re-skin to `DESIGN.md` → 24-rule lint → live Chrome verification → `craft-critic`. | Normal edits |
| `craft animate` | Upgrade flat/lifeless surfaces by pulling real open-source interaction primitives (`motion-primitives`, `inspira-ui`, `vaul`, `sonner`, `number-flow`, `lucide-animated`, `paper-shaders`) and verifying at `0.1x` slow-mo. | Normal edits |
| `craft audit` | Static 24-rule lint (`audit-ui-craft.mjs`) + live DOM WCAG contrast, tap-target, dark luminance, and offscreen loop scan (`verify-motion.mjs --audit-dom`). | **Read-only** |
| `craft critique` | Invoke independent read-only `craft-critic` subagent (`agents/craft-critic.md`) against live screenshots & `report.html` → `VERDICT: SHIP \| POLISH \| REWRITE`. | **Read-only** |
| `craft learn` | Distill repeated user taste/motion corrections directly into `DESIGN.md` and token rules. | Updates `DESIGN.md` on confirmation |

---

## 2. Hard Enforcement Mechanisms

1. **Automatic `PostToolUse` Hook (`hooks/post_edit_audit.mjs`)**: In Antigravity (`hooks.json`) and Claude Code (`hooks/hooks.json`), EVERY edit to `.vue`, `.tsx`, `.jsx`, `.css`, `.scss`, or `.html` is immediately checked against 24 deterministic craft rules (raw `#hex`, Tailwind magic `p-[13px]`/`text-[#333]`, `z-[9999]`, missing `<button type>`, unlabeled icon buttons, `transition: all`, `scale(0)`, ungated hover motion, `bounce > 0` on non-drag, layout `@keyframes`, `AnimatePresence mode="wait"`, missing `prefers-reduced-motion`). Violations are injected straight back into the turn.
2. **Independent Read-Only Visual Critic (`agents/craft-critic.md`)**: Audits captured screenshots, `report.html`, and source diffs to issue `VERDICT: SHIP | POLISH | REWRITE`. Explicitly flags cheap hand-rolled imitations where a real OSS library should have been used. After a `REWRITE` veto, a fresh `craft-critic` pass MUST inspect post-fix screenshots (never self-approve). Without subagent support, mark `MODE: DEGRADED` and require explicit human sign-off on `report.html`.

---

## 3. Motion Decision Gate

1. **Frequency gate**:
   - **100+ times/day** (keyboard shortcuts, `cmdk` command palette, typing) → **Zero or `<= 120ms` opacity-only motion.**
   - **Tens of times/day** (row hover, tab body switch) → Instant or `<= 150ms` wash; tab *indicator* glides with spring physics.
   - **Occasional** (Vaul drawers, modals, Sonner toasts, disclosures, lightboxes, steppers) → Standard authored motion (`150–360ms`, bottom sheets `450ms`).
   - **Rare / high-impact** (onboarding tours, empty states, file dropzone, pricing odometer, AI hero shaders) → Full open-source tactile delight budget.
2. **Purpose gate**: Name it in one term (`Feedback`, `Spatial continuity`, `State indication`, `Prevent teleport`, `Explanation`, `Delight`). No clear purpose = delete the animation.
3. **Library-first rule**: For drawers (`vaul`/`vaul-vue`), toasts (`sonner`/`vue-sonner`), counters (`@number-flow/*`), animated icons (`pqoqubbw/icons`), command menus (`cmdk`), drag/sort (`@dnd-kit/core`, `@formkit/drag-and-drop`, `diceui`), micro-interactions (`motion-primitives`, `smoothui`, `inspira-ui`, `kokonutui`, `coss`, `magicui`, `kibo-ui`), smooth scroll (`lenis`), tours (`driver.js`), and shaders (`@paper-design/shaders`, `cobe`, `rive`) — **install & re-skin the real MIT/Apache-2.0 library instead of hand-writing a stiff imitation**.

---

## 4. Mandatory 6-Step Execution Loop

1. **Pre-Flight Audit**: Read `DESIGN.md` (or run `craft init`), inspect `package.json`, existing components, and current rendered screenshots. Name every flat, cramped, or cheap detail.
2. **OSS Stack Selection & 4-Line Motion Thesis**:
   ```bash
   node <path-to-craft-ui>/scripts/recommend-motion.mjs --need <categories> <project-dir>
   ```
   State the 4-line Motion Thesis: **OSS Primitives Chosen** · **Focal Moment** (1–2 signature touches) · **Continuity & Feedback** · **Stillness & GPU/A11y Budget**.
3. **Pull, Re-Skin & Implement**: Install or pull components via CLI, strip third-party demo neon/hardcoded colors, lock 100% of surfaces/radii/durations/springs to `DESIGN.md`, and verify all 8 interactive states.
4. **Mechanical Craft Audit & Build**:
   ```bash
   node <path-to-craft-ui>/scripts/audit-ui-craft.mjs --check-skill <changed-files-or-dirs>
   ```
   Run project unit tests, typecheck, and production build.
5. **Live Chrome + 0.1x CSS/JS Slow-Mo + WCAG + Interruption Verification**:
   ```bash
   node <path-to-craft-ui>/scripts/verify-motion.mjs \
     --url http://127.0.0.1:5173/ \
     --out /tmp/craft-ui-review \
     --wait-for '[data-testid="app-ready"]' \
     --click '<trigger>' --interrupt-click '<reverse>' --track '<moving-el>' \
     --expect-dark
   ```
   Inspect `<out>/report.html` and every captured PNG (`01-desktop-light.png`, `02-desktop-dark.png`, `03-mobile-reduced.png`, `motion-00..03`).
6. **Ruthless `craft-critic` ("Ugly = Rewrite") Gate**:
   Review live evidence against [references/browser-verification.md](references/browser-verification.md) via `craft-critic`. **If any screen feels flat, cheap, hand-hacked, or stiff — throw that part away, pull the right open-source primitive, re-skin it cleanly, rebuild, and re-verify in Chrome.**
