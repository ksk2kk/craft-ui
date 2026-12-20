# Changelog

## 0.2.1 (2026-12-20)

- **Dogfooding Hardening in `verify-motion.mjs`**:
  - Raised default mobile tap-target audit floor from `32px` to Apple HIG / WCAG `44px` (`--min-tap-target 44`) while inspecting `::before`/`::after` absolute hit-target expanders so invisible touch expansion passes cleanly without false positives.
  - Added mobile scrolled sticky-header collision detector (`stickyOverlapIssues`): scrolls mobile viewport by `160px` and fails `--fail-on-dom-audit` if any stacked `position: sticky`/`fixed` bars overlap vertically by `> 1.5px`.
  - Wired explicit `--settle-ms` CLI flag and upgraded `waitAnimationsSettled()` to wait for consecutive stable `--track` frames so JS `rAF` springs (`motion` / `motion-v`) settle cleanly to `0px` error without flaky early reads.

## 0.2.0 (2026-12-20)

- **Library-First Architecture & 34-Repo GitHub-Verified Open-Source Motion/HCI Registry**:
  - Added **Law #0 (Library-First, Pull & Re-Skin to `DESIGN.md`)**: instructs agents to stop hand-rolling stiff CSS/JS drawers, fake toast stacks, counters, or dashed dropzones and instead pull battle-tested permissive open-source GitHub libraries and re-skin them to the project's `DESIGN.md` tokens.
  - Added `skills/craft-ui/registry/oss-stack.json` — **34 live-verified MIT / Apache-2.0 GitHub repositories** across 16 HCI/motion categories (React, Vue 3, Vanilla: `motion`, `motion-v`, `motion-primitives`, `inspira-ui`, `magicui`, `smoothui`, `kokonutui`, `coss`, `diceui`, `kibo-ui`, `pqoqubbw/icons` (`lucide-animated`), `vaul`/`vaul-vue`, `sonner`/`vue-sonner`, `number-flow`, `cmdk`, `reka-ui`, `base-ui`, `radix-ui`, `shadcn/ui`, `shadcn-vue`, `dnd-kit`, `formkit/drag-and-drop`, `react-dropzone`, `auto-animate`, `lenis`, `embla-carousel`, `driver.js`, `paper-design/shaders`, `cobe`, `rive-wasm`, `animejs`, `tresjs`) plus a 4-repo license watch-list (`react-bits`, `vue-bits`, `animate-ui`, `GSAP`).
  - Added zero-dependency project-aware CLI `skills/craft-ui/scripts/recommend-motion.mjs` (`craft stack` / `craft-ui-recommend`) that detects React vs Vue 3 & existing packages from `package.json` and outputs exact GitHub repos, install/registry commands, and re-skin rules.
  - Rewrote `skills/craft-ui/references/open-source-motion-stack.md` around the 16-category routing table and 5-step Pull & Re-Skin protocol.
- **Hard Enforcement Mechanisms**:
  - Added automatic `PostToolUse` craft & motion guard hooks for both Antigravity (`hooks.json`) and Claude Code (`hooks/hooks.json` + `hooks/post_edit_audit.mjs`) that immediately audit every edited `.vue`/`.tsx`/`.jsx`/`.css`/`.scss`/`.html` file against 24 deterministic rules.
  - Added independent read-only visual & motion critic subagent (`agents/craft-critic.md`, `tools: Read, Grep, Glob`) issuing parseable `VERDICT: SHIP | POLISH | REWRITE`, explicitly flagging cheap hand-rolled imitations, and enforcing anti-self-approval after a veto.
  - Added executable deterministic eval harness (`evals/cases.json` + `evals/run_evals.mjs`) covering Antigravity/Claude hooks, `init-design-md`, v0.2 linter rules, React/Vue `recommend-motion`, and manifest alignment.
- **Design System Scanner & Linter v0.2**:
  - Added `skills/craft-ui/scripts/init-design-md.mjs` (`craft init` / `craft-ui-init`) to extract tokens, fonts, motion vars, dark mode, and reusable components from existing React/Vue/Tailwind repos into `DESIGN.md`.
  - Expanded `audit-ui-craft.mjs` to 24 deterministic rules (adding Tailwind arbitrary magic values `p-[13px]`/`text-[#333]`, z-index chaos, missing `<button type>`, unlabeled icon buttons, and non-composited layout `@keyframes`).
- **Browser Verifier v0.2 (`verify-motion.mjs`)**:
  - Added automatic JS `performance.now`/`rAF` virtual clock shim alongside CDP `Animation.setPlaybackRate(0.1)` so JS springs (`motion` / `motion-v`) also capture cleanly at `0.1x`.
  - Added real DOM WCAG 2.1 contrast auditing (accounting for `pointer-events: none` gliding pill backdrops & alpha layers), mobile tap-target checks, `--storage-state`/`--header` auth support, drag proximity capture (`--drag-from`/`--drag-to`), `--fail-on-dom-audit`, and auto-generated single-page `<out>/report.html`.
  - Fixed dark-mode `--ui-danger` / `--ui-success` contrast tokens in `templates/tokens.css` (caught live by our own WCAG auditor).

## 0.1.0 (2026-12-20)

- Initial open-source release of `craft-ui`: universal React/Vue/CSS skill, zero-dependency craft linter, Playwright 0.1x slow-mo verifier, starter templates, and multi-host plugin manifests.
