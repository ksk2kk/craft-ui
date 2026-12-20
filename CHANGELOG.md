# Changelog

## 0.1.0 (2026-12-20)

- Initial open-source release of `craft-ui`:
  - Framework-agnostic UI, UX, and physical motion engineering skill (`skills/craft-ui/SKILL.md` + 4 modular reference guides covering React `motion`/Radix, Vue 3 `motion-v`/`reka-ui`, and zero-dep CSS/WAAPI).
  - Zero-dependency deterministic craft & motion linter (`audit-ui-craft.mjs`) supporting `.vue`, `.tsx`, `.jsx`, `.css`, `.scss`, `.html`, and optional JSON UI copy checks, with configurable `--tokens`, `--opt-out`, `--json`, and `--check-skill`.
  - Universal Playwright live browser verifier (`verify-motion.mjs`) with desktop light/dark luminance checks, mobile reduced-motion pass, `0.1x` CDP slow-mo filmstrip capture, numeric mid-flight interruption reversal checks, and offscreen infinite-animation detection.
  - Starter templates (`templates/DESIGN.md`, `templates/tokens.css`, `templates/craft-ui.yml`) and multi-host plugin manifests (Antigravity, Claude Code, Cursor, Codex).
