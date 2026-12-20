# craft-ui

[中文](README.md) · [Changelog](CHANGELOG.md)

A **library-first UI, HCI, and physical motion engineering plugin suite** for coding agents and frontend engineers across **React, Vue 3, and CSS/Tailwind**.

Core rule (**Law #0**): **stop letting agents hand-roll stiff, ugly raw CSS/JS drawers, fake toast stacks, clunky counters, and dashed dropzones.** `craft-ui` ships a live-verified registry of **34 permissive MIT / Apache-2.0 GitHub open-source HCI & motion libraries** (`recommend-motion.mjs`), enforces a strict **Pull & Re-Skin to `DESIGN.md`** protocol, and locks quality with **automatic `PostToolUse` 24-rule linting hooks + an independent read-only `craft-critic` subagent + live Playwright `0.1x` CSS/JS slow-mo & DOM WCAG 2.1 verification**.

---

## Why Library-First + Re-Skin? (Law #0)

Hand-rolling complex HCI physics from scratch produces amateur imitations; copy-pasting third-party UI kits without reskinning creates a Franken-UI. `craft-ui` enforces the middle path mechanically:

1. **Auto-route to real GitHub OSS primitives**: `recommend-motion.mjs` inspects your `package.json` (React vs Vue 3 + installed deps) and returns verified MIT/Apache-2.0 GitHub repos, install/registry commands, and guardrails for your exact interaction need.
2. **Pull & Re-Skin to `DESIGN.md`**: Strip default demo neon/zinc colors and hardcoded durations immediately; re-bind 100% of surfaces, radii, shadows, and spring physics to the project's `DESIGN.md`.
3. **Hard enforcement gates**: `PostToolUse` hooks catch violations on every file edit, Playwright `0.1x` slow-mo audits both CSS and JS springs + mid-flight interruption + real DOM WCAG contrast, and read-only `craft-critic` issues `VERDICT: SHIP | POLISH | REWRITE`.

---

## Curated Open-Source GitHub Motion & HCI Ecosystem (34 Verified MIT / Apache-2.0 Repos)

Full routing guide in [skills/craft-ui/references/open-source-motion-stack.md](skills/craft-ui/references/open-source-motion-stack.md) and machine-readable registry in [skills/craft-ui/registry/oss-stack.json](skills/craft-ui/registry/oss-stack.json) (plus a 4-repo non-MIT commercial license caution watch-list for `react-bits`, `vue-bits`, `animate-ui`, and `GSAP`).

| Interaction Need | React Primary (MIT / Apache-2.0) | Vue 3 Primary (MIT) | What It Elevates |
| --- | --- | --- | --- |
| **Physics Springs & Layout** | [motiondivision/motion](https://github.com/motiondivision/motion) (MIT) | [motiondivision/motion-vue](https://github.com/motiondivision/motion-vue) (MIT) | Real spring inertia, `layoutId` shared-element flights, interruptible reflow |
| **Restrained Micro-Interactions** | [ibelick/motion-primitives](https://github.com/ibelick/motion-primitives) · [educlopez/smoothui](https://github.com/educlopez/smoothui) · [cosscom/ui](https://github.com/cosscom/ui) (MIT) | [unovue/inspira-ui](https://github.com/unovue/inspira-ui) (MIT) | Morphing dialogs, Dynamic Island, magnetic buttons, spotlight cards, refined forms |
| **Animated Showcase Blocks** | [magicuidesign/magicui](https://github.com/magicuidesign/magicui) · [shadcnblocks/kibo](https://github.com/shadcnblocks/kibo) (MIT) | [unovue/inspira-ui](https://github.com/unovue/inspira-ui) (MIT) | macOS dock, border beams, animated lists, bento grids, workspace blocks |
| **AI Chat & Prompt UX** | [kokonut-labs/kokonutui](https://github.com/kokonut-labs/kokonutui) · [educlopez/smoothui](https://github.com/educlopez/smoothui) (MIT) | [unovue/inspira-ui](https://github.com/unovue/inspira-ui) + [rive-app/rive-wasm](https://github.com/rive-app/rive-wasm) (MIT) | AI prompt boxes, action search bars, Siri/AI orbs, conversation UI |
| **Animated SVG Icons** | [pqoqubbw/icons](https://github.com/pqoqubbw/icons) (`lucide-animated`, MIT) | [rive-app/rive-wasm](https://github.com/rive-app/rive-wasm) (MIT) | 350+ handcrafted spring-animated Lucide icons (copy→check, bell, send) |
| **Velocity Bottom Drawers** | [emilkowalski/vaul](https://github.com/emilkowalski/vaul) (MIT) | [unovue/vaul-vue](https://github.com/unovue/vaul-vue) (MIT) | iOS-grade rubberband drag, flick-to-dismiss, `shouldScaleBackground` depth |
| **Stacked Toast Decks** | [emilkowalski/sonner](https://github.com/emilkowalski/sonner) (MIT) | [xiaoluoboding/vue-sonner](https://github.com/xiaoluoboding/vue-sonner) (MIT) | Depth-stacked toasts, hover fan-out, swipe dismiss, promise morphs, Undo |
| **Odometer Digits & Pricing** | [barvian/number-flow](https://github.com/barvian/number-flow) (`@number-flow/react`, MIT) | [barvian/number-flow](https://github.com/barvian/number-flow) (`@number-flow/vue`, MIT) | Cylindrical digit wheels for pricing switches, balances, and live metrics |
| **Command Menus & Headless A11y** | [dip/cmdk](https://github.com/dip/cmdk) · [mui/base-ui](https://github.com/mui/base-ui) · [radix-ui/primitives](https://github.com/radix-ui/primitives) (MIT) | [unovue/reka-ui](https://github.com/unovue/reka-ui) · [unovue/shadcn-vue](https://github.com/unovue/shadcn-vue) (MIT) | Zero-lag `⌘K` palettes, origin-anchored popovers, rock-solid focus/Escape |
| **Drag-and-Drop & Uploads** | [clauderic/dnd-kit](https://github.com/clauderic/dnd-kit) · [sadmann7/diceui](https://github.com/sadmann7/diceui) · [react-dropzone/react-dropzone](https://github.com/react-dropzone/react-dropzone) (MIT) | [formkit/drag-and-drop](https://github.com/formkit/drag-and-drop) (MIT) | 1:1 pointer sorting, kanban, accessible file-drop state machines |
| **List Reflow, Carousels & Tours** | [formkit/auto-animate](https://github.com/formkit/auto-animate) · [davidjerleke/embla-carousel](https://github.com/davidjerleke/embla-carousel) · [nilbuild/driver.js](https://github.com/nilbuild/driver.js) (MIT) | Cross-framework (MIT) | One-line list reflow, physics carousels, SVG spotlight onboarding tours |
| **Smooth Scroll, Shaders & 3D** | [darkroomengineering/lenis](https://github.com/darkroomengineering/lenis) · [paper-design/shaders](https://github.com/paper-design/shaders) (Apache-2.0) · [shuding/cobe](https://github.com/shuding/cobe) · [juliangarnier/anime](https://github.com/juliangarnier/anime) (MIT) | Lenis · COBE · Anime.js · [Tresjs/tres](https://github.com/Tresjs/tres) (MIT) | Damped wheel inertia, WebGL mesh/liquid shaders, `<5KB` 3D globe, SVG morphs |

---

## Hard Enforcement Mechanisms (Not Just a Prompt Pack)

| Layer | Implementation | What It Enforces |
| --- | --- | --- |
| **OSS Stack Router** | [recommend-motion.mjs](skills/craft-ui/scripts/recommend-motion.mjs) & [registry/oss-stack.json](skills/craft-ui/registry/oss-stack.json) | Reads `package.json` to detect React/Vue 3 & installed deps, recommends verified MIT/Apache-2.0 GitHub repos with exact install/registry commands & re-skin rules; CI verifies registry integrity. |
| **Automatic Post-Edit Hook** | `hooks.json` (Antigravity), `hooks/hooks.json` (Claude Code), [hooks/post_edit_audit.mjs](hooks/post_edit_audit.mjs) | Automatically runs 24 deterministic craft rules after every edit to `.vue`/`.tsx`/`.jsx`/`.css`/`.scss`/`.html` and injects exact violations straight back into the agent turn. |
| **Read-Only Visual Critic** | [agents/craft-critic.md](agents/craft-critic.md) (`tools: Read, Grep, Glob`) | Strictly read-only reviewer inspecting real screenshots and `report.html` to issue `VERDICT: SHIP \| POLISH \| REWRITE`—explicitly flags hand-rolled imitations and blocks self-approval after a veto. |
| **Existing-Repo Scanner** | [init-design-md.mjs](skills/craft-ui/scripts/init-design-md.mjs) (`craft init`) | Scans any React/Vue/Tailwind repo and drafts a real `DESIGN.md` from installed packages, CSS variables, motion tokens, dark-mode setup, and shared components. |
| **24-Rule Zero-Dep Linter** | [audit-ui-craft.mjs](skills/craft-ui/scripts/audit-ui-craft.mjs) | Catches `transition: all`, `scale(0)`, `ease-in`, non-drag `bounce > 0`, layout `@keyframes`, ungated touch `:hover`, missing `:not(:disabled)`, Tailwind arbitrary magic values (`p-[13px]`, `text-[#333]`), `z-[9999]`, missing `<button type>`, unlabeled icon buttons, Vue `whileTap`, and `AnimatePresence mode="wait"`. |
| **Live Chrome 0.1x + WCAG** | [verify-motion.mjs](skills/craft-ui/scripts/verify-motion.mjs) | Captures Desktop Light/Dark (luminance `< 0.25`) + Mobile `390×844` reduced-motion; slows **both CSS/WAAPI (CDP) and JS springs (`rAF` virtual clock) to `0.1x`**; numerically verifies mid-flight interruption reversal; computes real DOM **WCAG 2.1 contrast** & tap targets; supports `--storage-state` auth & `--drag-from`/`--drag-to`; emits a single-page `<out>/report.html`. |
| **Executable Eval Harness** | [evals/cases.json](evals/cases.json) & [evals/run_evals.mjs](evals/run_evals.mjs) | Runs isolated tests of Antigravity/Claude Code hook subprocesses, `init-design-md`, v0.2 linter rules, React/Vue OSS recommendations, and manifest alignment (marks LLM-only rubrics honestly as `UNGRADED`). |

---

## Command Modes

| Command | Purpose | Write Access |
| --- | --- | --- |
| `craft init` | Scan an existing repo and generate a tailored `DESIGN.md` contract | Writes `DESIGN.md` draft |
| `craft stack` | Match your repo's stack (React/Vue) & interaction needs to verified GitHub MIT/Apache-2.0 HCI libraries | **Read-only** |
| `craft build` / `craft polish` | Full 6-step loop: pre-flight audit → OSS library selection → pull & re-skin to `DESIGN.md` → 24-rule lint → Chrome verification → `craft-critic` | Normal edits |
| `craft animate` | Upgrade flat screens by pulling real open-source primitives (`motion-primitives`, `inspira-ui`, `vaul`, `sonner`, `number-flow`, `lucide-animated`, `paper-shaders`) + `0.1x` proof | Normal edits |
| `craft audit` | Static 24-rule lint + live DOM WCAG contrast, mobile tap targets, and offscreen loop scan | **Read-only** |
| `craft critique` | Independent read-only `craft-critic` review returning `SHIP / POLISH / REWRITE` | **Read-only** |
| `craft learn` | Distill recurring visual/motion feedback back into `DESIGN.md` | Updates `DESIGN.md` on confirmation |

---

## Installation

### 1. Full Plugin Mode (Enables `PostToolUse` Hooks + Read-Only `craft-critic` + Skill)

- **Antigravity**: Place this repo under `~/.gemini/config/plugins/craft-ui/` (activates `skills/craft-ui/` + root `hooks.json`).
- **Claude Code**: `/plugin marketplace add ksk2kk/craft-ui` then `/plugin install craft-ui@craft-ui` (activates `skills/craft-ui/` + `agents/craft-critic.md` + `hooks/hooks.json`).
- **Cursor**: Mount `.cursor-plugin/` (`skills/craft-ui/`).

### 2. Standalone Skill Copy (Zero CLI dependencies)

```bash
git clone https://github.com/ksk2kk/craft-ui.git
mkdir -p ~/.agents/skills && cp -R craft-ui/skills/craft-ui ~/.agents/skills/
```

---

## CLI Quickstart

```bash
# 1. Match your project & interaction needs to verified GitHub OSS motion/HCI libraries
node skills/craft-ui/scripts/recommend-motion.mjs --list
node skills/craft-ui/scripts/recommend-motion.mjs --need drawer,toast,odometer,micro-interactions /path/to/your-app
node skills/craft-ui/scripts/recommend-motion.mjs --framework vue --need animated-blocks,drawer,toast

# 2. Extract DESIGN.md from an existing frontend repository
node skills/craft-ui/scripts/init-design-md.mjs /path/to/your-app --out DESIGN.md

# 3. Run zero-dependency 24-rule craft & motion audit
node skills/craft-ui/scripts/audit-ui-craft.mjs src/

# 4. Run live Chrome 0.1x CSS/JS slow-mo + interruption + WCAG contrast + HTML report
node skills/craft-ui/scripts/verify-motion.mjs \
  --url http://127.0.0.1:5173/ \
  --out /tmp/craft-ui-review \
  --wait-for '[data-testid="app-ready"]' \
  --click '[role="tab"]:nth-of-type(2)' \
  --interrupt-click '[role="tab"]:nth-of-type(1)' \
  --track '[data-testid="tab-indicator"]' \
  --expect-dark --fail-on-dom-audit

# 5. Full self-test suite (unit tests + deterministic evals + skill integrity + OSS registry)
npm test && npm run eval && npm run check:skill && npm run check:registry
```

## License

[MIT](LICENSE) © 2026 ksk2kk
