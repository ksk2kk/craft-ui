# Visual Craft, 8 States, AI Streaming UX & Hostile-Data Hardening

Framework-agnostic visual craft standards distilled from production design-engineering practice for web apps, commerce surfaces, and conversational AI interfaces.

---

## 1. Eight Mandatory States (Every Interactive Control)

| State | Requirement |
| --- | --- |
| **Default** | Semantic token surface, `>= 4.5:1` body contrast (`>= 3:1` icons, focus rings, input borders). |
| **Hover** | Inside `@media (hover: hover) and (pointer: fine)`. One clear signal (color or border step); never shift sibling layout or slide the hit target away from the cursor. |
| **Focus** | `:focus-visible` ring appears **instantly** (never animate focus ring); `outline: 2px solid var(--ui-focus)` (`>= 3:1`), inset on inputs so neighbors never collide. |
| **Active / Press** | Instant pointer-down response (`scale(0.96)` pill / `0.97` wide block), strictly excluded on `:disabled`. |
| **Disabled** | `opacity: 0.45–0.55`, `cursor: default`, and native `disabled` (or `aria-disabled="true"` when keyboard-discoverable). |
| **Loading** | Delay spinner/skeleton `150–200ms` so fast calls never flash; preserve exact button width and card skeleton geometry so zero layout jump occurs. |
| **Error** | Error border + icon + one calm recovery sentence (`aria-invalid="true"`, `aria-describedby`) — never color alone, never "Oops!", never raw stack traces. |
| **Success** | Confirmed only after real server response; prefer in-place icon/state morph (`Copy -> Check`, `Confirm -> Confirmed`) over noisy banners. |

---

## 2. Forms, Inputs & Ergonomics

- **Constant border width**: Reserve transparent `outline` at rest; never transition `border-width`, `padding`, or `height`.
- **Reserved helper slot**: Give helper/error text `min-height: 1lh` so validation messages never bounce the form.
- **Touch & keyboard**: Explicit `type="button"` or `type="submit"` on every `<button>`; mobile inputs `>= 16px` (prevents iOS Safari auto-zoom); `>= 44×44px` hit target via invisible `::before` on compact icon controls.
- **Scroll ergonomics**: `overscroll-behavior: contain` on modals/drawers/chat panes; `scrollbar-gutter: stable` on scroll containers; `mask-image: linear-gradient(to right, transparent, #000 12px, #000 calc(100% - 12px), transparent)` on horizontally scrollable pill strips instead of hard-clipped edges.
- **Pinned modal ergonomics**: On mobile modals/sheets, pin header and footer (`flex-shrink: 0`) and put `flex: 1 1 auto; min-height: 0; overflow-y: auto` on the inner body so inputs never crush vertically.
- **Undo over confirm** for reversible actions; explicit confirm or hold-to-confirm for destructive irreversible actions.

---

## 3. Anti-Flatness Materiality & Dark Mode Parity

- **3-tier ink depth**: Primary (headings/prices/active), Secondary (body), Tertiary (timestamps/meta). Never use equal weight across all rows.
- **Tactile elevation**:
  - Light floating layers combine a 1px crisp ring + tight contact shadow + soft ambient shadow.
  - Filled ink buttons and dark elevated cards carry a subtle top specular edge (`inset 0 1px 0 rgba(255,255,255,0.14)` in `tokens.css`).
  - Sticky topbars start borderless at `scrollTop === 0` and reveal hairline + blur on scroll when layout permits.
- **Dark mode parity**:
  - Canvas around `#0f1116` (never pure `#000`); Ink around `#f2f4f8` (never pure `#fff`); elevated surfaces climb `+3%` lighter per rung; drop shadows off in dark mode (use subtle inset hairline rings).
  - Soften accent saturation and raise lightness; derive soft washes via `color-mix()` so brand/white-label colors adapt automatically.
  - Avoid overly heavy body font weight in dark mode (halations make light-on-dark strokes appear thicker).
- **Optical alignment**: Icons `14–18px` with consistent `1.75` stroke, `flex-shrink: 0`; nudge asymmetric glyphs (play triangles, send arrows) `+1px` optically; never use Unicode emoji as UI icons.

---

## 4. AI Streaming & Conversational Surface Craft

- **Never hijack scroll**: Auto-scroll to bottom ONLY when the user is within `<= 64px` of the bottom. The moment the user scrolls up to read earlier messages, stop auto-scrolling and reveal a calm floating "Jump to latest" pill (`AnimatePresence` fade+rise).
- **Zero layout thrash during streaming**: Pre-size code blocks, images (`aspect-ratio` or adaptive `object-fit: contain`), and structured cards so incoming tokens never push buttons out from under the cursor.
- **Structured cards over raw strings**: Parse quotes, orders, or status payloads into crisp `<dl>` receipt cards with `tabular-nums` amounts; never dump pipe-delimited backend text into chat bubbles.
- **Calm tool-use disclosure**: Show one live status line while an agent works; fold verbose traces behind an expandable grid accordion (`grid-template-rows: 0fr -> 1fr`).
- **Optimistic feedback with clean rollback**: Append user messages immediately on submit; mark failed sends with an inline retry action rather than wiping the composer draft.

---

## 5. Hostile Break-UI Stress Checklist

| Category | Hostile Input | Required Guardrail |
| --- | --- | --- |
| **Unbreakable text** | 30-char compound name, long URL, UUID | `min-width: 0`, `overflow-wrap: anywhere` or `text-overflow: ellipsis` |
| **CJK & badges** | 1-char name, long CJK title, duplicate owner/org badge | Suppress duplicate badges; `text-wrap: pretty`; never split initials on spaces |
| **Live numbers** | `0`, `1`, `$99,999.50`, unread `99+`, `9 -> 10` | `tabular-nums`, compact format, fixed min-width on counter pills |
| **Collections** | `0` items, `1` item, `100+` items | Actionable empty state; unbroken 1-item grid; scroll-preserving pagination |
| **Extreme media** | 404 avatar, `4000×200` / `200×4000` photo, dark logo in dark mode | SVG silhouette fallback; adaptive uncropped `object-fit: contain` or `aspect-ratio` + inset hairline ring |
| **Viewport & touch** | `320px`/`390px`, `2560px`, `200%` zoom, touch phone | `overflow-x: clip`, capped max-width, no hover-only critical actions |
