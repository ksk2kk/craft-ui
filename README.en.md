# craft-ui

[中文](README.md) · [Changelog](CHANGELOG.md)

An opinionated **UI, UX, and physical motion engineering skill kit** for coding agents and frontend engineers working across **React, Vue 3, and CSS/Tailwind**. Bundles a `DESIGN.md` contract workflow, 8-state craft standards, a zero-dependency deterministic linter, and a live Playwright `0.1x` slow-mo & mid-flight interruption verifier.

## Why craft-ui?

Most AI-generated UI fails at three predictable gaps rather than compilation errors:

1. **Coding blind without a real browser**: Builds pass while mobile modals crush inputs, dark mode breaks contrast, or popovers scale awkwardly from the wrong origin.
2. **Generic or sloppy motion**: Animating high-frequency actions, `transition: all`, `scale(0)` containers, bouncy non-drag dialogs, `AnimatePresence mode="wait"` stalling rapid clicks, and offscreen infinite loops burning GPU.
3. **No mechanical enforcement**: Prompt-only style advice drifts within two edits—raw `#hex` values, magic `ms` numbers, and ungated `:hover` transforms creep straight back in.

`craft-ui` replaces vague adjectives with **design contracts + deterministic linting + live Chrome verification + a ruthless rewrite-if-ugly gate**.

## Repository Layout

- `skills/craft-ui/SKILL.md`: Main entry—stack inspection, frequency & purpose motion gates, 6-step execution loop, and mechanical pre-ship checklist.
- `skills/craft-ui/references/`: On-demand engineering guides:
  - [motion-recipes.md](skills/craft-ui/references/motion-recipes.md): Verified recipes for React (`motion/react` + Radix UI), Vue 3 (`motion-v` + `reka-ui`), and zero-dep CSS/WAAPI (every code block is linted in CI).
  - [choreography-and-interrupt.md](skills/craft-ui/references/choreography-and-interrupt.md): Role casting, non-uniform stagger, interruption testing, offscreen `IntersectionObserver` pausing, and unmount cleanup.
  - [craft-and-states.md](skills/craft-ui/references/craft-and-states.md): 8 interactive states, form ergonomics, anti-flatness materiality, dark-mode parity, AI streaming UX, and hostile break-UI edge cases.
  - [browser-verification.md](skills/craft-ui/references/browser-verification.md): `0.1x` slow-mo diagnosis table, disposable state-machine workbench, and rewrite rubric.
- `skills/craft-ui/scripts/`:
  - [audit-ui-craft.mjs](skills/craft-ui/scripts/audit-ui-craft.mjs): Zero-dependency static craft & motion linter for `.vue`, `.tsx`, `.jsx`, `.css`, `.scss`, `.html`, and optional JSON UI copy files (`--tokens`, `--opt-out`, `--json`, `--check-skill`).
  - [verify-motion.mjs](skills/craft-ui/scripts/verify-motion.mjs): Universal Playwright Chrome verifier—desktop light/dark luminance (`< 0.25`), mobile `390×844` reduced-motion pass, CDP `0.1x` slow-mo frames, numeric mid-flight interruption reversal checks, and offscreen infinite-animation detection.
  - [audit-ui-craft.test.mjs](skills/craft-ui/scripts/audit-ui-craft.test.mjs): Built-in `node:test` suite that also validates every CSS/Vue/TSX recipe in `references/*.md` and `templates/tokens.css`.
- `templates/`: Drop-in starters for adopter repositories—[DESIGN.md](templates/DESIGN.md), [tokens.css](templates/tokens.css), and [craft-ui.yml](templates/craft-ui.yml).

## Installation

### 1. Copy the Skill (Zero CLI dependencies, works anywhere)

```bash
git clone https://github.com/ksk2kk/craft-ui.git
mkdir -p ~/.agents/skills && cp -R craft-ui/skills/craft-ui ~/.agents/skills/
```

Or vendor `skills/craft-ui` directly into your project's `.agents/skills/craft-ui/` so both engineers and CI run the exact pinned version.

### 2. Multi-Host Plugin Manifests

| Host | Manifests | Usage |
| --- | --- | --- |
| **Antigravity** | `.antigravity-plugin/plugin.json` | Place repo under `~/.gemini/config/plugins/craft-ui/` |
| **Claude Code** | `.claude-plugin/plugin.json`, `marketplace.json` | `/plugin marketplace add ksk2kk/craft-ui` then `/plugin install craft-ui@craft-ui` |
| **Cursor** | `.cursor-plugin/plugin.json`, `marketplace.json` | Mount via plugin directory (`skills/craft-ui/`) |
| **Codex / Others** | `plugin.json`, `skills/craft-ui/` | Copy `skills/craft-ui` to `~/.codex/skills/craft-ui` |

## CLI Usage

### Deterministic Craft & Motion Linter (Zero deps, Node >= 18)

```bash
# Audit any frontend source directory (auto-detects tokens.css / theme.css / variables.css)
node skills/craft-ui/scripts/audit-ui-craft.mjs src/

# Add custom token file patterns & emit JSON for CI
node skills/craft-ui/scripts/audit-ui-craft.mjs \
  --tokens styles/brand-palette.css \
  --json \
  src/components src/styles

# Validate internal skill links & frontmatter
node skills/craft-ui/scripts/audit-ui-craft.mjs --check-skill
```

Use `/* craft-ui-ok: reason */` or `// craft-ui-ok: reason` for deliberate single-line exceptions (customizable via `--opt-out <marker>`).

### Live Playwright + 0.1x Slow-Mo + Interruption Verification

Requires `playwright` installed in your project (auto-discovered from CWD or ancestor monorepo packages, or via `--playwright-from <dir>`):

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

## Self-Check

```bash
npm test
npm run check:skill
```

## License

[MIT](LICENSE) © 2026 ksk2kk
